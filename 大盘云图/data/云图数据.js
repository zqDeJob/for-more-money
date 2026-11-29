// 大盘云图 · stocklibs 盘面/板块抓取快照（离线只读，由 .visual-check/gen-map.mjs 生成）
window.MAP_DATA = {
  "version": 1,
  "meta": {
    "source": "StockLibs · 盘面 / 板块（/api/sectors）",
    "homeUrl": "https://stocklibs.com/cn",
    "apiUrl": "https://stocklibs.com/api/sectors",
    "marketDate": "2026-11-27",
    "fetchedAt": "2026-11-29",
    "apiRefreshed": {
      "industry": "2026-11-29T06:27:17.076Z",
      "concept": "2026-11-29T06:27:17.628Z",
      "region": "2026-11-29T06:27:17.974Z"
    },
    "note": "离线抓取快照，非实时行情、非交易所授权实时数据。指数与涨跌分布来自盘面页，板块来自 /api/sectors 全量接口，均为 2026-11-27 收盘截面；只纳入当日有成交额的板块（陈旧截面或站点未提供成交额的条目不纳入，各组数量见 excluded）。云图矩形面积按成交额、颜色按涨跌幅（红涨绿跌）。历史统计不代表未来，不构成投资建议。"
  },
  "indices": [
    {
      "name": "上证指数",
      "code": "SH000001",
      "value": "3,606.49",
      "change": "+129.61",
      "pct": "+3.73%",
      "pctNum": 3.73,
      "cls": "up",
      "url": "https://stocklibs.com/cn/stock/sh/000001"
    },
    {
      "name": "深证成指",
      "code": "SZ399001",
      "value": "10,814.02",
      "change": "+729.98",
      "pct": "+7.24%",
      "pctNum": 7.24,
      "cls": "up",
      "url": "https://stocklibs.com/cn/stock/sz/399001"
    },
    {
      "name": "创业板指",
      "code": "SZ399006",
      "value": "2,443.96",
      "change": "+254.14",
      "pct": "+11.61%",
      "pctNum": 11.61,
      "cls": "up",
      "url": "https://stocklibs.com/cn/stock/sz/399006"
    },
    {
      "name": "沪深300",
      "code": "SH000300",
      "value": "4,063.06",
      "change": "—",
      "pct": "+4.17%",
      "pctNum": 4.17,
      "cls": "up",
      "url": "https://stocklibs.com/cn/stock/sh/000300"
    },
    {
      "name": "中证500",
      "code": "SH000905",
      "value": "6,313.63",
      "change": "—",
      "pct": "+7.68%",
      "pctNum": 7.68,
      "cls": "up",
      "url": "https://stocklibs.com/cn/stock/sh/000905"
    },
    {
      "name": "科创50",
      "code": "SH000688",
      "value": "1,346.25",
      "change": "—",
      "pct": "+15.07%",
      "pctNum": 15.07,
      "cls": "up",
      "url": "https://stocklibs.com/cn/stock/sh/000688"
    },
    {
      "name": "北证50",
      "code": "BJ899050",
      "value": "851.79",
      "change": "—",
      "pct": "+13.20%",
      "pctNum": 13.2,
      "cls": "up",
      "url": "https://stocklibs.com/cn/stock/bj/899050"
    }
  ],
  "breadth": {
    "markets": [
      {
        "name": "沪市",
        "up": 1587,
        "flat": 11,
        "down": 125,
        "isAll": false
      },
      {
        "name": "深市",
        "up": 1443,
        "flat": 2,
        "down": 55,
        "isAll": false
      },
      {
        "name": "创业板",
        "up": 1402,
        "flat": 0,
        "down": 8,
        "isAll": false
      },
      {
        "name": "科创板",
        "up": 615,
        "flat": 0,
        "down": 1,
        "isAll": false
      },
      {
        "name": "北交所",
        "up": 355,
        "flat": 0,
        "down": 0,
        "isAll": false
      },
      {
        "name": "全市场",
        "up": 5402,
        "flat": 13,
        "down": 189,
        "isAll": true
      }
    ],
    "sectors": [
      {
        "name": "行业",
        "up": 89,
        "flat": 0,
        "down": 1,
        "isAll": false
      },
      {
        "name": "概念",
        "up": 311,
        "flat": 0,
        "down": 6,
        "isAll": false
      },
      {
        "name": "地区",
        "up": 19,
        "flat": 0,
        "down": 14,
        "isAll": false
      }
    ],
    "total": {
      "up": 5402,
      "flat": 13,
      "down": 189
    }
  },
  "groups": [
    {
      "key": "industry",
      "name": "行业板块",
      "url": "https://stocklibs.com/cn/sectors?kind=industry",
      "total": 90,
      "included": 90,
      "excluded": {
        "stale": 0,
        "noAmount": 0
      },
      "items": [
        {
          "rank": 1,
          "code": "ths-881121",
          "name": "半导体",
          "pct": "+18.24%",
          "pctNum": 18.24,
          "cls": "up",
          "amountYi": 1738.7,
          "members": 100
        },
        {
          "rank": 2,
          "code": "ths-881129",
          "name": "通信设备",
          "pct": "+11.15%",
          "pctNum": 11.15,
          "cls": "up",
          "amountYi": 1429.6,
          "members": 93
        },
        {
          "rank": 3,
          "code": "ths-881270",
          "name": "元件",
          "pct": "+11.20%",
          "pctNum": 11.2,
          "cls": "up",
          "amountYi": 1115.5,
          "members": 63
        },
        {
          "rank": 4,
          "code": "ths-881124",
          "name": "消费电子",
          "pct": "+10.22%",
          "pctNum": 10.22,
          "cls": "up",
          "amountYi": 515.8,
          "members": 96
        },
        {
          "rank": 5,
          "code": "ths-881155",
          "name": "银行",
          "pct": "-1.07%",
          "pctNum": -1.07,
          "cls": "down",
          "amountYi": 494.7,
          "members": 42
        },
        {
          "rank": 6,
          "code": "ths-881281",
          "name": "电池",
          "pct": "+9.03%",
          "pctNum": 9.03,
          "cls": "up",
          "amountYi": 482,
          "members": 100
        },
        {
          "rank": 7,
          "code": "ths-881271",
          "name": "IT服务",
          "pct": "+12.37%",
          "pctNum": 12.37,
          "cls": "up",
          "amountYi": 456.6,
          "members": 100
        },
        {
          "rank": 8,
          "code": "ths-881171",
          "name": "自动化设备",
          "pct": "+11.41%",
          "pctNum": 11.41,
          "cls": "up",
          "amountYi": 432.3,
          "members": 100
        },
        {
          "rank": 9,
          "code": "ths-881164",
          "name": "文化传媒",
          "pct": "+5.46%",
          "pctNum": 5.46,
          "cls": "up",
          "amountYi": 426.2,
          "members": 85
        },
        {
          "rank": 10,
          "code": "ths-881157",
          "name": "证券",
          "pct": "+6.15%",
          "pctNum": 6.15,
          "cls": "up",
          "amountYi": 373.7,
          "members": 48
        },
        {
          "rank": 11,
          "code": "ths-881122",
          "name": "光学光电子",
          "pct": "+10.35%",
          "pctNum": 10.35,
          "cls": "up",
          "amountYi": 364.3,
          "members": 100
        },
        {
          "rank": 12,
          "code": "ths-881272",
          "name": "软件开发",
          "pct": "+12.56%",
          "pctNum": 12.56,
          "cls": "up",
          "amountYi": 364.1,
          "members": 100
        },
        {
          "rank": 13,
          "code": "ths-881117",
          "name": "通用设备",
          "pct": "+13.17%",
          "pctNum": 13.17,
          "cls": "up",
          "amountYi": 354.2,
          "members": 100
        },
        {
          "rank": 14,
          "code": "ths-881172",
          "name": "电子化学品",
          "pct": "+14.72%",
          "pctNum": 14.72,
          "cls": "up",
          "amountYi": 331,
          "members": 44
        },
        {
          "rank": 15,
          "code": "ths-881126",
          "name": "汽车零部件",
          "pct": "+10.86%",
          "pctNum": 10.86,
          "cls": "up",
          "amountYi": 329.5,
          "members": 100
        },
        {
          "rank": 16,
          "code": "ths-881166",
          "name": "军工装备",
          "pct": "+7.67%",
          "pctNum": 7.67,
          "cls": "up",
          "amountYi": 304.3,
          "members": 82
        },
        {
          "rank": 17,
          "code": "ths-881130",
          "name": "计算机设备",
          "pct": "+10.18%",
          "pctNum": 10.18,
          "cls": "up",
          "amountYi": 304.1,
          "members": 83
        },
        {
          "rank": 18,
          "code": "ths-881175",
          "name": "医疗服务",
          "pct": "+8.19%",
          "pctNum": 8.19,
          "cls": "up",
          "amountYi": 256.8,
          "members": 56
        },
        {
          "rank": 19,
          "code": "ths-881279",
          "name": "光伏设备",
          "pct": "+7.29%",
          "pctNum": 7.29,
          "cls": "up",
          "amountYi": 256,
          "members": 73
        },
        {
          "rank": 20,
          "code": "ths-881168",
          "name": "工业金属",
          "pct": "+5.97%",
          "pctNum": 5.97,
          "cls": "up",
          "amountYi": 252.1,
          "members": 55
        },
        {
          "rank": 21,
          "code": "ths-881169",
          "name": "贵金属",
          "pct": "+6.54%",
          "pctNum": 6.54,
          "cls": "up",
          "amountYi": 239.4,
          "members": 14
        },
        {
          "rank": 22,
          "code": "ths-881170",
          "name": "小金属",
          "pct": "+7.39%",
          "pctNum": 7.39,
          "cls": "up",
          "amountYi": 218.5,
          "members": 30
        },
        {
          "rank": 23,
          "code": "ths-881162",
          "name": "通信服务",
          "pct": "+8.62%",
          "pctNum": 8.62,
          "cls": "up",
          "amountYi": 212.6,
          "members": 43
        },
        {
          "rank": 24,
          "code": "ths-881265",
          "name": "塑料制品",
          "pct": "+8.99%",
          "pctNum": 8.99,
          "cls": "up",
          "amountYi": 211.6,
          "members": 78
        },
        {
          "rank": 25,
          "code": "ths-881118",
          "name": "专用设备",
          "pct": "+11.08%",
          "pctNum": 11.08,
          "cls": "up",
          "amountYi": 205.6,
          "members": 100
        },
        {
          "rank": 26,
          "code": "ths-881145",
          "name": "电力",
          "pct": "+4.30%",
          "pctNum": 4.3,
          "cls": "up",
          "amountYi": 202.9,
          "members": 100
        },
        {
          "rank": 27,
          "code": "ths-881115",
          "name": "建筑材料",
          "pct": "+5.34%",
          "pctNum": 5.34,
          "cls": "up",
          "amountYi": 191.9,
          "members": 73
        },
        {
          "rank": 28,
          "code": "ths-881140",
          "name": "化学制药",
          "pct": "+7.44%",
          "pctNum": 7.44,
          "cls": "up",
          "amountYi": 180.5,
          "members": 100
        },
        {
          "rank": 29,
          "code": "ths-881276",
          "name": "军工电子",
          "pct": "+10.13%",
          "pctNum": 10.13,
          "cls": "up",
          "amountYi": 180.1,
          "members": 62
        },
        {
          "rank": 30,
          "code": "ths-881158",
          "name": "零售",
          "pct": "+3.98%",
          "pctNum": 3.98,
          "cls": "up",
          "amountYi": 172.9,
          "members": 71
        },
        {
          "rank": 31,
          "code": "ths-881131",
          "name": "白色家电",
          "pct": "+6.08%",
          "pctNum": 6.08,
          "cls": "up",
          "amountYi": 166.9,
          "members": 44
        },
        {
          "rank": 32,
          "code": "ths-881109",
          "name": "化学制品",
          "pct": "+9.38%",
          "pctNum": 9.38,
          "cls": "up",
          "amountYi": 160.8,
          "members": 100
        },
        {
          "rank": 33,
          "code": "ths-881278",
          "name": "电网设备",
          "pct": "+8.32%",
          "pctNum": 8.32,
          "cls": "up",
          "amountYi": 145.9,
          "members": 100
        },
        {
          "rank": 34,
          "code": "ths-881108",
          "name": "化学原料",
          "pct": "+4.65%",
          "pctNum": 4.65,
          "cls": "up",
          "amountYi": 144,
          "members": 59
        },
        {
          "rank": 35,
          "code": "ths-881263",
          "name": "农化制品",
          "pct": "+3.86%",
          "pctNum": 3.86,
          "cls": "up",
          "amountYi": 143.8,
          "members": 61
        },
        {
          "rank": 36,
          "code": "ths-881116",
          "name": "建筑装饰",
          "pct": "+7.81%",
          "pctNum": 7.81,
          "cls": "up",
          "amountYi": 138.6,
          "members": 100
        },
        {
          "rank": 37,
          "code": "ths-881123",
          "name": "其他电子",
          "pct": "+11.00%",
          "pctNum": 11,
          "cls": "up",
          "amountYi": 132.2,
          "members": 34
        },
        {
          "rank": 38,
          "code": "ths-881274",
          "name": "影视院线",
          "pct": "+5.58%",
          "pctNum": 5.58,
          "cls": "up",
          "amountYi": 130.6,
          "members": 20
        },
        {
          "rank": 39,
          "code": "ths-881105",
          "name": "煤炭开采加工",
          "pct": "+1.15%",
          "pctNum": 1.15,
          "cls": "up",
          "amountYi": 127.6,
          "members": 34
        },
        {
          "rank": 40,
          "code": "ths-881273",
          "name": "白酒",
          "pct": "+2.46%",
          "pctNum": 2.46,
          "cls": "up",
          "amountYi": 124,
          "members": 19
        },
        {
          "rank": 41,
          "code": "ths-881103",
          "name": "农产品加工",
          "pct": "+2.68%",
          "pctNum": 2.68,
          "cls": "up",
          "amountYi": 118.7,
          "members": 43
        },
        {
          "rank": 42,
          "code": "ths-881282",
          "name": "其他电源设备",
          "pct": "+9.74%",
          "pctNum": 9.74,
          "cls": "up",
          "amountYi": 111.7,
          "members": 35
        },
        {
          "rank": 43,
          "code": "ths-881181",
          "name": "环境治理",
          "pct": "+7.02%",
          "pctNum": 7.02,
          "cls": "up",
          "amountYi": 111.2,
          "members": 100
        },
        {
          "rank": 44,
          "code": "ths-881134",
          "name": "食品加工制造",
          "pct": "+2.82%",
          "pctNum": 2.82,
          "cls": "up",
          "amountYi": 107.5,
          "members": 66
        },
        {
          "rank": 45,
          "code": "ths-881102",
          "name": "养殖业",
          "pct": "+2.01%",
          "pctNum": 2.01,
          "cls": "up",
          "amountYi": 106.7,
          "members": 36
        },
        {
          "rank": 46,
          "code": "ths-881173",
          "name": "小家电",
          "pct": "+5.67%",
          "pctNum": 5.67,
          "cls": "up",
          "amountYi": 105,
          "members": 26
        },
        {
          "rank": 47,
          "code": "ths-881153",
          "name": "房地产",
          "pct": "+4.49%",
          "pctNum": 4.49,
          "cls": "up",
          "amountYi": 104.9,
          "members": 88
        },
        {
          "rank": 48,
          "code": "ths-881142",
          "name": "生物制品",
          "pct": "+7.33%",
          "pctNum": 7.33,
          "cls": "up",
          "amountYi": 104.4,
          "members": 56
        },
        {
          "rank": 49,
          "code": "ths-881141",
          "name": "中药",
          "pct": "+3.47%",
          "pctNum": 3.47,
          "cls": "up",
          "amountYi": 104.2,
          "members": 68
        },
        {
          "rank": 50,
          "code": "ths-881267",
          "name": "能源金属",
          "pct": "+8.08%",
          "pctNum": 8.08,
          "cls": "up",
          "amountYi": 102.9,
          "members": 14
        },
        {
          "rank": 51,
          "code": "ths-881268",
          "name": "工程机械",
          "pct": "+5.25%",
          "pctNum": 5.25,
          "cls": "up",
          "amountYi": 102.3,
          "members": 36
        },
        {
          "rank": 52,
          "code": "ths-881133",
          "name": "饮料制造",
          "pct": "+3.04%",
          "pctNum": 3.04,
          "cls": "up",
          "amountYi": 100,
          "members": 48
        },
        {
          "rank": 53,
          "code": "ths-881125",
          "name": "汽车整车",
          "pct": "+3.50%",
          "pctNum": 3.5,
          "cls": "up",
          "amountYi": 98.2,
          "members": 23
        },
        {
          "rank": 54,
          "code": "ths-881139",
          "name": "家居用品",
          "pct": "+6.25%",
          "pctNum": 6.25,
          "cls": "up",
          "amountYi": 97.1,
          "members": 98
        },
        {
          "rank": 55,
          "code": "ths-881275",
          "name": "游戏",
          "pct": "+6.68%",
          "pctNum": 6.68,
          "cls": "up",
          "amountYi": 94,
          "members": 23
        },
        {
          "rank": 56,
          "code": "ths-881144",
          "name": "医疗器械",
          "pct": "+8.19%",
          "pctNum": 8.19,
          "cls": "up",
          "amountYi": 92.3,
          "members": 100
        },
        {
          "rank": 57,
          "code": "ths-881148",
          "name": "港口航运",
          "pct": "+1.80%",
          "pctNum": 1.8,
          "cls": "up",
          "amountYi": 91.6,
          "members": 36
        },
        {
          "rank": 58,
          "code": "ths-881136",
          "name": "服装家纺",
          "pct": "+4.89%",
          "pctNum": 4.89,
          "cls": "up",
          "amountYi": 87.1,
          "members": 74
        },
        {
          "rank": 59,
          "code": "ths-881156",
          "name": "保险",
          "pct": "+2.50%",
          "pctNum": 2.5,
          "cls": "up",
          "amountYi": 86.7,
          "members": 5
        },
        {
          "rank": 60,
          "code": "ths-881180",
          "name": "石油加工贸易",
          "pct": "+3.69%",
          "pctNum": 3.69,
          "cls": "up",
          "amountYi": 79.3,
          "members": 27
        },
        {
          "rank": 61,
          "code": "ths-881112",
          "name": "钢铁",
          "pct": "+3.25%",
          "pctNum": 3.25,
          "cls": "up",
          "amountYi": 68.1,
          "members": 44
        },
        {
          "rank": 62,
          "code": "ths-881138",
          "name": "包装印刷",
          "pct": "+6.55%",
          "pctNum": 6.55,
          "cls": "up",
          "amountYi": 64.9,
          "members": 45
        },
        {
          "rank": 63,
          "code": "ths-881149",
          "name": "公路铁路运输",
          "pct": "+2.21%",
          "pctNum": 2.21,
          "cls": "up",
          "amountYi": 64.6,
          "members": 32
        },
        {
          "rank": 64,
          "code": "ths-881280",
          "name": "风电设备",
          "pct": "+6.97%",
          "pctNum": 6.97,
          "cls": "up",
          "amountYi": 64.4,
          "members": 32
        },
        {
          "rank": 65,
          "code": "ths-881101",
          "name": "种植业与林业",
          "pct": "+3.04%",
          "pctNum": 3.04,
          "cls": "up",
          "amountYi": 62.2,
          "members": 29
        },
        {
          "rank": 66,
          "code": "ths-881114",
          "name": "金属新材料",
          "pct": "+9.72%",
          "pctNum": 9.72,
          "cls": "up",
          "amountYi": 61.4,
          "members": 34
        },
        {
          "rank": 67,
          "code": "ths-881152",
          "name": "物流",
          "pct": "+4.65%",
          "pctNum": 4.65,
          "cls": "up",
          "amountYi": 56,
          "members": 50
        },
        {
          "rank": 68,
          "code": "ths-881135",
          "name": "纺织制造",
          "pct": "+5.60%",
          "pctNum": 5.6,
          "cls": "up",
          "amountYi": 55.7,
          "members": 33
        },
        {
          "rank": 69,
          "code": "ths-881277",
          "name": "电机",
          "pct": "+7.35%",
          "pctNum": 7.35,
          "cls": "up",
          "amountYi": 55.2,
          "members": 26
        },
        {
          "rank": 70,
          "code": "ths-881137",
          "name": "造纸",
          "pct": "+4.02%",
          "pctNum": 4.02,
          "cls": "up",
          "amountYi": 54.4,
          "members": 24
        },
        {
          "rank": 71,
          "code": "ths-881179",
          "name": "其他社会服务",
          "pct": "+8.01%",
          "pctNum": 8.01,
          "cls": "up",
          "amountYi": 54,
          "members": 42
        },
        {
          "rank": 72,
          "code": "ths-881132",
          "name": "黑色家电",
          "pct": "+7.18%",
          "pctNum": 7.18,
          "cls": "up",
          "amountYi": 52,
          "members": 9
        },
        {
          "rank": 73,
          "code": "ths-881177",
          "name": "互联网电商",
          "pct": "+7.21%",
          "pctNum": 7.21,
          "cls": "up",
          "amountYi": 49.8,
          "members": 20
        },
        {
          "rank": 74,
          "code": "ths-881143",
          "name": "医药商业",
          "pct": "+4.08%",
          "pctNum": 4.08,
          "cls": "up",
          "amountYi": 49.7,
          "members": 32
        },
        {
          "rank": 75,
          "code": "ths-881283",
          "name": "多元金融",
          "pct": "+5.97%",
          "pctNum": 5.97,
          "cls": "up",
          "amountYi": 49.6,
          "members": 26
        },
        {
          "rank": 76,
          "code": "ths-881264",
          "name": "化学纤维",
          "pct": "+5.77%",
          "pctNum": 5.77,
          "cls": "up",
          "amountYi": 46.4,
          "members": 29
        },
        {
          "rank": 77,
          "code": "ths-881284",
          "name": "环保设备",
          "pct": "+7.52%",
          "pctNum": 7.52,
          "cls": "up",
          "amountYi": 44.3,
          "members": 30
        },
        {
          "rank": 78,
          "code": "ths-881107",
          "name": "油气开采及服务",
          "pct": "+3.01%",
          "pctNum": 3.01,
          "cls": "up",
          "amountYi": 43.6,
          "members": 19
        },
        {
          "rank": 79,
          "code": "ths-881128",
          "name": "汽车服务及其他",
          "pct": "+5.42%",
          "pctNum": 5.42,
          "cls": "up",
          "amountYi": 40.8,
          "members": 26
        },
        {
          "rank": 80,
          "code": "ths-881182",
          "name": "美容护理",
          "pct": "+4.82%",
          "pctNum": 4.82,
          "cls": "up",
          "amountYi": 40.5,
          "members": 34
        },
        {
          "rank": 81,
          "code": "ths-881165",
          "name": "综合",
          "pct": "+5.49%",
          "pctNum": 5.49,
          "cls": "up",
          "amountYi": 37.5,
          "members": 18
        },
        {
          "rank": 82,
          "code": "ths-881151",
          "name": "机场航运",
          "pct": "+1.11%",
          "pctNum": 1.11,
          "cls": "up",
          "amountYi": 37,
          "members": 13
        },
        {
          "rank": 83,
          "code": "ths-881269",
          "name": "轨交设备",
          "pct": "+6.54%",
          "pctNum": 6.54,
          "cls": "up",
          "amountYi": 36.9,
          "members": 30
        },
        {
          "rank": 84,
          "code": "ths-881167",
          "name": "非金属材料",
          "pct": "+9.46%",
          "pctNum": 9.46,
          "cls": "up",
          "amountYi": 36.5,
          "members": 17
        },
        {
          "rank": 85,
          "code": "ths-881160",
          "name": "旅游及酒店",
          "pct": "+2.87%",
          "pctNum": 2.87,
          "cls": "up",
          "amountYi": 35,
          "members": 35
        },
        {
          "rank": 86,
          "code": "ths-881146",
          "name": "燃气",
          "pct": "+3.29%",
          "pctNum": 3.29,
          "cls": "up",
          "amountYi": 34.8,
          "members": 27
        },
        {
          "rank": 87,
          "code": "ths-881178",
          "name": "教育",
          "pct": "+6.68%",
          "pctNum": 6.68,
          "cls": "up",
          "amountYi": 25.9,
          "members": 15
        },
        {
          "rank": 88,
          "code": "ths-881174",
          "name": "厨卫电器",
          "pct": "+4.61%",
          "pctNum": 4.61,
          "cls": "up",
          "amountYi": 19.3,
          "members": 9
        },
        {
          "rank": 89,
          "code": "ths-881266",
          "name": "橡胶制品",
          "pct": "+7.23%",
          "pctNum": 7.23,
          "cls": "up",
          "amountYi": 19.2,
          "members": 22
        },
        {
          "rank": 90,
          "code": "ths-881159",
          "name": "贸易",
          "pct": "+4.42%",
          "pctNum": 4.42,
          "cls": "up",
          "amountYi": 13.3,
          "members": 14
        }
      ]
    },
    {
      "key": "concept",
      "name": "概念板块",
      "url": "https://stocklibs.com/cn/sectors?kind=concept",
      "total": 317,
      "included": 296,
      "excluded": {
        "stale": 1,
        "noAmount": 20
      },
      "items": [
        {
          "rank": 1,
          "code": "ths-886021",
          "name": "国企改革",
          "pct": "+5.03%",
          "pctNum": 5.03,
          "cls": "up",
          "amountYi": 5031.6,
          "members": 0
        },
        {
          "rank": 2,
          "code": "ths-886110",
          "name": "2026中报预增",
          "pct": "+7.71%",
          "pctNum": 7.71,
          "cls": "up",
          "amountYi": 4969.9,
          "members": 575
        },
        {
          "rank": 3,
          "code": "ths-886033",
          "name": "共封装光学(CPO)",
          "pct": "+12.68%",
          "pctNum": 12.68,
          "cls": "up",
          "amountYi": 2463.4,
          "members": 101
        },
        {
          "rank": 4,
          "code": "ths-886042",
          "name": "存储芯片",
          "pct": "+13.57%",
          "pctNum": 13.57,
          "cls": "up",
          "amountYi": 2254.7,
          "members": 143
        },
        {
          "rank": 5,
          "code": "ths-886086",
          "name": "西部大开发",
          "pct": "+5.93%",
          "pctNum": 5.93,
          "cls": "up",
          "amountYi": 2079.2,
          "members": 609
        },
        {
          "rank": 6,
          "code": "ths-886069",
          "name": "人形机器人",
          "pct": "+10.18%",
          "pctNum": 10.18,
          "cls": "up",
          "amountYi": 2007.8,
          "members": 349
        },
        {
          "rank": 7,
          "code": "ths-886078",
          "name": "商业航天",
          "pct": "+9.35%",
          "pctNum": 9.35,
          "cls": "up",
          "amountYi": 1643.2,
          "members": 329
        },
        {
          "rank": 8,
          "code": "ths-886009",
          "name": "先进封装",
          "pct": "+14.03%",
          "pctNum": 14.03,
          "cls": "up",
          "amountYi": 1544.5,
          "members": 115
        },
        {
          "rank": 9,
          "code": "ths-886084",
          "name": "光纤概念",
          "pct": "+10.75%",
          "pctNum": 10.75,
          "cls": "up",
          "amountYi": 1499.2,
          "members": 92
        },
        {
          "rank": 10,
          "code": "ths-885832",
          "name": "长三角一体化",
          "pct": "+6.57%",
          "pctNum": 6.57,
          "cls": "up",
          "amountYi": 1472.1,
          "members": 229
        },
        {
          "rank": 11,
          "code": "ths-886113",
          "name": "2026三季报预增",
          "pct": "+9.17%",
          "pctNum": 9.17,
          "cls": "up",
          "amountYi": 1468.7,
          "members": 110
        },
        {
          "rank": 12,
          "code": "ths-886044",
          "name": "液冷服务器",
          "pct": "+10.50%",
          "pctNum": 10.5,
          "cls": "up",
          "amountYi": 1455.6,
          "members": 196
        },
        {
          "rank": 13,
          "code": "ths-886108",
          "name": "AI应用",
          "pct": "+9.50%",
          "pctNum": 9.5,
          "cls": "up",
          "amountYi": 1379.4,
          "members": 309
        },
        {
          "rank": 14,
          "code": "ths-886072",
          "name": "高股息精选",
          "pct": "+1.55%",
          "pctNum": 1.55,
          "cls": "up",
          "amountYi": 1373.4,
          "members": 0
        },
        {
          "rank": 15,
          "code": "ths-886096",
          "name": "同花顺新质50",
          "pct": "+10.14%",
          "pctNum": 10.14,
          "cls": "up",
          "amountYi": 1359.2,
          "members": 0
        },
        {
          "rank": 16,
          "code": "ths-886075",
          "name": "同花顺出海50",
          "pct": "+4.93%",
          "pctNum": 4.93,
          "cls": "up",
          "amountYi": 1316.8,
          "members": 0
        },
        {
          "rank": 17,
          "code": "ths-886100",
          "name": "DeepSeek概念",
          "pct": "+9.69%",
          "pctNum": 9.69,
          "cls": "up",
          "amountYi": 1277.6,
          "members": 265
        },
        {
          "rank": 18,
          "code": "ths-886035",
          "name": "毫米波雷达",
          "pct": "+9.55%",
          "pctNum": 9.55,
          "cls": "up",
          "amountYi": 1233.3,
          "members": 134
        },
        {
          "rank": 19,
          "code": "ths-886013",
          "name": "信创",
          "pct": "+11.21%",
          "pctNum": 11.21,
          "cls": "up",
          "amountYi": 1171.7,
          "members": 246
        },
        {
          "rank": 20,
          "code": "ths-886045",
          "name": "同花顺中特估100",
          "pct": "+2.05%",
          "pctNum": 2.05,
          "cls": "up",
          "amountYi": 1169.8,
          "members": 0
        },
        {
          "rank": 21,
          "code": "ths-886059",
          "name": "智能座舱",
          "pct": "+10.08%",
          "pctNum": 10.08,
          "cls": "up",
          "amountYi": 1115.2,
          "members": 172
        },
        {
          "rank": 22,
          "code": "ths-885893",
          "name": "国家大基金持股",
          "pct": "+14.78%",
          "pctNum": 14.78,
          "cls": "up",
          "amountYi": 1113.5,
          "members": 48
        },
        {
          "rank": 23,
          "code": "ths-886085",
          "name": "AI眼镜",
          "pct": "+10.86%",
          "pctNum": 10.86,
          "cls": "up",
          "amountYi": 1096.3,
          "members": 147
        },
        {
          "rank": 24,
          "code": "ths-886032",
          "name": "固态电池",
          "pct": "+8.73%",
          "pctNum": 8.73,
          "cls": "up",
          "amountYi": 1068,
          "members": 234
        },
        {
          "rank": 25,
          "code": "ths-885376",
          "name": "苹果概念",
          "pct": "+11.06%",
          "pctNum": 11.06,
          "cls": "up",
          "amountYi": 1066.6,
          "members": 125
        },
        {
          "rank": 26,
          "code": "ths-885552",
          "name": "小金属概念",
          "pct": "+6.68%",
          "pctNum": 6.68,
          "cls": "up",
          "amountYi": 1048.1,
          "members": 194
        },
        {
          "rank": 27,
          "code": "ths-885897",
          "name": "中芯国际概念",
          "pct": "+14.32%",
          "pctNum": 14.32,
          "cls": "up",
          "amountYi": 1035.6,
          "members": 66
        },
        {
          "rank": 28,
          "code": "ths-885835",
          "name": "参股银行",
          "pct": "+4.30%",
          "pctNum": 4.3,
          "cls": "up",
          "amountYi": 991,
          "members": 225
        },
        {
          "rank": 29,
          "code": "ths-886067",
          "name": "低空经济",
          "pct": "+8.31%",
          "pctNum": 8.31,
          "cls": "up",
          "amountYi": 990.7,
          "members": 324
        },
        {
          "rank": 30,
          "code": "ths-885786",
          "name": "富士康概念",
          "pct": "+11.62%",
          "pctNum": 11.62,
          "cls": "up",
          "amountYi": 897.8,
          "members": 131
        },
        {
          "rank": 31,
          "code": "ths-886019",
          "name": "AIGC概念",
          "pct": "+8.70%",
          "pctNum": 8.7,
          "cls": "up",
          "amountYi": 853.4,
          "members": 135
        },
        {
          "rank": 32,
          "code": "ths-886048",
          "name": "英伟达概念",
          "pct": "+11.74%",
          "pctNum": 11.74,
          "cls": "up",
          "amountYi": 816,
          "members": 69
        },
        {
          "rank": 33,
          "code": "ths-885738",
          "name": "OLED",
          "pct": "+11.42%",
          "pctNum": 11.42,
          "cls": "up",
          "amountYi": 812.5,
          "members": 96
        },
        {
          "rank": 34,
          "code": "ths-886099",
          "name": "AI智能体",
          "pct": "+9.16%",
          "pctNum": 9.16,
          "cls": "up",
          "amountYi": 807.3,
          "members": 197
        },
        {
          "rank": 35,
          "code": "ths-885934",
          "name": "元宇宙",
          "pct": "+8.89%",
          "pctNum": 8.89,
          "cls": "up",
          "amountYi": 795.6,
          "members": 144
        },
        {
          "rank": 36,
          "code": "ths-885908",
          "name": "第三代半导体",
          "pct": "+11.34%",
          "pctNum": 11.34,
          "cls": "up",
          "amountYi": 778.1,
          "members": 122
        },
        {
          "rank": 37,
          "code": "ths-886050",
          "name": "算力租赁",
          "pct": "+11.30%",
          "pctNum": 11.3,
          "cls": "up",
          "amountYi": 768.4,
          "members": 119
        },
        {
          "rank": 38,
          "code": "ths-885868",
          "name": "无线耳机",
          "pct": "+10.31%",
          "pctNum": 10.31,
          "cls": "up",
          "amountYi": 768.3,
          "members": 85
        },
        {
          "rank": 39,
          "code": "ths-886041",
          "name": "数据要素",
          "pct": "+9.46%",
          "pctNum": 9.46,
          "cls": "up",
          "amountYi": 755.8,
          "members": 198
        },
        {
          "rank": 40,
          "code": "ths-885459",
          "name": "网络安全",
          "pct": "+10.32%",
          "pctNum": 10.32,
          "cls": "up",
          "amountYi": 748.4,
          "members": 137
        },
        {
          "rank": 41,
          "code": "ths-886064",
          "name": "小米汽车",
          "pct": "+8.21%",
          "pctNum": 8.21,
          "cls": "up",
          "amountYi": 747.1,
          "members": 132
        },
        {
          "rank": 42,
          "code": "ths-885916",
          "name": "同花顺漂亮100",
          "pct": "-0.12%",
          "pctNum": -0.12,
          "cls": "down",
          "amountYi": 742.4,
          "members": 0
        },
        {
          "rank": 43,
          "code": "ths-885787",
          "name": "独角兽概念",
          "pct": "+6.86%",
          "pctNum": 6.86,
          "cls": "up",
          "amountYi": 734.1,
          "members": 102
        },
        {
          "rank": 44,
          "code": "ths-885809",
          "name": "柔性屏(折叠屏)",
          "pct": "+11.18%",
          "pctNum": 11.18,
          "cls": "up",
          "amountYi": 698.4,
          "members": 92
        },
        {
          "rank": 45,
          "code": "ths-885598",
          "name": "新股与次新股",
          "pct": "+10.74%",
          "pctNum": 10.74,
          "cls": "up",
          "amountYi": 684.3,
          "members": 156
        },
        {
          "rank": 46,
          "code": "ths-885925",
          "name": "MCU芯片",
          "pct": "+12.21%",
          "pctNum": 12.21,
          "cls": "up",
          "amountYi": 665.9,
          "members": 67
        },
        {
          "rank": 47,
          "code": "ths-885998",
          "name": "F5G概念",
          "pct": "+9.97%",
          "pctNum": 9.97,
          "cls": "up",
          "amountYi": 662.8,
          "members": 26
        },
        {
          "rank": 48,
          "code": "ths-885418",
          "name": "文化传媒概念",
          "pct": "+5.72%",
          "pctNum": 5.72,
          "cls": "up",
          "amountYi": 650.6,
          "members": 128
        },
        {
          "rank": 49,
          "code": "ths-885741",
          "name": "中字头股票",
          "pct": "+3.71%",
          "pctNum": 3.71,
          "cls": "up",
          "amountYi": 650.4,
          "members": 102
        },
        {
          "rank": 50,
          "code": "ths-885945",
          "name": "汽车芯片",
          "pct": "+11.97%",
          "pctNum": 11.97,
          "cls": "up",
          "amountYi": 643.3,
          "members": 78
        },
        {
          "rank": 51,
          "code": "ths-885980",
          "name": "华为鲲鹏",
          "pct": "+11.69%",
          "pctNum": 11.69,
          "cls": "up",
          "amountYi": 605.5,
          "members": 147
        },
        {
          "rank": 52,
          "code": "ths-885730",
          "name": "量子科技",
          "pct": "+9.84%",
          "pctNum": 9.84,
          "cls": "up",
          "amountYi": 595.6,
          "members": 86
        },
        {
          "rank": 53,
          "code": "ths-886015",
          "name": "创新药",
          "pct": "+6.28%",
          "pctNum": 6.28,
          "cls": "up",
          "amountYi": 589.8,
          "members": 226
        },
        {
          "rank": 54,
          "code": "ths-886102",
          "name": "中国AI 50",
          "pct": "+3.11%",
          "pctNum": 3.11,
          "cls": "up",
          "amountYi": 583,
          "members": 0
        },
        {
          "rank": 55,
          "code": "ths-885844",
          "name": "国产操作系统",
          "pct": "+10.11%",
          "pctNum": 10.11,
          "cls": "up",
          "amountYi": 576.3,
          "members": 78
        },
        {
          "rank": 56,
          "code": "ths-886071",
          "name": "AI PC",
          "pct": "+11.04%",
          "pctNum": 11.04,
          "cls": "up",
          "amountYi": 571.7,
          "members": 63
        },
        {
          "rank": 57,
          "code": "ths-886111",
          "name": "玻璃基板",
          "pct": "+11.89%",
          "pctNum": 11.89,
          "cls": "up",
          "amountYi": 570.3,
          "members": 66
        },
        {
          "rank": 58,
          "code": "ths-885875",
          "name": "MiniLED",
          "pct": "+9.69%",
          "pctNum": 9.69,
          "cls": "up",
          "amountYi": 556.9,
          "members": 67
        },
        {
          "rank": 59,
          "code": "ths-886057",
          "name": "新型工业化",
          "pct": "+9.14%",
          "pctNum": 9.14,
          "cls": "up",
          "amountYi": 555,
          "members": 112
        },
        {
          "rank": 60,
          "code": "ths-885603",
          "name": "网络游戏",
          "pct": "+6.41%",
          "pctNum": 6.41,
          "cls": "up",
          "amountYi": 545.4,
          "members": 95
        },
        {
          "rank": 61,
          "code": "ths-885819",
          "name": "电力物联网",
          "pct": "+8.27%",
          "pctNum": 8.27,
          "cls": "up",
          "amountYi": 542.2,
          "members": 151
        },
        {
          "rank": 62,
          "code": "ths-885423",
          "name": "安防",
          "pct": "+9.30%",
          "pctNum": 9.3,
          "cls": "up",
          "amountYi": 541.3,
          "members": 142
        },
        {
          "rank": 63,
          "code": "ths-885617",
          "name": "福建自贸区",
          "pct": "+7.26%",
          "pctNum": 7.26,
          "cls": "up",
          "amountYi": 513,
          "members": 126
        },
        {
          "rank": 64,
          "code": "ths-885663",
          "name": "证金持股",
          "pct": "+0.48%",
          "pctNum": 0.48,
          "cls": "up",
          "amountYi": 512,
          "members": 35
        },
        {
          "rank": 65,
          "code": "ths-885966",
          "name": "跨境支付(CIPS)",
          "pct": "+8.70%",
          "pctNum": 8.7,
          "cls": "up",
          "amountYi": 509.9,
          "members": 66
        },
        {
          "rank": 66,
          "code": "ths-885950",
          "name": "虚拟数字人",
          "pct": "+8.39%",
          "pctNum": 8.39,
          "cls": "up",
          "amountYi": 504,
          "members": 89
        },
        {
          "rank": 67,
          "code": "ths-885480",
          "name": "在线教育",
          "pct": "+7.32%",
          "pctNum": 7.32,
          "cls": "up",
          "amountYi": 502,
          "members": 111
        },
        {
          "rank": 68,
          "code": "ths-886031",
          "name": "ChatGPT概念",
          "pct": "+9.88%",
          "pctNum": 9.88,
          "cls": "up",
          "amountYi": 484.9,
          "members": 62
        },
        {
          "rank": 69,
          "code": "ths-886037",
          "name": "6G概念",
          "pct": "+9.72%",
          "pctNum": 9.72,
          "cls": "up",
          "amountYi": 479,
          "members": 51
        },
        {
          "rank": 70,
          "code": "ths-885570",
          "name": "期货概念",
          "pct": "+5.87%",
          "pctNum": 5.87,
          "cls": "up",
          "amountYi": 478.9,
          "members": 76
        },
        {
          "rank": 71,
          "code": "ths-885620",
          "name": "参股券商",
          "pct": "+4.34%",
          "pctNum": 4.34,
          "cls": "up",
          "amountYi": 470.2,
          "members": 126
        },
        {
          "rank": 72,
          "code": "ths-885973",
          "name": "金属铜",
          "pct": "+5.96%",
          "pctNum": 5.96,
          "cls": "up",
          "amountYi": 470.1,
          "members": 77
        },
        {
          "rank": 73,
          "code": "ths-886076",
          "name": "军工信息化",
          "pct": "+9.64%",
          "pctNum": 9.64,
          "cls": "up",
          "amountYi": 465.1,
          "members": 145
        },
        {
          "rank": 74,
          "code": "ths-885759",
          "name": "人脸识别",
          "pct": "+9.48%",
          "pctNum": 9.48,
          "cls": "up",
          "amountYi": 462.5,
          "members": 125
        },
        {
          "rank": 75,
          "code": "ths-886062",
          "name": "多模态AI",
          "pct": "+9.62%",
          "pctNum": 9.62,
          "cls": "up",
          "amountYi": 456.1,
          "members": 91
        },
        {
          "rank": 76,
          "code": "ths-885876",
          "name": "网红经济",
          "pct": "+5.23%",
          "pctNum": 5.23,
          "cls": "up",
          "amountYi": 434.1,
          "members": 132
        },
        {
          "rank": 77,
          "code": "ths-885928",
          "name": "钠离子电池",
          "pct": "+6.84%",
          "pctNum": 6.84,
          "cls": "up",
          "amountYi": 429.2,
          "members": 81
        },
        {
          "rank": 78,
          "code": "ths-885502",
          "name": "冷链物流",
          "pct": "+4.57%",
          "pctNum": 4.57,
          "cls": "up",
          "amountYi": 427,
          "members": 126
        },
        {
          "rank": 79,
          "code": "ths-886058",
          "name": "华为昇腾",
          "pct": "+12.70%",
          "pctNum": 12.7,
          "cls": "up",
          "amountYi": 426.6,
          "members": 70
        },
        {
          "rank": 80,
          "code": "ths-885843",
          "name": "华为海思概念股",
          "pct": "+12.51%",
          "pctNum": 12.51,
          "cls": "up",
          "amountYi": 421.2,
          "members": 46
        },
        {
          "rank": 81,
          "code": "ths-886054",
          "name": "光刻机",
          "pct": "+14.76%",
          "pctNum": 14.76,
          "cls": "up",
          "amountYi": 420.2,
          "members": 45
        },
        {
          "rank": 82,
          "code": "ths-885398",
          "name": "煤化工概念",
          "pct": "+3.29%",
          "pctNum": 3.29,
          "cls": "up",
          "amountYi": 414.7,
          "members": 120
        },
        {
          "rank": 83,
          "code": "ths-885933",
          "name": "NFT概念",
          "pct": "+6.37%",
          "pctNum": 6.37,
          "cls": "up",
          "amountYi": 405.5,
          "members": 85
        },
        {
          "rank": 84,
          "code": "ths-886065",
          "name": "可控核聚变",
          "pct": "+7.72%",
          "pctNum": 7.72,
          "cls": "up",
          "amountYi": 405.4,
          "members": 91
        },
        {
          "rank": 85,
          "code": "ths-885930",
          "name": "工业母机",
          "pct": "+9.93%",
          "pctNum": 9.93,
          "cls": "up",
          "amountYi": 400.3,
          "members": 91
        },
        {
          "rank": 86,
          "code": "ths-885537",
          "name": "3D打印",
          "pct": "+9.64%",
          "pctNum": 9.64,
          "cls": "up",
          "amountYi": 391.3,
          "members": 87
        },
        {
          "rank": 87,
          "code": "ths-886002",
          "name": "机器视觉",
          "pct": "+10.84%",
          "pctNum": 10.84,
          "cls": "up",
          "amountYi": 387,
          "members": 103
        },
        {
          "rank": 88,
          "code": "ths-885834",
          "name": "华为汽车",
          "pct": "+8.49%",
          "pctNum": 8.49,
          "cls": "up",
          "amountYi": 383.9,
          "members": 126
        },
        {
          "rank": 89,
          "code": "ths-885543",
          "name": "家用电器",
          "pct": "+6.25%",
          "pctNum": 6.25,
          "cls": "up",
          "amountYi": 383.1,
          "members": 107
        },
        {
          "rank": 90,
          "code": "ths-885986",
          "name": "碳交易",
          "pct": "+5.67%",
          "pctNum": 5.67,
          "cls": "up",
          "amountYi": 382.6,
          "members": 143
        },
        {
          "rank": 91,
          "code": "ths-886073",
          "name": "铜缆高速连接",
          "pct": "+11.04%",
          "pctNum": 11.04,
          "cls": "up",
          "amountYi": 382.1,
          "members": 41
        },
        {
          "rank": 92,
          "code": "ths-886008",
          "name": "减速器",
          "pct": "+8.86%",
          "pctNum": 8.86,
          "cls": "up",
          "amountYi": 378.5,
          "members": 94
        },
        {
          "rank": 93,
          "code": "ths-886055",
          "name": "星闪概念",
          "pct": "+10.70%",
          "pctNum": 10.7,
          "cls": "up",
          "amountYi": 377.6,
          "members": 75
        },
        {
          "rank": 94,
          "code": "ths-886046",
          "name": "MR(混合现实)",
          "pct": "+10.14%",
          "pctNum": 10.14,
          "cls": "up",
          "amountYi": 372.7,
          "members": 34
        },
        {
          "rank": 95,
          "code": "ths-885922",
          "name": "盐湖提锂",
          "pct": "+6.15%",
          "pctNum": 6.15,
          "cls": "up",
          "amountYi": 352.4,
          "members": 53
        },
        {
          "rank": 96,
          "code": "ths-885566",
          "name": "大飞机",
          "pct": "+8.02%",
          "pctNum": 8.02,
          "cls": "up",
          "amountYi": 345.3,
          "members": 104
        },
        {
          "rank": 97,
          "code": "ths-885425",
          "name": "特高压",
          "pct": "+7.21%",
          "pctNum": 7.21,
          "cls": "up",
          "amountYi": 343.5,
          "members": 92
        },
        {
          "rank": 98,
          "code": "ths-885944",
          "name": "动力电池回收",
          "pct": "+7.14%",
          "pctNum": 7.14,
          "cls": "up",
          "amountYi": 340.7,
          "members": 48
        },
        {
          "rank": 99,
          "code": "ths-885972",
          "name": "金属回收",
          "pct": "+6.52%",
          "pctNum": 6.52,
          "cls": "up",
          "amountYi": 339.6,
          "members": 78
        },
        {
          "rank": 100,
          "code": "ths-886095",
          "name": "IP经济(谷子经济)",
          "pct": "+6.00%",
          "pctNum": 6,
          "cls": "up",
          "amountYi": 331.7,
          "members": 84
        },
        {
          "rank": 101,
          "code": "ths-885842",
          "name": "数字乡村",
          "pct": "+7.21%",
          "pctNum": 7.21,
          "cls": "up",
          "amountYi": 330.6,
          "members": 91
        },
        {
          "rank": 102,
          "code": "ths-885774",
          "name": "无线充电",
          "pct": "+8.38%",
          "pctNum": 8.38,
          "cls": "up",
          "amountYi": 329.5,
          "members": 43
        },
        {
          "rank": 103,
          "code": "ths-886112",
          "name": "MLCC概念",
          "pct": "+11.31%",
          "pctNum": 11.31,
          "cls": "up",
          "amountYi": 328.8,
          "members": 42
        },
        {
          "rank": 104,
          "code": "ths-885551",
          "name": "氟化工概念",
          "pct": "+7.32%",
          "pctNum": 7.32,
          "cls": "up",
          "amountYi": 328.6,
          "members": 69
        },
        {
          "rank": 105,
          "code": "ths-885864",
          "name": "光刻胶",
          "pct": "+11.23%",
          "pctNum": 11.23,
          "cls": "up",
          "amountYi": 328.4,
          "members": 68
        },
        {
          "rank": 106,
          "code": "ths-885874",
          "name": "云游戏",
          "pct": "+8.35%",
          "pctNum": 8.35,
          "cls": "up",
          "amountYi": 324.2,
          "members": 39
        },
        {
          "rank": 107,
          "code": "ths-885999",
          "name": "汽车热管理",
          "pct": "+8.78%",
          "pctNum": 8.78,
          "cls": "up",
          "amountYi": 323,
          "members": 102
        },
        {
          "rank": 108,
          "code": "ths-886061",
          "name": "长安汽车概念",
          "pct": "+8.13%",
          "pctNum": 8.13,
          "cls": "up",
          "amountYi": 322,
          "members": 126
        },
        {
          "rank": 109,
          "code": "ths-885761",
          "name": "超级品牌",
          "pct": "+1.12%",
          "pctNum": 1.12,
          "cls": "up",
          "amountYi": 320.6,
          "members": 32
        },
        {
          "rank": 110,
          "code": "ths-886070",
          "name": "AI手机",
          "pct": "+10.82%",
          "pctNum": 10.82,
          "cls": "up",
          "amountYi": 315.2,
          "members": 32
        },
        {
          "rank": 111,
          "code": "ths-886091",
          "name": "华为手机",
          "pct": "+10.32%",
          "pctNum": 10.32,
          "cls": "up",
          "amountYi": 313.5,
          "members": 0
        },
        {
          "rank": 112,
          "code": "ths-885879",
          "name": "流感",
          "pct": "+5.01%",
          "pctNum": 5.01,
          "cls": "up",
          "amountYi": 311,
          "members": 133
        },
        {
          "rank": 113,
          "code": "ths-885690",
          "name": "PPP概念",
          "pct": "+5.00%",
          "pctNum": 5,
          "cls": "up",
          "amountYi": 304.8,
          "members": 158
        },
        {
          "rank": 114,
          "code": "ths-885345",
          "name": "新疆振兴",
          "pct": "+5.11%",
          "pctNum": 5.11,
          "cls": "up",
          "amountYi": 290.6,
          "members": 155
        },
        {
          "rank": 115,
          "code": "ths-885430",
          "name": "天然气",
          "pct": "+4.65%",
          "pctNum": 4.65,
          "cls": "up",
          "amountYi": 289.5,
          "members": 131
        },
        {
          "rank": 116,
          "code": "ths-885866",
          "name": "数字货币",
          "pct": "+10.67%",
          "pctNum": 10.67,
          "cls": "up",
          "amountYi": 284.6,
          "members": 83
        },
        {
          "rank": 117,
          "code": "ths-885623",
          "name": "参股保险",
          "pct": "+4.26%",
          "pctNum": 4.26,
          "cls": "up",
          "amountYi": 282.7,
          "members": 73
        },
        {
          "rank": 118,
          "code": "ths-885971",
          "name": "金属铅",
          "pct": "+6.64%",
          "pctNum": 6.64,
          "cls": "up",
          "amountYi": 280.2,
          "members": 35
        },
        {
          "rank": 119,
          "code": "ths-885410",
          "name": "固废处理",
          "pct": "+5.56%",
          "pctNum": 5.56,
          "cls": "up",
          "amountYi": 278.3,
          "members": 172
        },
        {
          "rank": 120,
          "code": "ths-885970",
          "name": "金属锌",
          "pct": "+6.35%",
          "pctNum": 6.35,
          "cls": "up",
          "amountYi": 276.9,
          "members": 39
        },
        {
          "rank": 121,
          "code": "ths-885333",
          "name": "移动支付",
          "pct": "+8.70%",
          "pctNum": 8.7,
          "cls": "up",
          "amountYi": 275.5,
          "members": 68
        },
        {
          "rank": 122,
          "code": "ths-885942",
          "name": "数据安全",
          "pct": "+10.29%",
          "pctNum": 10.29,
          "cls": "up",
          "amountYi": 272.2,
          "members": 83
        },
        {
          "rank": 123,
          "code": "ths-886074",
          "name": "AI语料",
          "pct": "+7.42%",
          "pctNum": 7.42,
          "cls": "up",
          "amountYi": 272.1,
          "members": 38
        },
        {
          "rank": 124,
          "code": "ths-886098",
          "name": "小红书概念",
          "pct": "+6.71%",
          "pctNum": 6.71,
          "cls": "up",
          "amountYi": 271.8,
          "members": 75
        },
        {
          "rank": 125,
          "code": "ths-885899",
          "name": "新型烟草(电子烟)",
          "pct": "+10.63%",
          "pctNum": 10.63,
          "cls": "up",
          "amountYi": 270.2,
          "members": 39
        },
        {
          "rank": 126,
          "code": "ths-885355",
          "name": "石墨烯",
          "pct": "+7.84%",
          "pctNum": 7.84,
          "cls": "up",
          "amountYi": 267.9,
          "members": 75
        },
        {
          "rank": 127,
          "code": "ths-886047",
          "name": "脑机接口",
          "pct": "+8.47%",
          "pctNum": 8.47,
          "cls": "up",
          "amountYi": 265.6,
          "members": 63
        },
        {
          "rank": 128,
          "code": "ths-885744",
          "name": "雄安新区",
          "pct": "+5.79%",
          "pctNum": 5.79,
          "cls": "up",
          "amountYi": 262.4,
          "members": 148
        },
        {
          "rank": 129,
          "code": "ths-885938",
          "name": "换电概念",
          "pct": "+7.27%",
          "pctNum": 7.27,
          "cls": "up",
          "amountYi": 260,
          "members": 45
        },
        {
          "rank": 130,
          "code": "ths-886068",
          "name": "AI视频",
          "pct": "+7.53%",
          "pctNum": 7.53,
          "cls": "up",
          "amountYi": 258.6,
          "members": 33
        },
        {
          "rank": 131,
          "code": "ths-885987",
          "name": "MicroLED概念",
          "pct": "+10.07%",
          "pctNum": 10.07,
          "cls": "up",
          "amountYi": 255.9,
          "members": 40
        },
        {
          "rank": 132,
          "code": "ths-885958",
          "name": "硅能源",
          "pct": "+7.57%",
          "pctNum": 7.57,
          "cls": "up",
          "amountYi": 255.4,
          "members": 69
        },
        {
          "rank": 133,
          "code": "ths-885913",
          "name": "医美概念",
          "pct": "+5.52%",
          "pctNum": 5.52,
          "cls": "up",
          "amountYi": 252.8,
          "members": 80
        },
        {
          "rank": 134,
          "code": "ths-886066",
          "name": "飞行汽车(eVTOL)",
          "pct": "+8.52%",
          "pctNum": 8.52,
          "cls": "up",
          "amountYi": 252.2,
          "members": 95
        },
        {
          "rank": 135,
          "code": "ths-886077",
          "name": "合成生物",
          "pct": "+6.09%",
          "pctNum": 6.09,
          "cls": "up",
          "amountYi": 249.4,
          "members": 126
        },
        {
          "rank": 136,
          "code": "ths-886010",
          "name": "空气能热泵",
          "pct": "+5.74%",
          "pctNum": 5.74,
          "cls": "up",
          "amountYi": 246.1,
          "members": 36
        },
        {
          "rank": 137,
          "code": "ths-885948",
          "name": "柔性直流输电",
          "pct": "+7.37%",
          "pctNum": 7.37,
          "cls": "up",
          "amountYi": 244.3,
          "members": 42
        },
        {
          "rank": 138,
          "code": "ths-885967",
          "name": "化肥",
          "pct": "+3.70%",
          "pctNum": 3.7,
          "cls": "up",
          "amountYi": 241.7,
          "members": 78
        },
        {
          "rank": 139,
          "code": "ths-885924",
          "name": "共同富裕示范区",
          "pct": "+2.38%",
          "pctNum": 2.38,
          "cls": "up",
          "amountYi": 232.8,
          "members": 0
        },
        {
          "rank": 140,
          "code": "ths-885927",
          "name": "CRO概念",
          "pct": "+8.68%",
          "pctNum": 8.68,
          "cls": "up",
          "amountYi": 230.6,
          "members": 53
        },
        {
          "rank": 141,
          "code": "ths-885586",
          "name": "职业教育",
          "pct": "+7.26%",
          "pctNum": 7.26,
          "cls": "up",
          "amountYi": 225.2,
          "members": 70
        },
        {
          "rank": 142,
          "code": "ths-885343",
          "name": "稀土永磁",
          "pct": "+6.94%",
          "pctNum": 6.94,
          "cls": "up",
          "amountYi": 224.8,
          "members": 46
        },
        {
          "rank": 143,
          "code": "ths-886006",
          "name": "钙钛矿电池",
          "pct": "+8.07%",
          "pctNum": 8.07,
          "cls": "up",
          "amountYi": 224.3,
          "members": 50
        },
        {
          "rank": 144,
          "code": "ths-885905",
          "name": "注册制次新股",
          "pct": "+2.82%",
          "pctNum": 2.82,
          "cls": "up",
          "amountYi": 217.8,
          "members": 0
        },
        {
          "rank": 145,
          "code": "ths-885894",
          "name": "海南自贸区",
          "pct": "+5.05%",
          "pctNum": 5.05,
          "cls": "up",
          "amountYi": 216.3,
          "members": 87
        },
        {
          "rank": 146,
          "code": "ths-885737",
          "name": "电子竞技",
          "pct": "+6.24%",
          "pctNum": 6.24,
          "cls": "up",
          "amountYi": 215.9,
          "members": 35
        },
        {
          "rank": 147,
          "code": "ths-885878",
          "name": "HJT电池",
          "pct": "+9.10%",
          "pctNum": 9.1,
          "cls": "up",
          "amountYi": 205.7,
          "members": 52
        },
        {
          "rank": 148,
          "code": "ths-886080",
          "name": "财税数字化",
          "pct": "+12.58%",
          "pctNum": 12.58,
          "cls": "up",
          "amountYi": 205.4,
          "members": 42
        },
        {
          "rank": 149,
          "code": "ths-885886",
          "name": "超级电容",
          "pct": "+7.65%",
          "pctNum": 7.65,
          "cls": "up",
          "amountYi": 204.2,
          "members": 43
        },
        {
          "rank": 150,
          "code": "ths-885951",
          "name": "预制菜",
          "pct": "+2.55%",
          "pctNum": 2.55,
          "cls": "up",
          "amountYi": 200.1,
          "members": 67
        },
        {
          "rank": 151,
          "code": "ths-886017",
          "name": "Web3.0",
          "pct": "+9.73%",
          "pctNum": 9.73,
          "cls": "up",
          "amountYi": 199.7,
          "members": 45
        },
        {
          "rank": 152,
          "code": "ths-886056",
          "name": "阿尔茨海默概念",
          "pct": "+6.16%",
          "pctNum": 6.16,
          "cls": "up",
          "amountYi": 199.2,
          "members": 53
        },
        {
          "rank": 153,
          "code": "ths-886063",
          "name": "PEEK材料",
          "pct": "+8.48%",
          "pctNum": 8.48,
          "cls": "up",
          "amountYi": 198,
          "members": 49
        },
        {
          "rank": 154,
          "code": "ths-886090",
          "name": "智谱AI",
          "pct": "+12.09%",
          "pctNum": 12.09,
          "cls": "up",
          "amountYi": 195.3,
          "members": 35
        },
        {
          "rank": 155,
          "code": "ths-885940",
          "name": "WiFi 6",
          "pct": "+4.79%",
          "pctNum": 4.79,
          "cls": "up",
          "amountYi": 195.1,
          "members": 0
        },
        {
          "rank": 156,
          "code": "ths-885791",
          "name": "知识产权保护",
          "pct": "+7.16%",
          "pctNum": 7.16,
          "cls": "up",
          "amountYi": 193.8,
          "members": 43
        },
        {
          "rank": 157,
          "code": "ths-885562",
          "name": "高铁",
          "pct": "+6.59%",
          "pctNum": 6.59,
          "cls": "up",
          "amountYi": 192.3,
          "members": 105
        },
        {
          "rank": 158,
          "code": "ths-886105",
          "name": "雅下水电概念",
          "pct": "+5.08%",
          "pctNum": 5.08,
          "cls": "up",
          "amountYi": 189.1,
          "members": 58
        },
        {
          "rank": 159,
          "code": "ths-886007",
          "name": "TOPCON电池",
          "pct": "+7.32%",
          "pctNum": 7.32,
          "cls": "up",
          "amountYi": 187.8,
          "members": 40
        },
        {
          "rank": 160,
          "code": "ths-885825",
          "name": "冰雪产业",
          "pct": "+4.31%",
          "pctNum": 4.31,
          "cls": "up",
          "amountYi": 187,
          "members": 62
        },
        {
          "rank": 161,
          "code": "ths-885742",
          "name": "摘帽",
          "pct": "+6.52%",
          "pctNum": 6.52,
          "cls": "up",
          "amountYi": 185.6,
          "members": 88
        },
        {
          "rank": 162,
          "code": "ths-885615",
          "name": "体育产业",
          "pct": "+5.42%",
          "pctNum": 5.42,
          "cls": "up",
          "amountYi": 183.8,
          "members": 77
        },
        {
          "rank": 163,
          "code": "ths-885918",
          "name": "快手概念",
          "pct": "+7.44%",
          "pctNum": 7.44,
          "cls": "up",
          "amountYi": 182.9,
          "members": 36
        },
        {
          "rank": 164,
          "code": "ths-885706",
          "name": "农机",
          "pct": "+7.14%",
          "pctNum": 7.14,
          "cls": "up",
          "amountYi": 182.9,
          "members": 72
        },
        {
          "rank": 165,
          "code": "ths-885935",
          "name": "抽水蓄能",
          "pct": "+4.94%",
          "pctNum": 4.94,
          "cls": "up",
          "amountYi": 182.2,
          "members": 42
        },
        {
          "rank": 166,
          "code": "ths-886001",
          "name": "高压快充",
          "pct": "+8.93%",
          "pctNum": 8.93,
          "cls": "up",
          "amountYi": 182.1,
          "members": 60
        },
        {
          "rank": 167,
          "code": "ths-885525",
          "name": "白酒概念",
          "pct": "+2.86%",
          "pctNum": 2.86,
          "cls": "up",
          "amountYi": 178.2,
          "members": 41
        },
        {
          "rank": 168,
          "code": "ths-885838",
          "name": "眼科医疗",
          "pct": "+6.30%",
          "pctNum": 6.3,
          "cls": "up",
          "amountYi": 178.2,
          "members": 0
        },
        {
          "rank": 169,
          "code": "ths-885863",
          "name": "磷化工",
          "pct": "+5.34%",
          "pctNum": 5.34,
          "cls": "up",
          "amountYi": 171.7,
          "members": 50
        },
        {
          "rank": 170,
          "code": "ths-885812",
          "name": "农业种植",
          "pct": "+4.27%",
          "pctNum": 4.27,
          "cls": "up",
          "amountYi": 170.4,
          "members": 89
        },
        {
          "rank": 171,
          "code": "ths-885969",
          "name": "金属镍",
          "pct": "+7.44%",
          "pctNum": 7.44,
          "cls": "up",
          "amountYi": 169.8,
          "members": 27
        },
        {
          "rank": 172,
          "code": "ths-885994",
          "name": "猴痘概念",
          "pct": "+5.75%",
          "pctNum": 5.75,
          "cls": "up",
          "amountYi": 166.5,
          "members": 76
        },
        {
          "rank": 173,
          "code": "ths-885961",
          "name": "净水概念",
          "pct": "+4.67%",
          "pctNum": 4.67,
          "cls": "up",
          "amountYi": 166.2,
          "members": 21
        },
        {
          "rank": 174,
          "code": "ths-885827",
          "name": "横琴新区",
          "pct": "+7.05%",
          "pctNum": 7.05,
          "cls": "up",
          "amountYi": 165.1,
          "members": 53
        },
        {
          "rank": 175,
          "code": "ths-885795",
          "name": "国产航母",
          "pct": "+6.22%",
          "pctNum": 6.22,
          "cls": "up",
          "amountYi": 165,
          "members": 32
        },
        {
          "rank": 176,
          "code": "ths-885845",
          "name": "生物疫苗",
          "pct": "+5.23%",
          "pctNum": 5.23,
          "cls": "up",
          "amountYi": 163.3,
          "members": 72
        },
        {
          "rank": 177,
          "code": "ths-886004",
          "name": "虚拟电厂",
          "pct": "+7.31%",
          "pctNum": 7.31,
          "cls": "up",
          "amountYi": 162.6,
          "members": 79
        },
        {
          "rank": 178,
          "code": "ths-885952",
          "name": "幽门螺杆菌概念",
          "pct": "+5.16%",
          "pctNum": 5.16,
          "cls": "up",
          "amountYi": 161.5,
          "members": 60
        },
        {
          "rank": 179,
          "code": "ths-886049",
          "name": "空间计算",
          "pct": "+9.39%",
          "pctNum": 9.39,
          "cls": "up",
          "amountYi": 159.6,
          "members": 26
        },
        {
          "rank": 180,
          "code": "ths-885901",
          "name": "可降解塑料",
          "pct": "+6.37%",
          "pctNum": 6.37,
          "cls": "up",
          "amountYi": 158.4,
          "members": 67
        },
        {
          "rank": 181,
          "code": "ths-886036",
          "name": "时空大数据",
          "pct": "+10.12%",
          "pctNum": 10.12,
          "cls": "up",
          "amountYi": 155.6,
          "members": 29
        },
        {
          "rank": 182,
          "code": "ths-885974",
          "name": "两轮车",
          "pct": "+6.82%",
          "pctNum": 6.82,
          "cls": "up",
          "amountYi": 155.3,
          "members": 70
        },
        {
          "rank": 183,
          "code": "ths-885530",
          "name": "黄金概念",
          "pct": "+2.22%",
          "pctNum": 2.22,
          "cls": "up",
          "amountYi": 154.2,
          "members": 0
        },
        {
          "rank": 184,
          "code": "ths-886038",
          "name": "超导概念",
          "pct": "+8.23%",
          "pctNum": 8.23,
          "cls": "up",
          "amountYi": 150.7,
          "members": 26
        },
        {
          "rank": 185,
          "code": "ths-886053",
          "name": "BC电池",
          "pct": "+9.54%",
          "pctNum": 9.54,
          "cls": "up",
          "amountYi": 149.9,
          "members": 30
        },
        {
          "rank": 186,
          "code": "ths-885981",
          "name": "家庭医生",
          "pct": "+6.01%",
          "pctNum": 6.01,
          "cls": "up",
          "amountYi": 146.6,
          "members": 34
        },
        {
          "rank": 187,
          "code": "ths-885909",
          "name": "辅助生殖",
          "pct": "+5.72%",
          "pctNum": 5.72,
          "cls": "up",
          "amountYi": 141.6,
          "members": 55
        },
        {
          "rank": 188,
          "code": "ths-886051",
          "name": "减肥药",
          "pct": "+6.87%",
          "pctNum": 6.87,
          "cls": "up",
          "amountYi": 140.4,
          "members": 43
        },
        {
          "rank": 189,
          "code": "ths-885989",
          "name": "肝炎概念",
          "pct": "+5.29%",
          "pctNum": 5.29,
          "cls": "up",
          "amountYi": 140.1,
          "members": 59
        },
        {
          "rank": 190,
          "code": "ths-885661",
          "name": "医药电商",
          "pct": "+3.96%",
          "pctNum": 3.96,
          "cls": "up",
          "amountYi": 137.4,
          "members": 66
        },
        {
          "rank": 191,
          "code": "ths-885996",
          "name": "超超临界发电",
          "pct": "+3.73%",
          "pctNum": 3.73,
          "cls": "up",
          "amountYi": 136.7,
          "members": 58
        },
        {
          "rank": 192,
          "code": "ths-885406",
          "name": "食品安全",
          "pct": "+6.92%",
          "pctNum": 6.92,
          "cls": "up",
          "amountYi": 136.7,
          "members": 49
        },
        {
          "rank": 193,
          "code": "ths-885768",
          "name": "无人零售",
          "pct": "+7.31%",
          "pctNum": 7.31,
          "cls": "up",
          "amountYi": 136,
          "members": 39
        },
        {
          "rank": 194,
          "code": "ths-885497",
          "name": "旅游概念",
          "pct": "+3.91%",
          "pctNum": 3.91,
          "cls": "up",
          "amountYi": 134.7,
          "members": 64
        },
        {
          "rank": 195,
          "code": "ths-886093",
          "name": "华为数字能源",
          "pct": "+4.33%",
          "pctNum": 4.33,
          "cls": "up",
          "amountYi": 132,
          "members": 0
        },
        {
          "rank": 196,
          "code": "ths-885578",
          "name": "基因测序",
          "pct": "+6.31%",
          "pctNum": 6.31,
          "cls": "up",
          "amountYi": 131.9,
          "members": 47
        },
        {
          "rank": 197,
          "code": "ths-885771",
          "name": "智能音箱",
          "pct": "+9.07%",
          "pctNum": 9.07,
          "cls": "up",
          "amountYi": 130.2,
          "members": 19
        },
        {
          "rank": 198,
          "code": "ths-885943",
          "name": "EDR概念",
          "pct": "+10.31%",
          "pctNum": 10.31,
          "cls": "up",
          "amountYi": 129.4,
          "members": 14
        },
        {
          "rank": 199,
          "code": "ths-886023",
          "name": "数据确权",
          "pct": "+10.09%",
          "pctNum": 10.09,
          "cls": "up",
          "amountYi": 127.9,
          "members": 40
        },
        {
          "rank": 200,
          "code": "ths-885963",
          "name": "智慧灯杆",
          "pct": "+8.37%",
          "pctNum": 8.37,
          "cls": "up",
          "amountYi": 127.5,
          "members": 28
        },
        {
          "rank": 201,
          "code": "ths-885953",
          "name": "电子纸",
          "pct": "+8.08%",
          "pctNum": 8.08,
          "cls": "up",
          "amountYi": 125.8,
          "members": 16
        },
        {
          "rank": 202,
          "code": "ths-885914",
          "name": "煤炭概念",
          "pct": "+1.06%",
          "pctNum": 1.06,
          "cls": "up",
          "amountYi": 125.5,
          "members": 34
        },
        {
          "rank": 203,
          "code": "ths-886028",
          "name": "血氧仪",
          "pct": "+7.81%",
          "pctNum": 7.81,
          "cls": "up",
          "amountYi": 125,
          "members": 25
        },
        {
          "rank": 204,
          "code": "ths-885884",
          "name": "航空发动机",
          "pct": "+2.32%",
          "pctNum": 2.32,
          "cls": "up",
          "amountYi": 123.4,
          "members": 0
        },
        {
          "rank": 205,
          "code": "ths-885740",
          "name": "化债概念(AMC概念)",
          "pct": "+6.06%",
          "pctNum": 6.06,
          "cls": "up",
          "amountYi": 119.7,
          "members": 55
        },
        {
          "rank": 206,
          "code": "ths-885965",
          "name": "中俄贸易概念",
          "pct": "+6.13%",
          "pctNum": 6.13,
          "cls": "up",
          "amountYi": 119.1,
          "members": 93
        },
        {
          "rank": 207,
          "code": "ths-885854",
          "name": "垃圾分类",
          "pct": "+5.54%",
          "pctNum": 5.54,
          "cls": "up",
          "amountYi": 117.9,
          "members": 96
        },
        {
          "rank": 208,
          "code": "ths-885865",
          "name": "金属钴",
          "pct": "+8.13%",
          "pctNum": 8.13,
          "cls": "up",
          "amountYi": 117.6,
          "members": 10
        },
        {
          "rank": 209,
          "code": "ths-885650",
          "name": "碳纤维",
          "pct": "+8.47%",
          "pctNum": 8.47,
          "cls": "up",
          "amountYi": 117,
          "members": 46
        },
        {
          "rank": 210,
          "code": "ths-885977",
          "name": "国资云",
          "pct": "+9.37%",
          "pctNum": 9.37,
          "cls": "up",
          "amountYi": 115,
          "members": 20
        },
        {
          "rank": 211,
          "code": "ths-885490",
          "name": "民营医院",
          "pct": "+4.50%",
          "pctNum": 4.5,
          "cls": "up",
          "amountYi": 113.8,
          "members": 42
        },
        {
          "rank": 212,
          "code": "ths-885462",
          "name": "乳业",
          "pct": "+2.22%",
          "pctNum": 2.22,
          "cls": "up",
          "amountYi": 113.1,
          "members": 34
        },
        {
          "rank": 213,
          "code": "ths-885734",
          "name": "广东自贸区",
          "pct": "+4.37%",
          "pctNum": 4.37,
          "cls": "up",
          "amountYi": 109.5,
          "members": 29
        },
        {
          "rank": 214,
          "code": "ths-885573",
          "name": "猪肉",
          "pct": "+2.25%",
          "pctNum": 2.25,
          "cls": "up",
          "amountYi": 109.1,
          "members": 39
        },
        {
          "rank": 215,
          "code": "ths-886030",
          "name": "成飞概念",
          "pct": "+8.89%",
          "pctNum": 8.89,
          "cls": "up",
          "amountYi": 109,
          "members": 45
        },
        {
          "rank": 216,
          "code": "ths-885982",
          "name": "华为欧拉",
          "pct": "+15.43%",
          "pctNum": 15.43,
          "cls": "up",
          "amountYi": 107.7,
          "members": 20
        },
        {
          "rank": 217,
          "code": "ths-885699",
          "name": "ST板块",
          "pct": "+3.94%",
          "pctNum": 3.94,
          "cls": "up",
          "amountYi": 107.6,
          "members": 197
        },
        {
          "rank": 218,
          "code": "ths-885555",
          "name": "PM2.5",
          "pct": "+7.51%",
          "pctNum": 7.51,
          "cls": "up",
          "amountYi": 106.3,
          "members": 60
        },
        {
          "rank": 219,
          "code": "ths-886034",
          "name": "数字水印",
          "pct": "+10.14%",
          "pctNum": 10.14,
          "cls": "up",
          "amountYi": 101.7,
          "members": 33
        },
        {
          "rank": 220,
          "code": "ths-885912",
          "name": "有机硅概念",
          "pct": "+8.12%",
          "pctNum": 8.12,
          "cls": "up",
          "amountYi": 101.6,
          "members": 54
        },
        {
          "rank": 221,
          "code": "ths-885580",
          "name": "足球概念",
          "pct": "+5.66%",
          "pctNum": 5.66,
          "cls": "up",
          "amountYi": 98,
          "members": 46
        },
        {
          "rank": 222,
          "code": "ths-885750",
          "name": "特色小镇",
          "pct": "+4.77%",
          "pctNum": 4.77,
          "cls": "up",
          "amountYi": 95.9,
          "members": 46
        },
        {
          "rank": 223,
          "code": "ths-885975",
          "name": "电子身份证",
          "pct": "+10.54%",
          "pctNum": 10.54,
          "cls": "up",
          "amountYi": 94.9,
          "members": 37
        },
        {
          "rank": 224,
          "code": "ths-886052",
          "name": "核污染防治",
          "pct": "+7.46%",
          "pctNum": 7.46,
          "cls": "up",
          "amountYi": 94.8,
          "members": 31
        },
        {
          "rank": 225,
          "code": "ths-885493",
          "name": "上海国企改革",
          "pct": "+0.68%",
          "pctNum": 0.68,
          "cls": "up",
          "amountYi": 94,
          "members": 0
        },
        {
          "rank": 226,
          "code": "ths-885372",
          "name": "页岩气",
          "pct": "+4.63%",
          "pctNum": 4.63,
          "cls": "up",
          "amountYi": 92.6,
          "members": 32
        },
        {
          "rank": 227,
          "code": "ths-885386",
          "name": "建筑节能",
          "pct": "+6.99%",
          "pctNum": 6.99,
          "cls": "up",
          "amountYi": 92.5,
          "members": 56
        },
        {
          "rank": 228,
          "code": "ths-886003",
          "name": "钒电池",
          "pct": "+5.36%",
          "pctNum": 5.36,
          "cls": "up",
          "amountYi": 91.7,
          "members": 21
        },
        {
          "rank": 229,
          "code": "ths-885472",
          "name": "上海自贸区",
          "pct": "+5.72%",
          "pctNum": 5.72,
          "cls": "up",
          "amountYi": 89.6,
          "members": 35
        },
        {
          "rank": 230,
          "code": "ths-885505",
          "name": "生态农业",
          "pct": "+4.25%",
          "pctNum": 4.25,
          "cls": "up",
          "amountYi": 89.5,
          "members": 49
        },
        {
          "rank": 231,
          "code": "ths-885818",
          "name": "工业大麻",
          "pct": "+4.85%",
          "pctNum": 4.85,
          "cls": "up",
          "amountYi": 88.4,
          "members": 35
        },
        {
          "rank": 232,
          "code": "ths-885995",
          "name": "粮食概念",
          "pct": "+3.19%",
          "pctNum": 3.19,
          "cls": "up",
          "amountYi": 87.8,
          "members": 37
        },
        {
          "rank": 233,
          "code": "ths-886026",
          "name": "POE胶膜",
          "pct": "+5.72%",
          "pctNum": 5.72,
          "cls": "up",
          "amountYi": 86.8,
          "members": 0
        },
        {
          "rank": 234,
          "code": "ths-886011",
          "name": "光热发电",
          "pct": "+6.45%",
          "pctNum": 6.45,
          "cls": "up",
          "amountYi": 86.3,
          "members": 53
        },
        {
          "rank": 235,
          "code": "ths-886094",
          "name": "华为盘古",
          "pct": "+13.75%",
          "pctNum": 13.75,
          "cls": "up",
          "amountYi": 86.2,
          "members": 12
        },
        {
          "rank": 236,
          "code": "ths-885955",
          "name": "重组蛋白",
          "pct": "+7.89%",
          "pctNum": 7.89,
          "cls": "up",
          "amountYi": 85.4,
          "members": 37
        },
        {
          "rank": 237,
          "code": "ths-886012",
          "name": "宠物经济",
          "pct": "+5.73%",
          "pctNum": 5.73,
          "cls": "up",
          "amountYi": 84.9,
          "members": 74
        },
        {
          "rank": 238,
          "code": "ths-885587",
          "name": "举牌",
          "pct": "+6.98%",
          "pctNum": 6.98,
          "cls": "up",
          "amountYi": 82.8,
          "members": 20
        },
        {
          "rank": 239,
          "code": "ths-885428",
          "name": "特钢概念",
          "pct": "+4.45%",
          "pctNum": 4.45,
          "cls": "up",
          "amountYi": 80.3,
          "members": 0
        },
        {
          "rank": 240,
          "code": "ths-885861",
          "name": "ETC",
          "pct": "+8.70%",
          "pctNum": 8.7,
          "cls": "up",
          "amountYi": 80.2,
          "members": 41
        },
        {
          "rank": 241,
          "code": "ths-885849",
          "name": "黑龙江自贸区",
          "pct": "+5.71%",
          "pctNum": 5.71,
          "cls": "up",
          "amountYi": 74.4,
          "members": 17
        },
        {
          "rank": 242,
          "code": "ths-885882",
          "name": "消毒剂",
          "pct": "+1.18%",
          "pctNum": 1.18,
          "cls": "up",
          "amountYi": 73.8,
          "members": 0
        },
        {
          "rank": 243,
          "code": "ths-885439",
          "name": "土地流转",
          "pct": "+4.03%",
          "pctNum": 4.03,
          "cls": "up",
          "amountYi": 73.4,
          "members": 45
        },
        {
          "rank": 244,
          "code": "ths-885903",
          "name": "环氧丙烷",
          "pct": "+5.91%",
          "pctNum": 5.91,
          "cls": "up",
          "amountYi": 72.6,
          "members": 23
        },
        {
          "rank": 245,
          "code": "ths-885692",
          "name": "地下管网",
          "pct": "+6.00%",
          "pctNum": 6,
          "cls": "up",
          "amountYi": 70.3,
          "members": 56
        },
        {
          "rank": 246,
          "code": "ths-886043",
          "name": "太赫兹",
          "pct": "+3.84%",
          "pctNum": 3.84,
          "cls": "up",
          "amountYi": 69.7,
          "members": 0
        },
        {
          "rank": 247,
          "code": "ths-885881",
          "name": "云办公",
          "pct": "+4.95%",
          "pctNum": 4.95,
          "cls": "up",
          "amountYi": 68.5,
          "members": 0
        },
        {
          "rank": 248,
          "code": "ths-885780",
          "name": "啤酒概念",
          "pct": "+3.52%",
          "pctNum": 3.52,
          "cls": "up",
          "amountYi": 68.3,
          "members": 30
        },
        {
          "rank": 249,
          "code": "ths-886000",
          "name": "一体化压铸",
          "pct": "+7.89%",
          "pctNum": 7.89,
          "cls": "up",
          "amountYi": 68.1,
          "members": 28
        },
        {
          "rank": 250,
          "code": "ths-886081",
          "name": "维生素",
          "pct": "+4.55%",
          "pctNum": 4.55,
          "cls": "up",
          "amountYi": 67.6,
          "members": 35
        },
        {
          "rank": 251,
          "code": "ths-885733",
          "name": "航运概念",
          "pct": "+2.34%",
          "pctNum": 2.34,
          "cls": "up",
          "amountYi": 67.2,
          "members": 20
        },
        {
          "rank": 252,
          "code": "ths-885888",
          "name": "C2M概念",
          "pct": "+6.87%",
          "pctNum": 6.87,
          "cls": "up",
          "amountYi": 67,
          "members": 37
        },
        {
          "rank": 253,
          "code": "ths-885910",
          "name": "拼多多概念",
          "pct": "+7.96%",
          "pctNum": 7.96,
          "cls": "up",
          "amountYi": 66.2,
          "members": 29
        },
        {
          "rank": 254,
          "code": "ths-885960",
          "name": "民爆概念",
          "pct": "+5.02%",
          "pctNum": 5.02,
          "cls": "up",
          "amountYi": 66,
          "members": 22
        },
        {
          "rank": 255,
          "code": "ths-885937",
          "name": "培育钻石",
          "pct": "+9.94%",
          "pctNum": 9.94,
          "cls": "up",
          "amountYi": 65.8,
          "members": 20
        },
        {
          "rank": 256,
          "code": "ths-885898",
          "name": "免税店",
          "pct": "+1.94%",
          "pctNum": 1.94,
          "cls": "up",
          "amountYi": 63.2,
          "members": 19
        },
        {
          "rank": 257,
          "code": "ths-885633",
          "name": "染料",
          "pct": "+7.91%",
          "pctNum": 7.91,
          "cls": "up",
          "amountYi": 61.6,
          "members": 34
        },
        {
          "rank": 258,
          "code": "ths-885591",
          "name": "中韩自贸区",
          "pct": "+3.81%",
          "pctNum": 3.81,
          "cls": "up",
          "amountYi": 58.4,
          "members": 11
        },
        {
          "rank": 259,
          "code": "ths-885931",
          "name": "PVDF概念",
          "pct": "+8.34%",
          "pctNum": 8.34,
          "cls": "up",
          "amountYi": 57.8,
          "members": 14
        },
        {
          "rank": 260,
          "code": "ths-885808",
          "name": "养鸡",
          "pct": "+2.52%",
          "pctNum": 2.52,
          "cls": "up",
          "amountYi": 56.3,
          "members": 25
        },
        {
          "rank": 261,
          "code": "ths-886016",
          "name": "供销社",
          "pct": "+4.73%",
          "pctNum": 4.73,
          "cls": "up",
          "amountYi": 56.1,
          "members": 21
        },
        {
          "rank": 262,
          "code": "ths-885988",
          "name": "统一大市场",
          "pct": "+5.12%",
          "pctNum": 5.12,
          "cls": "up",
          "amountYi": 56,
          "members": 48
        },
        {
          "rank": 263,
          "code": "ths-885764",
          "name": "自由贸易港",
          "pct": "+3.59%",
          "pctNum": 3.59,
          "cls": "up",
          "amountYi": 55.9,
          "members": 27
        },
        {
          "rank": 264,
          "code": "ths-885962",
          "name": "土壤修复",
          "pct": "+6.28%",
          "pctNum": 6.28,
          "cls": "up",
          "amountYi": 52.4,
          "members": 35
        },
        {
          "rank": 265,
          "code": "ths-885846",
          "name": "动物疫苗",
          "pct": "+4.48%",
          "pctNum": 4.48,
          "cls": "up",
          "amountYi": 50.2,
          "members": 24
        },
        {
          "rank": 266,
          "code": "ths-885629",
          "name": "农村电商",
          "pct": "+4.23%",
          "pctNum": 4.23,
          "cls": "up",
          "amountYi": 49.3,
          "members": 9
        },
        {
          "rank": 267,
          "code": "ths-886039",
          "name": "ERP概念",
          "pct": "+9.86%",
          "pctNum": 9.86,
          "cls": "up",
          "amountYi": 47.8,
          "members": 22
        },
        {
          "rank": 268,
          "code": "ths-886040",
          "name": "MLOps概念",
          "pct": "+11.38%",
          "pctNum": 11.38,
          "cls": "up",
          "amountYi": 47.3,
          "members": 10
        },
        {
          "rank": 269,
          "code": "ths-886087",
          "name": "房屋检测",
          "pct": "+6.94%",
          "pctNum": 6.94,
          "cls": "up",
          "amountYi": 45.1,
          "members": 40
        },
        {
          "rank": 270,
          "code": "ths-885839",
          "name": "人造肉",
          "pct": "+5.62%",
          "pctNum": 5.62,
          "cls": "up",
          "amountYi": 44.7,
          "members": 17
        },
        {
          "rank": 271,
          "code": "ths-885926",
          "name": "牙科医疗",
          "pct": "+2.88%",
          "pctNum": 2.88,
          "cls": "up",
          "amountYi": 44,
          "members": 0
        },
        {
          "rank": 272,
          "code": "ths-885904",
          "name": "代糖概念",
          "pct": "+4.20%",
          "pctNum": 4.2,
          "cls": "up",
          "amountYi": 43.2,
          "members": 23
        },
        {
          "rank": 273,
          "code": "ths-885900",
          "name": "NMN概念",
          "pct": "+4.27%",
          "pctNum": 4.27,
          "cls": "up",
          "amountYi": 43,
          "members": 27
        },
        {
          "rank": 274,
          "code": "ths-885758",
          "name": "租售同权",
          "pct": "+5.69%",
          "pctNum": 5.69,
          "cls": "up",
          "amountYi": 42.9,
          "members": 23
        },
        {
          "rank": 275,
          "code": "ths-885877",
          "name": "转基因",
          "pct": "+3.77%",
          "pctNum": 3.77,
          "cls": "up",
          "amountYi": 39,
          "members": 20
        },
        {
          "rank": 276,
          "code": "ths-885852",
          "name": "青蒿素",
          "pct": "+4.03%",
          "pctNum": 4.03,
          "cls": "up",
          "amountYi": 38.5,
          "members": 11
        },
        {
          "rank": 277,
          "code": "ths-885508",
          "name": "禽流感",
          "pct": "+4.40%",
          "pctNum": 4.4,
          "cls": "up",
          "amountYi": 37.1,
          "members": 17
        },
        {
          "rank": 278,
          "code": "ths-885985",
          "name": "毛发医疗",
          "pct": "+4.52%",
          "pctNum": 4.52,
          "cls": "up",
          "amountYi": 35.2,
          "members": 20
        },
        {
          "rank": 279,
          "code": "ths-885947",
          "name": "DRG/DIP",
          "pct": "+8.95%",
          "pctNum": 8.95,
          "cls": "up",
          "amountYi": 34.5,
          "members": 16
        },
        {
          "rank": 280,
          "code": "ths-885902",
          "name": "汽车拆解概念",
          "pct": "+5.13%",
          "pctNum": 5.13,
          "cls": "up",
          "amountYi": 31,
          "members": 17
        },
        {
          "rank": 281,
          "code": "ths-885753",
          "name": "网约车",
          "pct": "+6.67%",
          "pctNum": 6.67,
          "cls": "up",
          "amountYi": 30,
          "members": 16
        },
        {
          "rank": 282,
          "code": "ths-885652",
          "name": "钛白粉概念",
          "pct": "+5.38%",
          "pctNum": 5.38,
          "cls": "up",
          "amountYi": 29.8,
          "members": 15
        },
        {
          "rank": 283,
          "code": "ths-886005",
          "name": "生物质能发电",
          "pct": "+4.67%",
          "pctNum": 4.67,
          "cls": "up",
          "amountYi": 29.8,
          "members": 32
        },
        {
          "rank": 284,
          "code": "ths-885487",
          "name": "天津自贸区",
          "pct": "+4.86%",
          "pctNum": 4.86,
          "cls": "up",
          "amountYi": 28.2,
          "members": 17
        },
        {
          "rank": 285,
          "code": "ths-886018",
          "name": "高压氧舱",
          "pct": "+5.29%",
          "pctNum": 5.29,
          "cls": "up",
          "amountYi": 27.4,
          "members": 0
        },
        {
          "rank": 286,
          "code": "ths-885829",
          "name": "丙烯酸",
          "pct": "+2.28%",
          "pctNum": 2.28,
          "cls": "up",
          "amountYi": 27.3,
          "members": 0
        },
        {
          "rank": 287,
          "code": "ths-885782",
          "name": "水泥概念",
          "pct": "+3.56%",
          "pctNum": 3.56,
          "cls": "up",
          "amountYi": 27.1,
          "members": 23
        },
        {
          "rank": 288,
          "code": "ths-885640",
          "name": "草甘膦",
          "pct": "+3.67%",
          "pctNum": 3.67,
          "cls": "up",
          "amountYi": 23.3,
          "members": 13
        },
        {
          "rank": 289,
          "code": "ths-886101",
          "name": "兵装重组概念",
          "pct": "+6.25%",
          "pctNum": 6.25,
          "cls": "up",
          "amountYi": 23.1,
          "members": 0
        },
        {
          "rank": 290,
          "code": "ths-885810",
          "name": "大豆",
          "pct": "+4.22%",
          "pctNum": 4.22,
          "cls": "up",
          "amountYi": 22.6,
          "members": 18
        },
        {
          "rank": 291,
          "code": "ths-885851",
          "name": "烟草",
          "pct": "+3.25%",
          "pctNum": 3.25,
          "cls": "up",
          "amountYi": 22.2,
          "members": 0
        },
        {
          "rank": 292,
          "code": "ths-885697",
          "name": "深圳国企改革",
          "pct": "+1.22%",
          "pctNum": 1.22,
          "cls": "up",
          "amountYi": 15.5,
          "members": 0
        },
        {
          "rank": 293,
          "code": "ths-885748",
          "name": "可燃冰",
          "pct": "+3.33%",
          "pctNum": 3.33,
          "cls": "up",
          "amountYi": 13.9,
          "members": 9
        },
        {
          "rank": 294,
          "code": "ths-885915",
          "name": "物业管理",
          "pct": "+6.17%",
          "pctNum": 6.17,
          "cls": "up",
          "amountYi": 6.2,
          "members": 12
        },
        {
          "rank": 295,
          "code": "ths-885968",
          "name": "托育服务",
          "pct": "+5.46%",
          "pctNum": 5.46,
          "cls": "up",
          "amountYi": 6.1,
          "members": 6
        },
        {
          "rank": 296,
          "code": "ths-885814",
          "name": "信托概念",
          "pct": "+4.61%",
          "pctNum": 4.61,
          "cls": "up",
          "amountYi": 4.7,
          "members": 3
        }
      ]
    },
    {
      "key": "region",
      "name": "地区板块",
      "url": "https://stocklibs.com/cn/sectors?kind=region",
      "total": 33,
      "included": 20,
      "excluded": {
        "stale": 13,
        "noAmount": 0
      },
      "items": [
        {
          "rank": 1,
          "code": "ths-882008",
          "name": "广东(除深圳)",
          "pct": "+14.57%",
          "pctNum": 14.57,
          "cls": "up",
          "amountYi": 612.4,
          "members": 100
        },
        {
          "rank": 2,
          "code": "ths-882023",
          "name": "山东",
          "pct": "+10.83%",
          "pctNum": 10.83,
          "cls": "up",
          "amountYi": 612.1,
          "members": 100
        },
        {
          "rank": 3,
          "code": "ths-882026",
          "name": "浦东",
          "pct": "+10.42%",
          "pctNum": 10.42,
          "cls": "up",
          "amountYi": 579.5,
          "members": 100
        },
        {
          "rank": 4,
          "code": "ths-882033",
          "name": "浙江",
          "pct": "+14.03%",
          "pctNum": 14.03,
          "cls": "up",
          "amountYi": 456.2,
          "members": 100
        },
        {
          "rank": 5,
          "code": "ths-882014",
          "name": "湖北",
          "pct": "+10.24%",
          "pctNum": 10.24,
          "cls": "up",
          "amountYi": 381.7,
          "members": 100
        },
        {
          "rank": 6,
          "code": "ths-882005",
          "name": "福建",
          "pct": "+9.74%",
          "pctNum": 9.74,
          "cls": "up",
          "amountYi": 305.5,
          "members": 100
        },
        {
          "rank": 7,
          "code": "ths-882025",
          "name": "陕西",
          "pct": "+7.03%",
          "pctNum": 7.03,
          "cls": "up",
          "amountYi": 302.8,
          "members": 85
        },
        {
          "rank": 8,
          "code": "ths-882019",
          "name": "辽宁",
          "pct": "+6.05%",
          "pctNum": 6.05,
          "cls": "up",
          "amountYi": 280.3,
          "members": 85
        },
        {
          "rank": 9,
          "code": "ths-882013",
          "name": "河南",
          "pct": "+7.04%",
          "pctNum": 7.04,
          "cls": "up",
          "amountYi": 277.2,
          "members": 100
        },
        {
          "rank": 10,
          "code": "ths-882029",
          "name": "天津",
          "pct": "+6.23%",
          "pctNum": 6.23,
          "cls": "up",
          "amountYi": 268.6,
          "members": 75
        },
        {
          "rank": 11,
          "code": "ths-882018",
          "name": "江西",
          "pct": "+6.59%",
          "pctNum": 6.59,
          "cls": "up",
          "amountYi": 257.5,
          "members": 93
        },
        {
          "rank": 12,
          "code": "ths-882012",
          "name": "河北",
          "pct": "+6.01%",
          "pctNum": 6.01,
          "cls": "up",
          "amountYi": 212.7,
          "members": 86
        },
        {
          "rank": 13,
          "code": "ths-882003",
          "name": "重庆",
          "pct": "+5.39%",
          "pctNum": 5.39,
          "cls": "up",
          "amountYi": 192.3,
          "members": 80
        },
        {
          "rank": 14,
          "code": "ths-882032",
          "name": "云南",
          "pct": "+5.04%",
          "pctNum": 5.04,
          "cls": "up",
          "amountYi": 155.3,
          "members": 39
        },
        {
          "rank": 15,
          "code": "ths-882004",
          "name": "黑龙江",
          "pct": "+4.54%",
          "pctNum": 4.54,
          "cls": "up",
          "amountYi": 120.4,
          "members": 38
        },
        {
          "rank": 16,
          "code": "ths-882006",
          "name": "甘肃",
          "pct": "+4.82%",
          "pctNum": 4.82,
          "cls": "up",
          "amountYi": 108.6,
          "members": 34
        },
        {
          "rank": 17,
          "code": "ths-882011",
          "name": "海南",
          "pct": "+4.21%",
          "pctNum": 4.21,
          "cls": "up",
          "amountYi": 92.3,
          "members": 28
        },
        {
          "rank": 18,
          "code": "ths-882024",
          "name": "山西",
          "pct": "+3.39%",
          "pctNum": 3.39,
          "cls": "up",
          "amountYi": 79.6,
          "members": 41
        },
        {
          "rank": 19,
          "code": "ths-882016",
          "name": "吉林",
          "pct": "+5.88%",
          "pctNum": 5.88,
          "cls": "up",
          "amountYi": 79.3,
          "members": 47
        },
        {
          "rank": 20,
          "code": "ths-882009",
          "name": "广西",
          "pct": "+4.45%",
          "pctNum": 4.45,
          "cls": "up",
          "amountYi": 73.4,
          "members": 44
        }
      ]
    }
  ]
};
