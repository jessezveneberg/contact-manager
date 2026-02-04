from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import pytz

# Явные импорты вместо from . import schemas
from .schemas.user import Token  # ← ключевое исправление
from . import security  # Імпортуємо тільки security, не crud
from .database import engine, get_db, Base
from .config import settings
from .api.v1 import contacts, users
from .models.user import User

# Create database tables
Base.metadata.create_all(bind=engine)

# Initialize FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Додаток для управління контактами з українською специфікою",
    openapi_tags=[
        {
            "name": "contacts",
            "description": "Операції з контактами клієнтів"
        },
        {
            "name": "users",
            "description": "Операції з користувачами та автентифікація"
        },
        {
            "name": "auth",
            "description": "Автентифікація та авторизація"
        }
    ]
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(contacts.router)
app.include_router(users.router)

@app.get("/", tags=["root"])
async def root():
    """Кореневий ендпоінт"""
    return {
        "message": "Ласкаво просимо до Contact Manager CRM",
        "version": settings.APP_VERSION,
        "documentation": "/docs",
        "api_docs": "/docs",
        "redoc": "/redoc"
    }

@app.get("/health", tags=["health"])
async def health_check():
    """Перевірка стану системи"""
    return {
        "status": "healthy",
        "timestamp": datetime.now(pytz.timezone('Europe/Kiev')).isoformat(),
        "timezone": "Europe/Kiev"
    }

@app.post("/token", response_model=Token, tags=["auth"])
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    # Безпосередньо запитуємо користувача з бази, щоб уникнути циклічних імпортів
    user = db.query(User).filter(
        User.email == form_data.username,
        User.is_active == True
    ).first()
    
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неправильне ім'я користувача або пароль",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    
    # Update last login
    user.last_login = datetime.utcnow()
    db.commit()
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": user.id,
        "full_name": user.full_name,
        "role": user.role,
        "email": user.email  # Додаємо email для frontend
    }

# Ukrainian language middleware
@app.middleware("http")
async def add_ua_language_header(request, call_next):
    response = await call_next(request)
    response.headers["Content-Language"] = "uk-UA"
    response.headers["Content-Type"] = "application/json; charset=utf-8"
    return response

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )