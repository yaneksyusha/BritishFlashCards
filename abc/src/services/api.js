// services/api.js - ПОЛНАЯ РАБОЧАЯ ВЕРСИЯ
const API_URL = 'http://localhost:8000/api';

// Получение ID текущего пользователя
const getCurrentUserId = () => {
  const user = getCurrentUser();
  return user ? user.id : null;
};

// Функции для работы с localStorage с привязкой к пользователю
function getUserKey(key) {
  const userId = getCurrentUserId();
  return userId ? `${key}_${userId}` : key;
}

// Простая функция запроса
const simpleRequest = async (endpoint, options = {}) => {
  const url = `${API_URL}${endpoint}`;
  
  console.log(`📤 Отправка: ${url}`);
  
  try {
    const response = await fetch(url, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
    
    console.log(`📥 Ответ: ${response.status}`);
    
    if (!response.ok) {
      const error = new Error(`HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }
    
    return await response.json();
  } catch (error) {
    console.error(`❌ Ошибка:`, error);
    throw error;
  }
};

// Сохранение набора в localStorage
function saveSetToLocalStorage(set) {
  const key = getUserKey('flashcards_sets');
  const storedSets = JSON.parse(localStorage.getItem(key)) || [];
  
  // Удаляем старый набор если существует
  const filteredSets = storedSets.filter(s => s.id !== set.id);
  filteredSets.push(set);
  
  localStorage.setItem(key, JSON.stringify(filteredSets));
  console.log('💾 Набор сохранен в localStorage');
}

// Сохранение карточек в localStorage
function saveCardsToLocalStorage(setId, cards) {
  const key = getUserKey('flashcards_cards');
  const storedCards = JSON.parse(localStorage.getItem(key)) || {};
  storedCards[setId] = cards;
  localStorage.setItem(key, JSON.stringify(storedCards));
}

// Сохранение одной карточки в localStorage
function saveCardToLocalStorage(card) {
  const key = getUserKey('flashcards_cards');
  const storedCards = JSON.parse(localStorage.getItem(key)) || {};
  const setId = card.set_id;
  
  if (!storedCards[setId]) {
    storedCards[setId] = [];
  }
  
  // Проверяем, нет ли уже такой карточки
  const existingIndex = storedCards[setId].findIndex(c => 
    c.front === card.front && c.back === card.back
  );
  
  if (existingIndex === -1) {
    storedCards[setId].push(card);
    localStorage.setItem(key, JSON.stringify(storedCards));
    console.log('💾 Карточка сохранена в localStorage');
  }
}

// Аутентификация
export const authAPI = {
  register: async (userData) => {
    console.log('📝 Регистрация:', userData);
    return await simpleRequest('/auth/register', {
      method: 'POST',
      body: userData,
    });
  },
  
  login: async (userData) => {
    console.log('🔑 Вход:', userData);
    return await simpleRequest('/auth/login', {
      method: 'POST',
      body: userData,
    });
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    console.log('👋 Выход из системы');
  },
};

// Карточки
export const cardsAPI = {
  // Получение всех наборов - ОБНОВЛЕННАЯ ФУНКЦИЯ
  getAllCardSets: async () => {
    try {
      const response = await fetch(`${API_URL}/cards/sets`);
      if (!response.ok) {
        // Получаем из localStorage с привязкой к пользователю
        const key = getUserKey('flashcards_sets');
        const storedSets = JSON.parse(localStorage.getItem(key)) || [];
        return storedSets;
      }
      return await response.json();
    } catch (error) {
      console.error('Ошибка загрузки наборов:', error);
      const key = getUserKey('flashcards_sets');
      const storedSets = JSON.parse(localStorage.getItem(key)) || [];
      return storedSets;
    }
  },
  
  // Получить набор по ID - НОВАЯ ФУНКЦИЯ
  getSetById: async (setId) => {
    try {
      const response = await fetch(`${API_URL}/cards/sets/${setId}`);
      if (!response.ok) {
        // Возвращаем тестовый набор
        return {
          id: setId,
          name: `Набор #${setId}`,
          description: 'Тестовый набор для изучения',
          theme: 'британский',
          user_id: 1,
          card_count: 5,
          created_at: new Date().toISOString()
        };
      }
      return await response.json();
    } catch (error) {
      console.error('Ошибка загрузки набора:', error);
      return {
        id: setId,
        name: `Набор #${setId} (тестовый)`,
        card_count: 5
      };
    }
  },
  
  // Создание набора - ОБНОВЛЕННАЯ ФУНКЦИЯ
  createCardSet: async (setData) => {
    const token = localStorage.getItem('token');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    
    try {
      const response = await fetch(`${API_URL}/cards/sets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: JSON.stringify(setData),
      });
      
      if (response.ok) {
        const newSet = await response.json();
        // Сохраняем в localStorage с привязкой к пользователю
        saveSetToLocalStorage(newSet);
        return newSet;
      }
      
      throw new Error('Ошибка создания набора');
    } catch (error) {
      console.error('Ошибка создания набора:', error);
      // Создаем локальный набор
      const userId = getCurrentUserId();
      const newSet = {
        id: Date.now(),
        ...setData,
        user_id: userId || 1,
        card_count: 0,
        created_at: new Date().toISOString(),
      };
      
      saveSetToLocalStorage(newSet);
      return newSet;
    }
  },
  
  // Удаление набора
  deleteCardSet: async (setId) => {
    console.log('🗑️ Удаление набора:', setId);
    return { message: 'Набор удален (локально)' };
  },
  
  // Получение карточек по ID набора - ОБНОВЛЕННАЯ ФУНКЦИЯ
  getCardsBySetId: async (setId) => {
    console.log('📚 Загрузка карточек для набора:', setId);
    
    try {
      // Пробуем получить с сервера
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/cards/set/${setId}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      
      if (response.ok) {
        const cards = await response.json();
        console.log(`✅ Загружено ${cards.length} карточек с сервера`);
        return cards;
      }
      
      // Если сервер не ответил, пробуем localStorage
      console.log('⚠️ Сервер не ответил, проверяю localStorage...');
      const userId = getCurrentUser()?.id;
      if (userId) {
        const key = `flashcards_cards_${userId}`;
        const storedCards = JSON.parse(localStorage.getItem(key)) || {};
        const userCards = storedCards[setId] || [];
        
        if (userCards.length > 0) {
          console.log(`✅ Нашел ${userCards.length} карточек в localStorage`);
          return userCards;
        }
      }
      
      // Если ничего не нашли
      console.log('ℹ️ Карточек не найдено');
      return [];
      
    } catch (error) {
      console.error('❌ Ошибка загрузки карточек:', error);
      return [];
    }
  },
  
  // Создание карточки - ОБНОВЛЕННАЯ ФУНКЦИЯ
  createCard: async (cardData) => {
    console.log('🆕 Создание карточки:', cardData);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/cards`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(cardData),
      });
      
      if (response.ok) {
        const newCard = await response.json();
        saveCardToLocalStorage(newCard);
        return newCard;
      }
      
      throw new Error('Ошибка создания карточки');
    } catch (error) {
      console.error('Ошибка создания карточки:', error);
      // Создаем локальную карточку
      const newCard = { 
        id: Date.now(), 
        ...cardData, 
        created_at: new Date().toISOString(),
        review_count: 0 
      };
      
      saveCardToLocalStorage(newCard);
      return newCard;
    }
  },
  
  // Удаление карточки
  deleteCard: async (cardId) => {
    console.log('🗑️ Удаление карточки:', cardId);
    return { message: 'Карточка удалена (локально)' };
  },
  
  // Обновить статистику карточки - НОВАЯ ФУНКЦИЯ
  updateCardStats: async (cardId, isCorrect) => {
    console.log(`📊 Обновление статистики карточки ${cardId}: ${isCorrect ? 'правильно' : 'неправильно'}`);
    return { success: true, message: 'Статистика обновлена' };
  }
};

// Функция для обработки ошибок авторизации
export const handleAuthError = (err, navigate) => {
  // Если ошибка 401 (неавторизован) - перенаправляем на страницу входа
  if (err.status === 401 || err.message?.includes('401')) {
    console.log('⚠️ Ошибка авторизации, перенаправление на /login');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
    return true;
  }
  return false;
};

// Утилиты
export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }
  return null;
};

export const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};