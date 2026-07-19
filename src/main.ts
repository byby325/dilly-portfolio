import './assets/main.css'

import { createApp } from 'vue'

import App from './App.vue'
import { reveal } from './directives/reveal'
import router from './router'

const app = createApp(App)
app.use(router)
app.directive('reveal', reveal)
app.mount('#app')
