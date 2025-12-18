# add_test_cards.py - Добавляем тестовые карточки
import psycopg2
from datetime import datetime

def add_test_cards():
    try:
        conn = psycopg2.connect("postgresql://postgres:postgres@localhost:5432/british_flashcards")
        cursor = conn.cursor()
        
        print("🃏 Добавляем тестовые карточки для изучения...")
        
        # Проверяем, есть ли уже карточки
        cursor.execute("SELECT COUNT(*) FROM cards")
        card_count = cursor.fetchone()[0]
        
        if card_count > 0:
            print(f"✅ В базе уже есть {card_count} карточек")
            
            # Показываем какие карточки есть
            cursor.execute("""
                SELECT cs.name, COUNT(c.id) as card_count
                FROM cardsets cs
                LEFT JOIN cards c ON cs.id = c.set_id
                GROUP BY cs.id, cs.name
                ORDER BY cs.id
            """)
            
            print("\n📚 Наборы и количество карточек:")
            for row in cursor.fetchall():
                print(f"   '{row[0]}': {row[1]} карточек")
        else:
            # Добавляем тестовые карточки
            print("➕ Добавляем тестовые карточки...")
            
            # Сначала убедимся, что есть набор
            cursor.execute("SELECT id FROM cardsets LIMIT 1")
            set_row = cursor.fetchone()
            
            if set_row:
                set_id = set_row[0]
                
                test_cards = [
                    ("Apple", "Яблоко", "английский", "легкая"),
                    ("Photosynthesis", "Фотосинтез", "биология", "средняя"),
                    ("Democracy", "Демократия", "политология", "сложная"),
                    ("Variable", "Переменная", "программирование", "легкая"),
                    ("Function", "Функция", "программирование", "средняя"),
                    ("Algorithm", "Алгоритм", "программирование", "средняя"),
                    ("Database", "База данных", "программирование", "средняя"),
                    ("API", "Application Programming Interface", "программирование", "сложная")
                ]
                
                for front, back, category, difficulty in test_cards:
                    cursor.execute("""
                        INSERT INTO cards (front, back, category, difficulty, user_id, set_id, created_at)
                        VALUES (%s, %s, %s, %s, %s, %s, NOW())
                    """, (front, back, category, difficulty, 1, set_id))
                
                conn.commit()
                print(f"✅ Добавлено {len(test_cards)} тестовых карточек в набор ID {set_id}")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("✅ Теперь функция 'Учить' должна работать!")
        print("🔗 Перейдите в 'Мои карточки' и нажмите 'Учить'")
        print("=" * 60)
        
    except Exception as e:
        print(f"❌ Ошибка: {e}")

if __name__ == "__main__":
    add_test_cards()