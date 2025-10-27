import { createApp } from 'vue';
import { createPinia } from 'pinia';
// 完整导入Element Plus，会增加包大小
// import ElementPlus from 'element-plus'
// import 'element-plus/dist/index.css'
import App from './App.vue';
import './assets/global.css';

const app = createApp(App);

// app.use(ElementPlus)
app.use(createPinia());

app.mount('#app');
