import { createApp } from 'vue'
import App from './App.vue'
import './styles/main.css'
import { initTheme } from './utils/theme.js'

initTheme()
createApp(App).mount('#app')
