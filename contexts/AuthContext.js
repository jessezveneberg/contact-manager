import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as authService from '../services/auth';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        setLoading(false);
        return;
      }

      // Перевіряємо чи є збережені дані користувача
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }

      // Синхронізуємо з сервером
      const userData = await authService.getCurrentUser();
      
      // Оновлюємо локальне сховище
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
    } catch (error) {
      console.error('Authentication error:', error);
      
      // При помилці 401 читання користувача, очищаємо токен
      if (error.response?.status === 401) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      const data = await authService.login(email, password);
      
      // Зберігаємо токен
      localStorage.setItem('access_token', data.access_token);
      
      // Створюємо об'єкт користувача
      const userData = {
        id: data.user_id,
        full_name: data.full_name,
        role: data.role,
        email: email
      };
      
      // Зберігаємо дані користувача
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      return { success: true, data };
      
    } catch (error) {
      console.error('Login error:', error);
      
      // Повертаємо деталі помилки
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Помилка авторизації' 
      };
      
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    // Очищаємо всі дані автентифікації
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    
    // Скидаємо стан
    setUser(null);
    setLoading(false);
    
    // Перенаправляємо на сторінку логіну
    navigate('/login', { replace: true });
  };

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
    checkAuthStatus
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};