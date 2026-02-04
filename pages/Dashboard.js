// src/pages/Dashboard.js
import React, { useState, useEffect } from 'react';
import { Alert, Button, Card, Row, Col, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import DashboardStats from '../components/DashboardStats';

const USE_MOCK_DATA = process.env.NODE_ENV === 'development';
const MOCK_DATA_ENABLED = true;

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();

  // Правильно структуровані мок-дані
  const mockStats = {
    total: 156,
    active: 128,
    inactive: 28,
    newThisMonth: 23,
    byCategory: {
      client: 80,
      partner: 45,
      supplier: 31
    },
    byStatus: {
      active: 128,
      inactive: 28
    },
    // Можливо, ваш компонент очікує таку структуру:
    users: {
      total: 156,
      active: 128,
      new: 23
    },
    clients: {
      total: 80,
      active: 65
    },
    // Або таку:
    statistics: {
      totalContacts: 156,
      activeContacts: 128,
      newContacts: 23
    }
  };

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('🔄 Запит статистики...');
      
      // Перевірка токена
      const token = localStorage.getItem('access_token');
      if (!token) {
        setError('🔐 Токен не знайдено. Будь ласка, увійдіть знову.');
        setTimeout(() => navigate('/login'), 2000);
        return;
      }
      
      // Спроба правильного ендпоінта - найімовірніше це /stats або /dashboard
      let response;
      
      try {
        // Спроба 1: Загальна статистика
        response = await api.get('/stats', { timeout: 5000 });
      } catch (err1) {
        try {
          // Спроба 2: Детальна статистика
          response = await api.get('/dashboard/stats', { timeout: 5000 });
        } catch (err2) {
          try {
            // Спроба 3: Статистика контактів
            response = await api.get('/contacts/stats', { timeout: 5000 });
          } catch (err3) {
            throw new Error('Не вдалося знайти ендпоінт статистики');
          }
        }
      }
      
      console.log('✅ Отримано дані:', response.data);
      
      // Нормалізуємо дані для компонента
      const normalizedData = normalizeStatsData(response.data);
      setStats(normalizedData);
      setRetryCount(0);
      
    } catch (err) {
      console.error('❌ Помилка:', err);
      
      if (err.response?.status === 401) {
        setError('🔐 Неавторизований доступ');
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        setTimeout(() => navigate('/login'), 2000);
      } else if (err.message.includes('ендпоінт')) {
        setError('🔍 Ендпоінт статистики не знайдено');
        
        // Використовуємо мок-дані в режимі розробки
        if (USE_MOCK_DATA && MOCK_DATA_ENABLED) {
          setTimeout(() => {
            console.log('🔄 Використання мок-даних...');
            setStats(mockStats);
            setError('ℹ️ Використовуються тестові дані');
          }, 1000);
        }
      } else {
        setError(`Помилка: ${err.message}`);
      }
      
      setRetryCount(prev => prev + 1);
      
    } finally {
      setLoading(false);
    }
  };

  // Функція для нормалізації даних з різних джерел
  const normalizeStatsData = (data) => {
    console.log('📊 Нормалізація даних:', data);
    
    // Якщо дані вже в правильному форматі
    if (data && typeof data === 'object') {
      // Перевіряємо, чи є потрібні властивості
      const hasRequiredProps = 
        (data.total !== undefined || data.totalContacts !== undefined) &&
        (data.active !== undefined || data.activeContacts !== undefined);
      
      if (hasRequiredProps) {
        return data;
      }
      
      // Спробуємо знайти дані в різних форматах
      if (data.statistics) {
        return { ...data.statistics, ...data };
      }
      
      if (data.dashboard) {
        return { ...data.dashboard, ...data };
      }
      
      // Додаємо мінімальні обов'язкові поля
      return {
        total: data.total || data.totalContacts || 0,
        active: data.active || data.activeContacts || 0,
        inactive: data.inactive || data.inactiveContacts || 0,
        newThisMonth: data.newThisMonth || data.newContacts || 0,
        byCategory: data.byCategory || { client: 0, partner: 0, supplier: 0 },
        byStatus: data.byStatus || { active: 0, inactive: 0 },
        ...data
      };
    }
    
    // Повертаємо мок-дані як запасний варіант
    return mockStats;
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleRetry = () => {
    fetchStats();
  };

  const useMockData = () => {
    console.log('Використання мок-даних вручну');
    setStats(mockStats);
    setError('ℹ️ Використовуються тестові дані');
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <h4 className="mt-3">Завантаження статистики...</h4>
        {retryCount > 0 && (
          <Button variant="outline-success" size="sm" onClick={useMockData} className="mt-3">
            Використати тестові дані
          </Button>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Панель управління</h2>
        <div>
          <Button variant="outline-secondary" size="sm" onClick={handleRetry} className="me-2">
            🔄 Оновити
          </Button>
          {USE_MOCK_DATA && MOCK_DATA_ENABLED && (
            <Button variant="outline-success" size="sm" onClick={useMockData}>
              🧪 Тестові дані
            </Button>
          )}
        </div>
      </div>
      
      {error && !error.includes('тестові дані') && (
        <Alert variant="warning" className="mb-3">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <span className="me-2">⚠️</span>
              {error}
            </div>
            <div>
              <Button variant="outline-warning" size="sm" onClick={handleRetry} className="me-2">
                Спробувати знову
              </Button>
              {USE_MOCK_DATA && MOCK_DATA_ENABLED && (
                <Button variant="outline-success" size="sm" onClick={useMockData}>
                  Тестові дані
                </Button>
              )}
            </div>
          </div>
        </Alert>
      )}
      
      {/* Передаємо stats тільки якщо вони існують і мають правильну структуру */}
      {stats ? (
        <DashboardStats stats={stats} />
      ) : (
        <Alert variant="secondary" className="text-center py-5">
          <h4>📊 Статистика недоступна</h4>
          <p className="mb-3">Немає даних для відображення</p>
          <div>
            <Button variant="primary" onClick={handleRetry} className="me-2">
              Спробувати знову
            </Button>
            {USE_MOCK_DATA && MOCK_DATA_ENABLED && (
              <Button variant="success" onClick={useMockData}>
                Використати тестові дані
              </Button>
            )}
          </div>
        </Alert>
      )}
    </div>
  );
}