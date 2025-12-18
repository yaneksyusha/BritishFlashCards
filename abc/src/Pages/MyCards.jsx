import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cardsAPI, getCurrentUser } from '../services/api';
import './MyCards.css';

function MyCards() {
  const [cardSets, setCardSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [user, setUser] = useState(null);
  
  const [newSet, setNewSet] = useState({
    name: '',
    description: '',
    theme: 'британский'
  });
  
  const [showCardForm, setShowCardForm] = useState(false);
  const [selectedSetId, setSelectedSetId] = useState(null);
  const [newCard, setNewCard] = useState({
    front: '',
    back: '',
    category: 'английский',
    difficulty: 'средняя',
    set_id: null
  });
  
  const [selectedSetCards, setSelectedSetCards] = useState([]);
  const [showCards, setShowCards] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    
    setUser(currentUser);
    fetchCardSets();
  }, [navigate]);

  const fetchCardSets = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await cardsAPI.getAllCardSets();
      setCardSets(data || []);
    } catch (err) {
      setError(err.message || 'Ошибка загрузки карточек');
      
      if (err.status === 401 || err.message?.includes('401')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
        return;
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSet = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    
    if (!newSet.name.trim()) {
      setError('Введите название набора');
      return;
    }
    
    try {
      const data = await cardsAPI.createCardSet(newSet);
      
      setCardSets([...cardSets, data]);
      setSuccessMessage(`Набор "${newSet.name}" успешно создан!`);
      
      setNewSet({
        name: '',
        description: '',
        theme: 'британский'
      });
      setShowCreateForm(false);
      
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Ошибка создания набора');
    }
  };

  const handleDeleteSet = async (setId, setName) => {
    if (!window.confirm(`Вы уверены, что хотите удалить набор "${setName}"?`)) {
      return;
    }
    
    setError('');
    
    try {
      await cardsAPI.deleteCardSet(setId);
      
      setCardSets(cardSets.filter(set => set.id !== setId));
      setSuccessMessage(`Набор "${setName}" удален`);
      
      if (selectedSetId === setId) {
        setShowCards(false);
        setSelectedSetId(null);
      }
      
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Ошибка удаления набора');
    }
  };

  const handleShowCards = async (setId) => {
    setLoading(true);
    setError('');
    
    try {
      const cards = await cardsAPI.getCardsBySetId(setId);
      setSelectedSetCards(cards);
      setSelectedSetId(setId);
      setShowCards(true);
    } catch (err) {
      setError(err.message || 'Ошибка загрузки карточек');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCard = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!newCard.front.trim() || !newCard.back.trim()) {
      setError('Заполните обе стороны карточки');
      return;
    }
    
    if (!selectedSetId) {
      setError('Выберите набор для карточки');
      return;
    }
    
    try {
      const cardData = {
        ...newCard,
        set_id: selectedSetId
      };
      
      const data = await cardsAPI.createCard(cardData);
      
      setSelectedSetCards([...selectedSetCards, data]);
      setSuccessMessage('Карточка успешно добавлена!');
      
      setNewCard({
        front: '',
        back: '',
        category: 'английский',
        difficulty: 'средняя',
        set_id: selectedSetId
      });
      
      const updatedSets = cardSets.map(set => {
        if (set.id === selectedSetId) {
          return { ...set, card_count: (set.card_count || 0) + 1 };
        }
        return set;
      });
      setCardSets(updatedSets);
      
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Ошибка создания карточки');
    }
  };

  const handleDeleteCard = async (cardId, frontText) => {
    if (!window.confirm(`Удалить карточку "${frontText}"?`)) {
      return;
    }
    
    try {
      await cardsAPI.deleteCard(cardId);
      
      setSelectedSetCards(selectedSetCards.filter(card => card.id !== cardId));
      
      const updatedSets = cardSets.map(set => {
        if (set.id === selectedSetId) {
          return { ...set, card_count: Math.max(0, (set.card_count || 1) - 1) };
        }
        return set;
      });
      setCardSets(updatedSets);
      
      setSuccessMessage('Карточка удалена');
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Ошибка удаления карточки');
    }
  };

  const handleStartStudy = (setId) => {
    navigate(`/study/${setId}`);
  };

  if (loading && cardSets.length === 0) {
    return (
      <div className="my-cards-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Загрузка ваших карточек...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-cards-page">
      {/* УДАЛЕН ЦЕНТРИРОВАННЫЙ ЗАГОЛОВОК */}

      {error && (
        <div className="notification error">
          <span className="notification-close" onClick={() => setError('')}>×</span>
          {error}
        </div>
      )}
      
      {successMessage && (
        <div className="notification success">
          <span className="notification-close" onClick={() => setSuccessMessage('')}>×</span>
          {successMessage}
        </div>
      )}

      <section className="card-sets-section">
        <div className="section-header">
          <h2>Мои наборы карточек</h2>
          <button 
            className="btn btn-primary"
            onClick={() => setShowCreateForm(!showCreateForm)}
          >
            {showCreateForm ? 'Отмена' : '+ Создать новый набор'}
          </button>
        </div>

        {/* Остальной код без изменений */}
        {showCreateForm && (
          <div className="create-form">
            <h3>Создать новый набор</h3>
            <form onSubmit={handleCreateSet}>
              <div className="form-group">
                <input
                  type="text"
                  placeholder="Название набора*"
                  value={newSet.name}
                  onChange={(e) => setNewSet({...newSet, name: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-group">
                <textarea
                  placeholder="Описание (необязательно)"
                  value={newSet.description}
                  onChange={(e) => setNewSet({...newSet, description: e.target.value})}
                  rows="3"
                />
              </div>
              
              <div className="form-group">
                <label>Тема набора:</label>
                <select
                  value={newSet.theme}
                  onChange={(e) => setNewSet({...newSet, theme: e.target.value})}
                >
                  <option value="британский">Британская тема</option>
                  <option value="английский">Английский язык</option>
                  <option value="математика">Математика</option>
                  <option value="история">История</option>
                  <option value="программирование">Программирование</option>
                  <option value="другое">Другое</option>
                </select>
              </div>
              
              <div className="form-buttons">
                <button type="submit" className="btn btn-primary">
                  Создать набор
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowCreateForm(false)}
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        )}

        {cardSets.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📚</div>
            <h3>У вас пока нет наборов карточек</h3>
            <p>Создайте свой первый набор, чтобы начать обучение!</p>
            <button 
              className="btn btn-primary"
              onClick={() => setShowCreateForm(true)}
            >
              Создать первый набор
            </button>
          </div>
        ) : (
          <div className="card-sets-grid">
            {cardSets.map((set) => (
              <div key={set.id} className="card-set-item">
                <div className="card-set-header">
                  <div className="card-set-theme" data-theme={set.theme}>
                    {set.theme}
                  </div>
                  <div className="card-set-actions">
                    <button 
                      className="btn-icon delete"
                      onClick={() => handleDeleteSet(set.id, set.name)}
                      title="Удалить набор"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                <div className="card-set-content">
                  <h3>{set.name}</h3>
                  {set.description && <p className="card-set-description">{set.description}</p>}
                  
                  <div className="card-set-stats">
                    <div className="stat">
                      <span className="stat-icon">📊</span>
                      <span className="stat-value">{set.card_count || 0}</span>
                      <span className="stat-label">карточек</span>
                    </div>
                    <div className="stat">
                      <span className="stat-icon">📅</span>
                      <span className="stat-label">
                        {new Date(set.created_at).toLocaleDateString('ru-RU')}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="card-set-footer">
                  <button 
                    className="btn btn-primary"
                    onClick={() => handleStartStudy(set.id)}
                    disabled={!set.card_count}
                  >
                    {set.card_count ? 'Учить' : 'Нет карточек'}
                  </button>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => {
                      handleShowCards(set.id);
                      setShowCardForm(true);
                    }}
                  >
                    Добавить карточку
                  </button>
                  <button 
                    className="btn btn-outline"
                    onClick={() => handleShowCards(set.id)}
                  >
                    Просмотреть ({set.card_count || 0})
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Остальной код без изменений */}
      {showCards && selectedSetCards.length > 0 && (
        <section className="cards-section">
          <div className="section-header">
            <h2>
              Карточки в наборе: {
                cardSets.find(s => s.id === selectedSetId)?.name || 'Неизвестный набор'
              }
            </h2>
            <button 
              className="btn btn-outline"
              onClick={() => setShowCards(false)}
            >
              Скрыть карточки
            </button>
          </div>
          
          <div className="cards-list">
            {selectedSetCards.map((card) => (
              <div key={card.id} className="card-item">
                <div className="card-content">
                  <div className="card-side card-front">
                    <h4>Вопрос / Термин</h4>
                    <p>{card.front}</p>
                  </div>
                  <div className="card-side card-back">
                    <h4>Ответ / Определение</h4>
                    <p>{card.back}</p>
                  </div>
                  <div className="card-info">
                    <span className="card-category">{card.category}</span>
                    <span className="card-difficulty">{card.difficulty}</span>
                  </div>
                </div>
                <div className="card-actions">
                  <button 
                    className="btn-icon delete"
                    onClick={() => handleDeleteCard(card.id, card.front)}
                    title="Удалить карточку"
                  >
                    Удалить
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {showCardForm && selectedSetId && (
        <section className="create-card-section">
          <div className="section-header">
            <h3>Добавить новую карточку</h3>
            <button 
              className="btn btn-outline"
              onClick={() => setShowCardForm(false)}
            >
              Закрыть
            </button>
          </div>
          
          <form onSubmit={handleCreateCard} className="create-card-form">
            <div className="form-row">
              <div className="form-group">
                <label>Передняя сторона (вопрос/термин)*</label>
                <textarea
                  placeholder="Например: 'Photosynthesis'"
                  value={newCard.front}
                  onChange={(e) => setNewCard({...newCard, front: e.target.value})}
                  required
                  rows="3"
                />
              </div>
              
              <div className="form-group">
                <label>Задняя сторона (ответ/определение)*</label>
                <textarea
                  placeholder="Например: 'Процесс превращения солнечного света в энергию растениями'"
                  value={newCard.back}
                  onChange={(e) => setNewCard({...newCard, back: e.target.value})}
                  required
                  rows="3"
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Категория</label>
                <select
                  value={newCard.category}
                  onChange={(e) => setNewCard({...newCard, category: e.target.value})}
                >
                  <option value="английский">Английский язык</option>
                  <option value="математика">Математика</option>
                  <option value="история">История</option>
                  <option value="биология">Биология</option>
                  <option value="география">География</option>
                  <option value="программирование">Программирование</option>
                  <option value="другое">Другое</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Сложность</label>
                <select
                  value={newCard.difficulty}
                  onChange={(e) => setNewCard({...newCard, difficulty: e.target.value})}
                >
                  <option value="легкая">Легкая</option>
                  <option value="средняя">Средняя</option>
                  <option value="сложная">Сложная</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Добавить в набор:</label>
                <div className="set-selector">
                  {cardSets.find(s => s.id === selectedSetId)?.name || 'Неизвестный набор'}
                </div>
              </div>
            </div>
            
            <div className="form-buttons">
              <button type="submit" className="btn btn-primary">
                Добавить карточку
              </button>
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => setShowCardForm(false)}
              >
                Отмена
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}

export default MyCards;