import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { cardsAPI, getCurrentUser } from '../services/api';
import './StudySet.css';

function StudySet() {
  const { setId } = useParams();
  const navigate = useNavigate();
  
  const [cards, setCards] = useState([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [setName, setSetName] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [noCards, setNoCards] = useState(false);
  
  const user = getCurrentUser();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    const fetchCards = async () => {
      setLoading(true);
      setNoCards(false);
      try {
        // Получаем все наборы, чтобы узнать название текущего набора
        const sets = await cardsAPI.getAllCardSets();
        const currentSet = sets.find(set => set.id === parseInt(setId));
        
        if (currentSet) {
          setSetName(currentSet.name);
          
          // Получаем карточки набора
          const cardsData = await cardsAPI.getCardsBySetId(parseInt(setId));
          
          if (cardsData.length === 0) {
            // Если карточек нет, показываем сообщение
            setNoCards(true);
          } else {
            setCards(cardsData);
          }
        } else {
          // Набор не найден
          alert('Набор не найден!');
          navigate('/my-cards');
        }
      } catch (err) {
        console.error('Ошибка загрузки карточек:', err);
        // Пробуем загрузить из localStorage напрямую
        try {
          const key = `flashcards_cards_${user.id}`;
          const storedCards = JSON.parse(localStorage.getItem(key)) || {};
          const cardsData = storedCards[setId] || [];
          
          if (cardsData.length === 0) {
            setNoCards(true);
          } else {
            setCards(cardsData);
            
            // Получаем название набора из localStorage
            const setsKey = `flashcards_sets_${user.id}`;
            const storedSets = JSON.parse(localStorage.getItem(setsKey)) || [];
            const currentSet = storedSets.find(set => set.id === parseInt(setId));
            if (currentSet) {
              setSetName(currentSet.name);
            } else {
              setSetName('Неизвестный набор');
            }
          }
        } catch (localErr) {
          console.error('Ошибка загрузки из localStorage:', localErr);
          alert('Не удалось загрузить карточки для изучения');
          navigate('/my-cards');
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchCards();
  }, [setId, user, navigate]);

  const flipCard = () => {
    setIsFlipped(!isFlipped);
    setShowAnswer(!showAnswer);
  };

  const nextCard = (isCorrect = null) => {
    if (isCorrect !== null) {
      if (isCorrect) {
        setCorrectCount(correctCount + 1);
      } else {
        setIncorrectCount(incorrectCount + 1);
      }
    }
    
    setIsFlipped(false);
    setShowAnswer(false);
    
    if (currentCardIndex < cards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
    } else {
      // Если прошли все карточки, показываем статистику
      if (window.confirm(`Вы изучили все карточки!\nПравильно: ${correctCount}/${cards.length}\nХотите повторить?`)) {
        setCurrentCardIndex(0);
        setCorrectCount(0);
        setIncorrectCount(0);
      } else {
        navigate('/my-cards');
      }
    }
  };

  const prevCard = () => {
    setIsFlipped(false);
    setShowAnswer(false);
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
    }
  };

  const handleBack = () => {
    navigate('/my-cards');
  };

  const markAsKnown = () => {
    nextCard(true);
  };

  const markAsUnknown = () => {
    nextCard(false);
  };

  if (loading) {
    return (
      <div className="study-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Загрузка карточек для изучения...</p>
        </div>
      </div>
    );
  }

  // Улучшенное отображение когда нет карточек
  if (noCards) {
    return (
      <div className="study-page">
        <div className="study-header">
          <button onClick={handleBack} className="btn btn-outline">
            ← Вернуться к наборам
          </button>
        </div>
        <div className="no-cards-message">
          <h2>😕 В этом наборе пока нет карточек</h2>
          <p>Добавьте карточки в набор, чтобы начать обучение</p>
          <button onClick={handleBack} className="btn btn-primary">
            Вернуться к моим карточкам
          </button>
        </div>
      </div>
    );
  }

  if (cards.length === 0 && !noCards) {
    return (
      <div className="study-page">
        <div className="no-cards-message">
          <h2>В этом наборе нет карточек</h2>
          <p>Добавьте карточки в набор, чтобы начать изучение</p>
          <button onClick={handleBack} className="btn btn-primary">
            Вернуться к моим карточкам
          </button>
        </div>
      </div>
    );
  }

  const currentCard = cards[currentCardIndex];

  return (
    <div className="study-page">
      {/* Верхняя панель */}
      <div className="study-header">
        <button onClick={handleBack} className="btn btn-outline">
          ← Вернуться к наборам
        </button>
        <div className="study-info">
          <h2>Изучение: {setName}</h2>
          <div className="study-stats">
            <span className="stat">
              Карточка {currentCardIndex + 1} из {cards.length}
            </span>
            <span className="stat correct">✓ {correctCount}</span>
            <span className="stat incorrect">✗ {incorrectCount}</span>
          </div>
        </div>
      </div>

      {/* Основная карточка для изучения */}
      <div className="study-main">
        <div 
          className={`study-card ${isFlipped ? 'flipped' : ''}`}
          onClick={flipCard}
        >
          <div className="card-inner">
            <div className="card-front">
              <div className="card-content">
                <h3>Вопрос</h3>
                <div className="card-text">
                  {currentCard.front}
                </div>
                <div className="card-hint">
                  Нажмите на карточку или кнопку ниже, чтобы увидеть ответ
                </div>
              </div>
            </div>
            <div className="card-back">
              <div className="card-content">
                <h3>Ответ</h3>
                <div className="card-text">
                  {currentCard.back}
                </div>
                <div className="card-hint">
                  Нажмите на карточку, чтобы вернуться к вопросу
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Кнопки управления */}
        <div className="study-controls">
          <div className="control-group">
            <button 
              className="btn btn-secondary"
              onClick={prevCard}
              disabled={currentCardIndex === 0}
            >
              ← Назад
            </button>
            <button 
              className="btn btn-flip"
              onClick={flipCard}
            >
              {isFlipped ? 'Скрыть ответ' : 'Показать ответ'}
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => nextCard()}
              disabled={currentCardIndex === cards.length - 1}
            >
              Вперед →
            </button>
          </div>
          
          <div className="control-group">
            <p className="did-you-know">Вы знали ответ?</p>
            <div className="answer-buttons">
              <button 
                className="btn btn-success"
                onClick={markAsKnown}
              >
                Да, знал ✓
              </button>
              <button 
                className="btn btn-danger"
                onClick={markAsUnknown}
              >
                Нет, не знал ✗
              </button>
            </div>
          </div>
        </div>

        {/* Информация о карточке */}
        <div className="card-metadata">
          <div className="metadata-item">
            <span className="label">Категория:</span>
            <span className="value">{currentCard.category}</span>
          </div>
          <div className="metadata-item">
            <span className="label">Сложность:</span>
            <span className="value">{currentCard.difficulty}</span>
          </div>
          <div className="metadata-item">
            <span className="label">Прогресс:</span>
            <span className="value">
              {Math.round((currentCardIndex + 1) / cards.length * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Быстрая навигация по карточкам */}
      <div className="card-navigation">
        <h4>Быстрый переход:</h4>
        <div className="card-dots">
          {cards.map((_, index) => (
            <button
              key={index}
              className={`card-dot ${index === currentCardIndex ? 'active' : ''}`}
              onClick={() => {
                setCurrentCardIndex(index);
                setIsFlipped(false);
                setShowAnswer(false);
              }}
              title={`Карточка ${index + 1}`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default StudySet;