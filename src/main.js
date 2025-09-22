import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'; // Import Pinia

const pinia = createPinia(); // Tworzenie instancji Pinia
const app = createApp(App);

//link do Google Fonts z Material Icons
const link = document.createElement('link');
link.href = 'https://fonts.googleapis.com/icon?family=Material+Icons';
link.rel = 'stylesheet';
document.head.appendChild(link);

app.use(pinia); // Rejestracja Pinia
app.use(router);
app.mount('#app');


