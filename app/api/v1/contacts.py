from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from datetime import datetime

from ...database import get_db
from ...crud import contact as crud_contact
from ...schemas.contact import (
    ContactCreate,
    ContactUpdate,
    ContactInDB,
    ContactSearch,
    ContactStatistics  # Додаємо цей імпорт
)
from ...models.user import User
from ...security import get_current_active_user

router = APIRouter(prefix="/contacts", tags=["contacts"])


@router.post("/", response_model=ContactInDB, status_code=status.HTTP_201_CREATED)
def create_new_contact(
    contact: ContactCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return crud_contact.create_contact(db=db, contact=contact, user_id=current_user.id)


@router.get("/{contact_id}", response_model=ContactInDB)
def read_contact(
    contact_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    db_contact = crud_contact.get_contact(db, contact_id=contact_id)
    if db_contact is None:
        raise HTTPException(status_code=404, detail="Контакт не знайдено")
    if db_contact.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Недостатньо прав")
    return db_contact


@router.get("/", response_model=List[ContactInDB])
def read_contacts(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if current_user.role == "admin":
        contacts = crud_contact.get_contacts(db, skip=skip, limit=limit)
    else:
        contacts = crud_contact.get_contacts(db, skip=skip, limit=limit, user_id=current_user.id)
    return contacts


@router.post("/search", response_model=List[ContactInDB])
def search_contacts_endpoint(
    search_params: ContactSearch,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    contacts = crud_contact.search_contacts(
        db=db,
        search_params=search_params,
        user_id=None if current_user.role == "admin" else current_user.id,
        skip=skip,
        limit=limit
    )
    return contacts


@router.put("/{contact_id}", response_model=ContactInDB)
def update_existing_contact(
    contact_id: int,
    contact_update: ContactUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    db_contact = crud_contact.get_contact(db, contact_id=contact_id)
    if db_contact is None:
        raise HTTPException(status_code=404, detail="Контакт не знайдено")
    if db_contact.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Недостатньо прав")
    
    updated = crud_contact.update_contact(db, contact_id=contact_id, contact_update=contact_update)
    if updated is None:
        raise HTTPException(status_code=404, detail="Не вдалося оновити контакт")
    return updated


@router.delete("/{contact_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_contact(
    contact_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    db_contact = crud_contact.get_contact(db, contact_id=contact_id)
    if db_contact is None:
        raise HTTPException(status_code=404, detail="Контакт не знайдено")
    if db_contact.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Недостатньо прав")
    
    success = crud_contact.delete_contact(db, contact_id=contact_id)
    if not success:
        raise HTTPException(status_code=404, detail="Не вдалося видалити контакт")


# ✅ ЦЕ ПРАВИЛЬНИЙ ШЛЯХ ДЛЯ СТАТИСТИКИ
@router.get("/stats/summary", response_model=ContactStatistics)
def get_contact_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Отримати статистику по контактах"""
    user_id = None if current_user.role == "admin" else current_user.id
    stats = crud_contact.get_contact_statistics(db, user_id=user_id)
    return stats