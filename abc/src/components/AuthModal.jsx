import { useState } from 'react';
import { authAPI } from '../services/api';

function AuthModal({ isOpen, onClose, onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!isLogin && formData.password !== formData.confirmPassword) {
      setError('Пароли не совпадают');
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        const data = await authAPI.login({
          email: formData.email,
          password: formData.password
        });
        onLoginSuccess(data.user, data.access_token);
      } else {
        const data = await authAPI.register({
          username: formData.username,
          email: formData.email,
          password: formData.password
        });
        onLoginSuccess(data.user, data.access_token);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        
        <h2>{isLogin ? 'Вход в аккаунт' : 'Регистрация'}</h2>
        
        {error && (
          <div className="notification error">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <input 
              type="text" 
              name="username"
              placeholder="Имя пользователя" 
              value={formData.username}
              onChange={handleChange}
              required
              disabled={loading}
              minLength="3"
            />
          )}
          
          <input 
            type="email" 
            name="email"
            placeholder="Email" 
            value={formData.email}
            onChange={handleChange}
            required
            disabled={loading}
          />
          
          <input 
            type="password" 
            name="password"
            placeholder="Пароль" 
            value={formData.password}
            onChange={handleChange}
            required
            disabled={loading}
            minLength="6"
          />
          
          {!isLogin && (
            <input 
              type="password" 
              name="confirmPassword"
              placeholder="Повторите пароль" 
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              disabled={loading}
            />
          )}
          
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Загрузка...' : (isLogin ? 'Войти' : 'Зарегистрироваться')}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: '20px' }}>
          {isLogin ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}
          <button 
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setFormData({
                username: '',
                email: '',
                password: '',
                confirmPassword: ''
              });
            }}
            style={{
              background: 'none',
              border: 'none',
              color: '#C8102E',
              cursor: 'pointer',
              marginLeft: '5px',
              textDecoration: 'underline'
            }}
          >
            {isLogin ? 'Зарегистрируйтесь' : 'Войдите'}
          </button>
        </p>
      </div>
    </div>
  );
}

export default AuthModal;