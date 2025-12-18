// App.jsx - БАЗОВАЯ РАБОЧАЯ ВЕРСИЯ
import './App.css';
import { Routes, Route } from 'react-router-dom';
import Home from './Pages/Home';
import Login from './Pages/Login';
import Register from './Pages/Register';
import MyCards from './Pages/MyCards';
import StudySetSimple from './Pages/StudySetSimple';;
import { useState, useEffect } from 'react';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Проверяем, есть ли данные пользователя в localStorage
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('user');
      }
    }
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/';
  };

  return (
    <div className="App">
      <header className="header">
        <nav className="nav">
          <div className="logo">BritishFlashCards</div>
          <div className="nav-links">
            <a href="/">Главная</a>
            {user && <a href="/my-cards">Мои карточки</a>}
            
            {user ? (
              <button onClick={handleLogout} className="btn-nav-logout">
                Выйти
              </button>
            ) : (
              <>
                <a href="/login">Войти</a>
                <a href="/register">Регистрация</a>
              </>
            )}
          </div>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/my-cards" element={<MyCards />} />
          <Route path="/study/:setId" element={<StudySetSimple />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/register" element={<Register onLogin={handleLogin} />} />
        </Routes>
      </main>

      <footer className="footer">
        <p>© 2024 BritishFlashCards - Учебный проект</p>
      </footer>
    </div>
  );
}

export default App;