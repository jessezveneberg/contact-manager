// src/services/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Content-Language': 'uk-UA',
    'Accept': 'application/json'
  },
  timeout: 10000,
});

// Додавання токена
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔐 Додано токен до запиту:', config.url);
    } else {
      console.warn('⚠️ Токен відсутній для запиту:', config.url);
    }
    return config;
  },
  (error) => {
    console.error('❌ Помилка в запиті:', error);
    return Promise.reject(error);
  }
);

// Обробка відповідей
api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url}: ${response.status}`);
    return response;
  },
  (error) => {
    if (error.response) {
      // Сервер відповів з помилкою
      const { status, data } = error.response;
      const url = error.config?.url;
      
      console.error(`❌ ${error.config?.method?.toUpperCase()} ${url}: ${status}`);
      
      if (status === 422) {
        console.error('🔍 Помилка валідації (422):', data);
        // Не редіректимо на логін для 422 - це не проблема авторизації
      } else if (status === 401) {
        console.error('🔐 Неавторизований доступ (401)');
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        
        if (!window.location.pathname.includes('/login')) {
          setTimeout(() => {
            window.location.href = '/login';
          }, 1500);
        }
      }
      
      console.error('Деталі помилки:', data);
    } else if (error.request) {
      console.error('🌐 Немає відповіді від сервера:', error.message);
    } else {
      console.error('💥 Помилка налаштування запиту:', error.message);
    }
    
    return Promise.reject(error);
  }
);

export default api;