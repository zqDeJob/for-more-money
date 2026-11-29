#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
A股 + 场外基金数据同步脚本
读取持仓 CSV，通过 AKShare 拉取真实行情/分红/净值，导出 market-data.json
供 investment-desk.html 拖入使用。

用法：
  python sync_data.py
  python sync_data.py --input holdings.csv --output market-data.json

依赖：pip install akshare pandas
注意：所有数值来自 AKShare 公开接口，取不到的字段留空并在 missing 中标注，
      绝不编造。运行时点以接口返回为准。
"""
import argparse
import json
import sys
import time
import datetime as dt

try:
    import akshare as ak
except ImportError:
    sys.exit("缺少 akshare，请先运行: pip install akshare")


def safe(call, label, retries=2):
    """调用接口，失败返回 None 并打印原因，不中断整体流程。"""
    for i in range(retries + 1):
        try:
            return call()
        except Exception as e:
            if i == retries:
                print(f"  [跳过] {label}: {type(e).__name__}: {e}", file=sys.stderr)
                return None
            time.sleep(1.2 * (i + 1))


def load_holdings(path):
    import csv
    out = []
    with open(path, encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            code = (row.get("code") or "").strip()
            if not code:
                continue
            out.append({
                "code": code,
                "name": (row.get("name") or "").strip(),
                "type": (row.get("type") or "stock").strip(),
            })
    return out


def latest_price(code):
    # akshare >= 1.20.46 将 stock_zh_a_hist 更名为 stock_zh_a_hist_em
    fn = getattr(ak, "stock_zh_a_hist_em", None) or ak.stock_zh_a_hist
    df = safe(lambda: fn(symbol=code, period="daily",
                         adjust="qfq"), f"{code} 行情")
    if df is None or df.empty:
        return None, None
    last = df.iloc[-1]
    close = float(last["收盘"])
    date = str(last["日期"])[:10]
    return close, date


def dividend_info(code):
    """分红明细 -> (连续分红年数, 近12个月每股股息, 派息率%, 明细年份列表)"""
    df = safe(lambda: ak.stock_history_dividend_detail(
        symbol=code, indicator="分红"), f"{code} 分红")
    if df is None or df.empty:
        return None, None, None, []
    cols = {str(c): c for c in df.columns}
    # 实际列：公告日期 / 派息 / 除权除息日 / 股权登记日 / 进度 ...
    # 派息为「每 10 股派息额（元，含税）」
    date_col = next((cols[c] for c in cols if "公告日期" in c), None)
    ex_col = next((cols[c] for c in cols if "除权除息" in c), None)
    cash_col = next((cols[c] for c in cols if c == "派息" or "派息" in c), None)
    if not cash_col or not date_col:
        return None, None, None, []
    years = sorted({int(str(v)[:4]) for v in df[date_col] if str(v)[:4].isdigit()}, reverse=True)
    # 连续分红年数：从今年（或最近有分红的年份）往前逐年递减
    this_year = dt.date.today().year
    start = this_year if this_year in years else (years[0] if years else this_year)
    consecutive = 0
    y = start
    while y in years:
        consecutive += 1
        y -= 1
    # 近 12 个月每股股息（按除权除息日筛选，回退到公告日期）
    ttm = None
    cutoff = (dt.date.today() - dt.timedelta(days=365)).strftime("%Y-%m-%d")
    total = 0.0
    found = False
    for _, r in df.iterrows():
        d = str(r[ex_col])[:10] if ex_col else str(r[date_col])[:10]
        if d < cutoff or d == "nat":
            continue
        try:
            total += float(str(r[cash_col]).replace(",", "")) / 10.0  # 每10股 -> 每股
            found = True
        except (ValueError, TypeError):
            pass
    if found:
        ttm = round(total, 4)
    return consecutive, ttm, None, years


def fund_nav(code):
    """场外基金单位净值走势 -> [{date, nav}]"""
    df = safe(lambda: ak.fund_open_fund_info_em(
        symbol=code, indicator="单位净值走势"), f"{code} 基金净值")
    if df is None or df.empty:
        return None
    cols = {str(c): c for c in df.columns}
    dcol = next((cols[c] for c in cols if "日期" in c), None)
    # 精确匹配优先：'净值' 同时是 '净值日期' 的子串，模糊匹配会误取日期列
    ncol = (cols.get("单位净值") or next((cols[c] for c in cols
            if "净值" in c and "日期" not in c), None))
    if not dcol or not ncol or dcol == ncol:
        return None
    out = []
    for _, r in df.iterrows():
        try:
            out.append({"date": str(r[dcol])[:10], "nav": float(r[ncol])})
        except (ValueError, TypeError):
            continue
    return out or None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", default="holdings.csv")
    ap.add_argument("--output", default="market-data.json")
    args = ap.parse_args()

    holdings = load_holdings(args.input)
    if not holdings:
        sys.exit(f"未从 {args.input} 读到有效持仓（需要 code 列）")

    result = {
        "meta": {
            "generatedAt": dt.datetime.now().strftime("%Y-%m-%d %H:%M"),
            "source": "AKShare 公开接口",
            "note": "缺失字段未编造；派息率/FCF覆盖/PE分位如需请手动补充",
        }
    }
    print(f"共 {len(holdings)} 个标的，开始拉取…")
    for h in holdings:
        code, typ = h["code"], h["type"]
        print(f"  {code} …", end=" ", flush=True)
        entry = {"name": h["name"], "missing": []}

        if typ == "fund":
            nav = fund_nav(code)
            if nav:
                entry["navHistory"] = nav
                entry["price"] = nav[-1]["nav"]
            else:
                entry["missing"].append("navHistory")
            result[code] = entry
            print("基金净值 OK" if nav else "基金净值缺失")
            continue

        price, date = latest_price(code)
        if price is not None:
            entry["price"] = price
            entry["priceDate"] = date
        else:
            entry["missing"].append("price")

        years, ttm, payout, ylist = dividend_info(code)
        if years is not None:
            entry["divYears"] = years
            entry["dividendYears"] = ylist
        else:
            entry["missing"].append("divYears")
        if ttm is not None and price:
            entry["dividendYield"] = round(ttm / price * 100, 2)
        else:
            entry["missing"].append("dividendYield")

        for f in ("payoutRatio", "fcfCover", "pePercentile"):
            entry["missing"].append(f)
        result[code] = entry
        print(f"价格={price or '缺失'} 分红年数={years if years is not None else '缺失'}")

    with open(args.output, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    print(f"\n完成：{args.output}")
    print("提示：payoutRatio / fcfCover / pePercentile 需手动在面板补充，脚本不编造这些值。")


if __name__ == "__main__":
    main()
