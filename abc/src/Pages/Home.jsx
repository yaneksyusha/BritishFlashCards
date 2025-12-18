import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();
  
  // Состояние для демо карточек
  const [demoCards] = useState([
    { front: "Apple", back: "Яблоко" },
    { front: "Photosynthesis", back: "Фотосинтез" },
    { front: "Renaissance", back: "Эпоха Возрождения" },
    { front: "JavaScript", back: "Язык программирования" },
    { front: "Democracy", back: "Демократия" },
    { front: "Photosynthesis", back: "Процесс превращения света в энергию растениями" },
  ]);
  
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);

  // Проверяем авторизацию при загрузке
  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, []);

  // Функции для навигации по карточкам
  const nextCard = () => {
    setIsFlipped(false);
    setCurrentCardIndex((prevIndex) => 
      prevIndex === demoCards.length - 1 ? 0 : prevIndex + 1
    );
  };

  const prevCard = () => {
    setIsFlipped(false);
    setCurrentCardIndex((prevIndex) => 
      prevIndex === 0 ? demoCards.length - 1 : prevIndex - 1
    );
  };

  // Функция для начала обучения
  const handleStartStudy = () => {
    if (isLoggedIn) {
      navigate('/my-cards');
    } else {
      navigate('/login');
    }
  };

  // Функция для показа информации о проекте
  const handleAboutProject = () => {
    setShowAboutModal(true);
  };

  // Функция для переворота карточки
  const flipCard = () => {
    setIsFlipped(!isFlipped);
  };

  return (
    <div className="home-page">
      {/* Главный баннер */}
      <section className="hero">
        <div className="hero-content">
          <h1>Эффективное обучение с карточками</h1>
          <p>Создавайте учебные карточки и запоминайте информацию быстрее с помощью методики интервального повторения</p>
          <div className="hero-buttons">
            <button 
              className="btn btn-primary" 
              onClick={handleStartStudy}
            >
              {isLoggedIn ? 'Мои карточки' : 'Начать обучение'}
            </button>
            <button 
              className="btn btn-secondary"
              onClick={handleAboutProject}
            >
              О проекте
            </button>
          </div>
        </div>
      </section>

      {/* Демо карточки */}
      <section className="demo-section">
        <div className="container">
          <h2>Попробуйте сами!</h2>
          <p className="demo-description">Нажмите на карточку, чтобы перевернуть ее и увидеть ответ</p>
          
          <div 
            className={`card demo-card ${isFlipped ? 'flipped' : ''}`} 
            onClick={flipCard}
          >
            <div className="card-inner">
              <div className="card-front">
                <h3>{demoCards[currentCardIndex].front}</h3>
                <p className="card-hint">Нажмите, чтобы перевернуть</p>
              </div>
              <div className="card-back">
                <h3>{demoCards[currentCardIndex].back}</h3>
                <p className="card-hint">Нажмите, чтобы вернуть</p>
              </div>
            </div>
          </div>
          
          <div className="card-controls">
            <button className="btn btn-secondary" onClick={prevCard}>
              Назад
            </button>
            <span className="card-counter">
              Карточка {currentCardIndex + 1} из {demoCards.length}
            </span>
            <button className="btn btn-secondary" onClick={nextCard}>
              Вперед
            </button>
          </div>
        </div>
      </section>

      {/* Дополнительные карточки для демонстрации */}
      <section className="more-cards-section">
        <div className="container">
          <h2>Примеры карточек в системе</h2>
          <div className="cards-grid">
            <div className="card">
              <h3>Photosynthesis</h3>
              <p>Фотосинтез</p>
              <div className="card-tags">
                <span className="tag">биология</span>
                <span className="tag">средняя</span>
              </div>
            </div>
            <div className="card">
              <h3>Renaissance</h3>
              <p>Эпоха Возрождения</p>
              <div className="card-tags">
                <span className="tag">история</span>
                <span className="tag">сложная</span>
              </div>
            </div>
            <div className="card">
              <h3>JavaScript</h3>
              <p>Язык программирования</p>
              <div className="card-tags">
                <span className="tag">программирование</span>
                <span className="tag">средняя</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Как это работает */}
      <section className="how-it-works">
        <div className="container">
          <h2>Как это работает?</h2>
          <div className="steps-grid">
            <div className="step">
              <div className="step-icon">1️⃣</div>
              <h3>Создайте карточки</h3>
              <p>Добавьте термины на одной стороне и определения на другой</p>
            </div>
            <div className="step">
              <div className="step-icon">2️⃣</div>
              <h3>Систематизируйте</h3>
              <p>Разделите карточки по темам и уровням сложности</p>
            </div>
            <div className="step">
              <div className="step-icon">3️⃣</div>
              <h3>Учитесь</h3>
              <p>Используйте методику интервального повторения для лучшего запоминания</p>
            </div>
            <div className="step">
              <div className="step-icon">4️⃣</div>
              <h3>Отслеживайте прогресс</h3>
              <p>Смотрите статистику и улучшайте свои результаты</p>
            </div>
          </div>
        </div>
      </section>

      {/* Модальное окно "О проекте" */}
      {showAboutModal && (
        <div className="modal-overlay" onClick={() => setShowAboutModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button 
              className="modal-close"
              onClick={() => setShowAboutModal(false)}
            >
              ×
            </button>
            <h2>О проекте BritishFlashCards</h2>
            <div className="modal-body">
              <p><strong>BritishFlashCards</strong> - это современная система для создания и изучения учебных карточек.</p>
              
              <h3>Основные возможности:</h3>
              <ul>
                <li>Создание персонализированных наборов карточек</li>
                <li>Система тегов и категорий для организации</li>
                <li>Интерактивный режим изучения</li>
                <li>Отслеживание прогресса обучения</li>
                <li>Адаптивный дизайн для всех устройств</li>
              </ul>
              
              <h3>Методология:</h3>
              <p>Мы используем методику интервального повторения (spaced repetition), которая помогает запоминать информацию эффективнее.</p>
              
              <h3>Британская тема:</h3>
              <p>Дизайн проекта вдохновлен цветами британского флага, что добавляет элегантности и уникальности.</p>
              
              <div className="modal-footer">
                <button 
                  className="btn btn-primary"
                  onClick={handleStartStudy}
                >
                  {isLoggedIn ? 'Перейти к моим карточкам' : 'Начать обучение'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;