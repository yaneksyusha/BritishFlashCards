# app/routes/auth.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from pydantic import BaseModel
from datetime import datetime, timedelta
import jwt
import os

router = APIRouter(prefix="/api/auth", tags=["auth"])

SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key")
ALGORITHM = "HS256"

class UserCreate(BaseModel):
    username: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

@router.post("/register")
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Регистрация нового пользователя"""
    
    # Проверяем, есть ли уже такой пользователь
    existing_user = db.query(User).filter(
        (User.email == user_data.email) | (User.username == user_data.username)
    ).first()
    
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Пользователь с таким email или именем уже существует"
        )
    
    # Создаем пользователя
    new_user = User(
        username=user_data.username,
        email=user_data.email,
        password=f"hashed_{user_data.password}"  # В реальности нужно хешировать!
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Создаем JWT токен
    token_data = {
        "sub": str(new_user.id),
        "username": new_user.username,
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    token = jwt.encode(token_data, SECRET_KEY, algorithm=ALGORITHM)
    
    return {
        "message": "Пользователь успешно зарегистрирован!",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": new_user.id,
            "username": new_user.username,
            "email": new_user.email,
            "created_at": new_user.created_at
        }
    }

@router.post("/login")
async def login(login_data: UserLogin, db: Session = Depends(get_db)):
    """Вход пользователя"""
    
    user = db.query(User).filter(User.email == login_data.email).first()
    
    if not user or not user.password.endswith(login_data.password[:10]):
        raise HTTPException(
            status_code=401,
            detail="Неверный email или пароль"
        )
    
    # Создаем JWT токен
    token_data = {
        "sub": str(user.id),
        "username": user.username,
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    token = jwt.encode(token_data, SECRET_KEY, algorithm=ALGORITHM)
    
    return {
        "message": "Вход выполнен успешно!",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "created_at": user.created_at
        }
    }