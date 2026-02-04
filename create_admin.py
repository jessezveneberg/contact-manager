import sys
import os

# Додаємо кореневу директорію до шляху Python
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from app.database import SessionLocal, engine, Base  # Base імпортуємо з database
from app.crud.user import create_user, get_user_by_email
from app.schemas.user import UserCreate

def create_initial_users():
    # Створюємо таблиці, якщо вони ще не існують
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # Перевіряємо, чи існує вже адмін
        admin = get_user_by_email(db, email="admin@example.com")
        if not admin:
            # Створюємо адміна
            admin_user = UserCreate(
                email="admin@example.com",
                full_name="Адміністратор Системи",
                password="Admin123!",
                role="admin",
                is_active=True
            )
            create_user(db=db, user=admin_user)
            print("✅ Адміністратор створений успішно!")
            print("Email: admin@example.com")
            print("Password: Admin123!")
        else:
            print("ℹ️ Адміністратор вже існує")
        
        # Створюємо тестового менеджера
        manager = get_user_by_email(db, email="manager@example.com")
        if not manager:
            manager_user = UserCreate(
                email="manager@example.com",
                full_name="Менеджер Тестовий",
                password="Manager123!",
                role="manager",
                is_active=True
            )
            create_user(db=db, user=manager_user)
            print("✅ Менеджер створений успішно!")
            print("Email: manager@example.com")
            print("Password: Manager123!")
        else:
            print("ℹ️ Менеджер вже існує")
            
    except Exception as e:
        print(f"❌ Помилка: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    print("Створення початкових користувачів...")
    create_initial_users()
    print("Готово!")