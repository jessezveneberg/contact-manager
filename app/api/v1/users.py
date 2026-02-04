from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ...database import get_db
from ...crud import user as crud_user
from ...schemas.user import UserCreate, UserUpdate, UserInDB  # ← явный импорт
from ...security import get_current_active_user, get_current_admin_user
from ...models import User

router = APIRouter(prefix="/users", tags=["users"])


@router.post("/", response_model=UserInDB, dependencies=[Depends(get_current_admin_user)])
def create_new_user(
    user: UserCreate,
    db: Session = Depends(get_db)
):
    db_user = crud_user.get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Користувач з таким email уже існує")
    return crud_user.create_user(db=db, user=user)


@router.get("/me", response_model=UserInDB)
def read_own_user(current_user: User = Depends(get_current_active_user)):
    return current_user


@router.get("/{user_id}", response_model=UserInDB, dependencies=[Depends(get_current_admin_user)])
def read_user(user_id: int, db: Session = Depends(get_db)):
    db_user = crud_user.get_user(db, user_id=user_id)
    if db_user is None:
        raise HTTPException(status_code=404, detail="Користувача не знайдено")
    return db_user


@router.get("/", response_model=List[UserInDB], dependencies=[Depends(get_current_admin_user)])
def read_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    users = crud_user.get_users(db, skip=skip, limit=limit)
    return users


@router.put("/me", response_model=UserInDB)
def update_own_user(
    user_update: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Запрещаем менять роль самому себе
    update_data = user_update.model_dump(exclude_unset=True)
    if "role" in update_data:
        del update_data["role"]
    if "is_active" in update_data:
        del update_data["is_active"]
    
    updated_user = crud_user.update_user(db, user_id=current_user.id, user_update=user_update)
    if updated_user is None:
        raise HTTPException(status_code=404, detail="Не вдалося оновити профіль")
    return updated_user


@router.put("/{user_id}", response_model=UserInDB, dependencies=[Depends(get_current_admin_user)])
def update_user(
    user_id: int,
    user_update: UserUpdate,
    db: Session = Depends(get_db)
):
    db_user = crud_user.get_user(db, user_id=user_id)
    if db_user is None:
        raise HTTPException(status_code=404, detail="Користувача не знайдено")
    updated = crud_user.update_user(db, user_id=user_id, user_update=user_update)
    return updated