# Цей файл може бути порожнім або містити наступне:
from .database import Base, engine, get_db
from .config import settings

# Імпортуємо моделі
from .models.user import User
from .models.contact import Contact, Interaction, Document

__all__ = ["Base", "engine", "get_db", "settings", "User", "Contact", "Interaction", "Document"]