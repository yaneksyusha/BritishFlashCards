# main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.models import User, CardSet, Card
from app.routes import auth, cards, users
import uvicorn

# Создаем таблицы
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="BritishFlashCards API",
    description="API для приложения учебных карточек с PostgreSQL",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Настройка CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Подключаем роуты
app.include_router(auth.router)
app.include_router(cards.router)
app.include_router(users.router)

@app.get("/")
async def root():
    return {
        "message": "BritishFlashCards API работает!",
        "database": "PostgreSQL",
        "version": "1.0.0",
        "endpoints": {
            "документация": "/docs",
            "регистрация": "/api/auth/register",
            "вход": "/api/auth/login",
            "пользователи": "/api/users",
            "наборы": "/api/cards/sets"
        }
    }

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "database": "PostgreSQL",
        "service": "BritishFlashCards API"
    }

if __name__ == "__main__":
    print("=" * 60)
    print("🚀 ЗАПУСК BritishFlashCards API с PostgreSQL")
    print("🌐 Адрес: http://localhost:8000")
    print("📚 Документация: http://localhost:8000/docs")
    print("📊 База данных: PostgreSQL (british_flashcards)")
    print("=" * 60)
    
    uvicorn.run(app, host="0.0.0.0", port=8000)