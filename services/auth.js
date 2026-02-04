import api from './api';

export const login = async (email, password) => {
  const params = new URLSearchParams();
  params.append('username', email);
  params.append('password', password);
  params.append('grant_type', 'password');

  const response = await api.post('/token', params, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  });

  // ✅ ЗБЕРЕГТИ ТОКЕН У localStorage
  const { access_token, user_id, full_name, role, email: userEmail } = response.data;
  
  if (access_token) {
    localStorage.setItem('access_token', access_token);
    localStorage.setItem('user', JSON.stringify({
      user_id,
      full_name,
      role,
      email: userEmail
    }));
  }

  return response.data;
};

export const getCurrentUser = async () => {
  try {
    const response = await api.get('/users/me');
    return response.data;
  } catch (error) {
    // Якщо токен недійсний, перенаправляємо на логін
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    throw error;
  }
};

export const logout = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('user');
  window.location.href = '/login';
};