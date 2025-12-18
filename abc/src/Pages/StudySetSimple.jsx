// StudySetLocal.jsx - БЕРЕТ КАРТОЧКИ ИЗ LOCALSTORAGE
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCurrentUser } from '../services/api';

export default function StudySetLocal() {
  const { setId } = useParams();
  const navigate = useNavigate();
  
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [setName, setSetName] = useState('Мой набор');
  
  // Берем пользователя
  const user = getCurrentUser();
  
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    // ПРОСТОЙ СПОСОБ: берем карточки из localStorage
    const loadCardsFromStorage = () => {
      setLoading(true);
      
      try {
        // Пытаемся получить карточки из localStorage
        const storedCards = JSON.parse(localStorage.getItem('flashcards_cards')) || {};
        const userId = user.id;
        
        // Ищем карточки этого пользователя
        const userCardsKey = `flashcards_cards_${userId}`;
        const userStoredCards = JSON.parse(localStorage.getItem(userCardsKey)) || {};
        
        // Если есть карточки для этого набора - берем их
        if (userStoredCards[setId] && userStoredCards[setId].length > 0) {
          const userCards = userStoredCards[setId];
          setCards(userCards);
          console.log(`✅ Нашел ${userCards.length} карточек в localStorage`);
        } 
        // Или берем из общего хранилища
        else if (storedCards[setId] && storedCards[setId].length > 0) {
          const savedCards = storedCards[setId];
          setCards(savedCards);
          console.log(`✅ Нашел ${savedCards.length} карточек в общем localStorage`);
        }
        // Если ничего нет - показываем тестовые
        else {
          console.log('⚠️ Карточек нет, показываю тестовые');
          setCards([
            { id: 1, front: 'Apple', back: 'Яблоко', category: 'английский' },
            { id: 2, front: 'Photosynthesis', back: 'Фотосинтез', category: 'биология' },
            { id: 3, front: 'Democracy', back: 'Демократия', category: 'политология' },
          ]);
        }
        
        // Получаем название набора
        const storedSets = JSON.parse(localStorage.getItem('flashcards_sets')) || {};
        const userSetsKey = `flashcards_sets_${userId}`;
        const userStoredSets = JSON.parse(localStorage.getItem(userSetsKey)) || {};
        
        if (userStoredSets.length > 0) {
          const foundSet = userStoredSets.find(set => set.id == setId);
          if (foundSet) {
            setSetName(foundSet.name);
          }
        } else if (storedSets.length > 0) {
          const foundSet = storedSets.find(set => set.id == setId);
          if (foundSet) {
            setSetName(foundSet.name);
          }
        }
        
      } catch (error) {
        console.error('Ошибка загрузки:', error);
        // Всегда показываем тестовые карточки
        setCards([
          { id: 1, front: 'Apple', back: 'Яблоко' },
          { id: 2, front: 'Photosynthesis', back: 'Фотосинтез' },
          { id: 3, front: 'Democracy', back: 'Демократия' },
        ]);
      } finally {
        setLoading(false);
      }
    };
    
    // Вызываем с небольшой задержкой
    setTimeout(loadCardsFromStorage, 100);
    
  }, [setId, user, navigate]);

  // Если грузится
  if (loading) {
    return (
      <div style={{ padding: '50px', textAlign: 'center' }}>
        <div style={{ 
          width: '50px', 
          height: '50px', 
          border: '5px solid #f3f3f3',
          borderTop: '5px solid #0F2D5F',
          borderRadius: '50%',
          margin: '0 auto 20px',
          animation: 'spin 1s linear infinite'
        }}></div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
        <p>Загружаю ваши карточки...</p>
      </div>
    );
  }

  // Если карточек нет
  if (cards.length === 0) {
    return (
      <div style={{ padding: '50px', textAlign: 'center' }}>
        <h2 style={{ color: '#0F2D5F' }}>😕 Нет карточек для изучения</h2>
        <p>Сначала добавьте карточки в этот набор</p>
        <button 
          onClick={() => navigate('/my-cards')}
          style={{
            marginTop: '20px',
            padding: '12px 24px',
            backgroundColor: '#0F2D5F',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          Вернуться к наборам
        </button>
      </div>
    );
  }

  const currentCard = cards[currentIndex];
  
  // ПРОСТЫЕ ФУНКЦИИ
  const handleBack = () => navigate('/my-cards');
  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex(prev => prev >= cards.length - 1 ? 0 : prev + 1);
  };
  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex(prev => prev <= 0 ? cards.length - 1 : prev - 1);
  };
  const handleFlip = () => setIsFlipped(!isFlipped);

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Шапка */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '30px',
        flexWrap: 'wrap',
        gap: '15px'
      }}>
        <button 
          onClick={handleBack}
          style={{
            padding: '10px 20px',
            backgroundColor: '#0F2D5F',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          ← Назад
        </button>
        
        <div style={{ textAlign: 'center', flex: 1 }}>
          <h1 style={{ color: '#0F2D5F', margin: '0 0 10px 0' }}>
            {setName}
          </h1>
          <div style={{ 
            backgroundColor: '#f0f4f8', 
            padding: '5px 15px',
            borderRadius: '20px',
            display: 'inline-block',
            color: '#666'
          }}>
            {cards.length} карточек
          </div>
        </div>
        
        <div style={{ 
          backgroundColor: '#f0f4f8',
          padding: '8px 16px',
          borderRadius: '20px',
          color: '#666',
          minWidth: '150px',
          textAlign: 'center'
        }}>
          Карточка {currentIndex + 1} из {cards.length}
        </div>
      </div>
      
      {/* Карточка */}
      <div 
        style={{
          width: '100%',
          height: '300px',
          backgroundColor: isFlipped ? '#0F2D5F' : 'white',
          color: isFlipped ? 'white' : '#0F2D5F',
          border: `3px solid ${isFlipped ? '#C8102E' : '#0F2D5F'}`,
          borderRadius: '15px',
          padding: '30px',
          margin: '0 auto 30px',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          transition: 'all 0.3s',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
        }}
        onClick={handleFlip}
      >
        <h3 style={{ fontSize: '24px', marginBottom: '20px' }}>
          {isFlipped ? 'ОТВЕТ' : 'ВОПРОС'}
        </h3>
        
        <div style={{ 
          fontSize: '32px', 
          fontWeight: 'bold',
          marginBottom: '20px',
          textAlign: 'center',
          minHeight: '60px',
          display: 'flex',
          alignItems: 'center'
        }}>
          {isFlipped ? currentCard.back : currentCard.front}
        </div>
        
        <div style={{ fontSize: '14px', opacity: 0.7, marginTop: '20px' }}>
          {isFlipped ? 'Нажмите, чтобы вернуться к вопросу' : 'Нажмите, чтобы увидеть ответ'}
        </div>
      </div>
      
      {/* Кнопки управления */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        gap: '20px',
        marginBottom: '30px',
        flexWrap: 'wrap'
      }}>
        <button 
          onClick={handlePrev}
          style={{
            padding: '12px 24px',
            backgroundColor: '#0F2D5F',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '16px',
            minWidth: '120px'
          }}
        >
          ← Назад
        </button>
        
        <button 
          onClick={handleFlip}
          style={{
            padding: '12px 30px',
            backgroundColor: '#C8102E',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '16px',
            minWidth: '160px'
          }}
        >
          {isFlipped ? 'СКРЫТЬ ОТВЕТ' : 'ПОКАЗАТЬ ОТВЕТ'}
        </button>
        
        <button 
          onClick={handleNext}
          style={{
            padding: '12px 24px',
            backgroundColor: '#0F2D5F',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '16px',
            minWidth: '120px'
          }}
        >
          Вперед →
        </button>
      </div>
      
      {/* Прогресс */}
      <div style={{ 
        backgroundColor: '#f8f9fa', 
        padding: '20px', 
        borderRadius: '10px',
        marginBottom: '30px'
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '15px'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '14px', color: '#666' }}>Прогресс</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#0F2D5F' }}>
              {Math.round((currentIndex + 1) / cards.length * 100)}%
            </div>
          </div>
          
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '14px', color: '#666' }}>Осталось</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#C8102E' }}>
              {cards.length - currentIndex - 1}
            </div>
          </div>
          
          {currentCard.category && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '14px', color: '#666' }}>Категория</div>
              <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#0F2D5F' }}>
                {currentCard.category}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Быстрая навигация точками */}
      <div style={{ textAlign: 'center' }}>
        <p style={{ color: '#666', marginBottom: '15px' }}>Быстрый переход:</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {cards.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentIndex(index);
                setIsFlipped(false);
              }}
              style={{
                width: '35px',
                height: '35px',
                borderRadius: '50%',
                backgroundColor: index === currentIndex ? '#0F2D5F' : '#e8edf5',
                color: index === currentIndex ? 'white' : '#666',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold'
              }}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}