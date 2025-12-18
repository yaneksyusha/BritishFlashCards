import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('📝 Начинаем регистрацию:', formData);
    
    if (formData.password !== formData.confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      console.log('📤 Отправка запроса регистрации...');
      
      const response = await fetch('http://localhost:8000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password
        }),
      });
      
      console.log('📥 Ответ получен, статус:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Ошибка регистрации');
      }
      
      const data = await response.json();
      console.log('✅ Успешная регистрация:', data);
      
      // Сохраняем данные
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Очищаем возможные старые данные - ДОБАВЛЕННЫЙ КОД
      const userId = data.user.id;
      localStorage.removeItem(`flashcards_sets_${userId}`);
      localStorage.removeItem(`flashcards_cards_${userId}`);
      
      // Перенаправляем
      navigate('/my-cards');
      
    } catch (err) {
      console.error('❌ Ошибка регистрации:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  return (
    <div className="auth-page">
      <div className="auth-form">
        <h2>Регистрация</h2>
        
        {error && (
          <div className="notification error">
            <strong>Ошибка:</strong> {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <input 
            type="text" 
            name="username"
            placeholder="Имя пользователя" 
            value={formData.username}
            onChange={handleChange}
            required
            disabled={loading}
          />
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
          />
          <input 
            type="password" 
            name="confirmPassword"
            placeholder="Повторите пароль" 
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            disabled={loading}
          />
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>
        
        <p>Уже есть аккаунт? <a href="/login">Войдите</a></p>
        
        <div style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
          <p><strong>Для теста можно использовать:</strong></p>
          <p>Email: test@test.com</p>
          <p>Пароль: любой</p>
        </div>
      </div>
    </div>
  );
}

export default Register;