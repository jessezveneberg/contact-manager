# Виправлений файл app/schemas/__init__.py

# Імпортуємо тільки схеми Pydantic, не моделі SQLAlchemy
from .contact import (
    ContactBase,
    ContactCreate,
    ContactUpdate,
    ContactInDB,
    ContactSearch,
    ContactStatistics,
    ContactStatus
)

from .user import (
    UserBase,
    UserCreate,
    UserUpdate,
    UserInDB,
    Token,
    TokenData
)

__all__ = [
    # Contact schemas
    "ContactBase",
    "ContactCreate",
    "ContactUpdate",
    "ContactInDB",
    "ContactSearch",
    "ContactStatistics",
    "ContactStatus",
    
    # User schemas
    "UserBase",
    "UserCreate",
    "UserUpdate",
    "UserInDB",
    "Token",
    "TokenData"
]