# app/routes/cards.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import CardSet, Card
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/api/cards", tags=["cards"])

class CardSetCreate(BaseModel):
    name: str
    description: Optional[str] = None
    theme: str = "британский"

class CardCreate(BaseModel):
    front: str
    back: str
    category: str = "английский"
    difficulty: str = "средняя"
    set_id: int

@router.get("/sets")
async def get_all_sets(db: Session = Depends(get_db)):
    """Получить все наборы карточек"""
    sets = db.query(CardSet).all()
    
    # Добавляем количество карточек в каждом наборе
    result = []
    for card_set in sets:
        card_count = db.query(Card).filter(Card.set_id == card_set.id).count()
        set_dict = {
            "id": card_set.id,
            "name": card_set.name,
            "description": card_set.description,
            "theme": card_set.theme,
            "user_id": card_set.user_id,
            "created_at": card_set.created_at,
            "card_count": card_count
        }
        result.append(set_dict)
    
    return result

@router.post("/sets")
async def create_set(set_data: CardSetCreate, db: Session = Depends(get_db)):
    """Создать новый набор карточек"""
    # В реальности нужно проверять авторизацию!
    new_set = CardSet(
        name=set_data.name,
        description=set_data.description,
        theme=set_data.theme,
        user_id=1  # Временное значение
    )
    
    db.add(new_set)
    db.commit()
    db.refresh(new_set)
    
    return {
        "id": new_set.id,
        "name": new_set.name,
        "description": new_set.description,
        "theme": new_set.theme,
        "user_id": new_set.user_id,
        "created_at": new_set.created_at,
        "card_count": 0
    }

@router.get("/set/{set_id}")
async def get_cards_by_set(set_id: int, db: Session = Depends(get_db)):
    """Получить карточки по ID набора"""
    cards = db.query(Card).filter(Card.set_id == set_id).all()
    return cards

@router.post("/")
async def create_card(card_data: CardCreate, db: Session = Depends(get_db)):
    """Создать новую карточку"""
    # Проверяем, существует ли набор
    card_set = db.query(CardSet).filter(CardSet.id == card_data.set_id).first()
    if not card_set:
        raise HTTPException(status_code=404, detail="Набор не найден")
    
    new_card = Card(
        front=card_data.front,
        back=card_data.back,
        category=card_data.category,
        difficulty=card_data.difficulty,
        user_id=card_set.user_id,
        set_id=card_data.set_id
    )
    
    db.add(new_card)
    db.commit()
    db.refresh(new_card)
    
    return {
        "id": new_card.id,
        "front": new_card.front,
        "back": new_card.back,
        "category": new_card.category,
        "difficulty": new_card.difficulty,
        "user_id": new_card.user_id,
        "set_id": new_card.set_id,
        "created_at": new_card.created_at
    }

# НОВЫЕ РОУТЫ ДОБАВЛЕНЫ ЗДЕСЬ:

@router.get("/sets/{set_id}")
async def get_set_by_id(set_id: int, db: Session = Depends(get_db)):
    """Получить набор по ID"""
    card_set = db.query(CardSet).filter(CardSet.id == set_id).first()
    if not card_set:
        raise HTTPException(status_code=404, detail="Набор не найден")
    
    # Считаем количество карточек
    card_count = db.query(Card).filter(Card.set_id == set_id).count()
    
    return {
        "id": card_set.id,
        "name": card_set.name,
        "description": card_set.description,
        "theme": card_set.theme,
        "user_id": card_set.user_id,
        "created_at": card_set.created_at,
        "card_count": card_count
    }

@router.get("/{card_id}")
async def get_card_by_id(card_id: int, db: Session = Depends(get_db)):
    """Получить карточку по ID"""
    card = db.query(Card).filter(Card.id == card_id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Карточка не найдена")
    
    return card

@router.delete("/{card_id}")
async def delete_card(card_id: int, db: Session = Depends(get_db)):
    """Удалить карточку"""
    card = db.query(Card).filter(Card.id == card_id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Карточка не найдена")
    
    db.delete(card)
    db.commit()
    
    return {"message": "Карточка удалена", "card_id": card_id}

@router.delete("/sets/{set_id}")
async def delete_set(set_id: int, db: Session = Depends(get_db)):
    """Удалить набор"""
    card_set = db.query(CardSet).filter(CardSet.id == set_id).first()
    if not card_set:
        raise HTTPException(status_code=404, detail="Набор не найден")
    
    # Сначала удаляем все карточки в наборе
    db.query(Card).filter(Card.set_id == set_id).delete()
    
    # Затем удаляем сам набор
    db.delete(card_set)
    db.commit()
    
    return {"message": "Набор удален", "set_id": set_id}