import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

function User() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserProfile = async () => {
      const token = localStorage.getItem('token');
      
      if (!token) {
        navigate('/login');
        return;
      }

      try {
        const userData = await authAPI.getProfile();
        setUser(userData);
      } catch (err) {
        setError(err.message || 'Ошибка загрузки профиля');
        // Если токен недействителен, перенаправляем на страницу входа
        localStorage.removeItem('token');
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="auth-page">
        <div className="auth-form">
          <h2>Загрузка профиля...</h2>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="auth-page">
        <div className="auth-form">
          <h2>Ошибка</h2>
          <div className="notification error">{error}</div>
          <button onClick={() => navigate('/login')} className="btn btn-primary">
            Перейти к входу
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-form">
        <h2>Профиль пользователя</h2>
        
        <div style={{ textAlign: 'left', marginBottom: '20px' }}>
          <p><strong>Имя пользователя:</strong> {user?.username}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Дата регистрации:</strong> {new Date(user?.createdAt).toLocaleDateString()}</p>
        </div>
        
        <div className="hero-buttons">
          <button onClick={() => navigate('/my-cards')} className="btn btn-primary">
            Мои карточки
          </button>
          <button onClick={handleLogout} className="btn btn-secondary">
            Выйти
          </button>
        </div>
      </div>
    </div>
  );
}

export default User;