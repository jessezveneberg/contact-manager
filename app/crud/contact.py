from sqlalchemy.orm import Session
from sqlalchemy import func, or_, and_
from typing import List, Optional, Dict, Any
from datetime import datetime

from ..models import Contact
from ..schemas.contact import (
    ContactCreate,
    ContactUpdate,
    ContactSearch,
    ContactStatus
)


def create_contact(db: Session, contact: ContactCreate, user_id: int) -> Contact:
    db_contact = Contact(
        **contact.model_dump(),
        owner_id=user_id,
        created_by=user_id,
        created_at=datetime.utcnow()
    )
    db.add(db_contact)
    db.commit()
    db.refresh(db_contact)
    return db_contact


def get_contact(db: Session, contact_id: int) -> Optional[Contact]:
    return db.query(Contact).filter(
        Contact.id == contact_id,
        Contact.is_active == True
    ).first()


def get_contacts(
    db: Session, 
    skip: int = 0, 
    limit: int = 100,
    user_id: Optional[int] = None
) -> List[Contact]:
    query = db.query(Contact).filter(Contact.is_active == True)
    
    if user_id:
        query = query.filter(Contact.owner_id == user_id)
    
    return query.offset(skip).limit(limit).all()


def search_contacts(
    db: Session,
    search_params: ContactSearch,
    user_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 100
) -> List[Contact]:
    query = db.query(Contact).filter(Contact.is_active == True)
    
    if user_id:
        query = query.filter(Contact.owner_id == user_id)
    
    # Search by query string
    if search_params.query:
        search_term = f"%{search_params.query}%"
        query = query.filter(
            or_(
                Contact.full_name.ilike(search_term),
                Contact.phone.ilike(search_term),
                Contact.email.ilike(search_term),
                Contact.company.ilike(search_term)
            )
        )
    
    # Filter by status
    if search_params.status:
        query = query.filter(Contact.status == search_params.status)
    
    # Filter by city/region
    if search_params.city:
        query = query.filter(Contact.city == search_params.city)
    if search_params.region:
        query = query.filter(Contact.region == search_params.region)
    
    # Filter by date range
    if search_params.date_from:
        query = query.filter(Contact.created_at >= search_params.date_from)
    if search_params.date_to:
        query = query.filter(Contact.created_at <= search_params.date_to)
    
    # Filter by deal value
    if search_params.min_deal_value is not None:
        query = query.filter(Contact.deal_value >= search_params.min_deal_value)
    if search_params.max_deal_value is not None:
        query = query.filter(Contact.deal_value <= search_params.max_deal_value)
    
    return query.offset(skip).limit(limit).all()


def update_contact(
    db: Session, 
    contact_id: int, 
    contact_update: ContactUpdate
) -> Optional[Contact]:
    db_contact = get_contact(db, contact_id)
    if not db_contact:
        return None
    
    update_data = contact_update.model_dump(exclude_unset=True)
    update_data["updated_at"] = datetime.utcnow()
    
    for field, value in update_data.items():
        setattr(db_contact, field, value)
    
    db.commit()
    db.refresh(db_contact)
    return db_contact


def delete_contact(db: Session, contact_id: int) -> bool:
    db_contact = get_contact(db, contact_id)
    if not db_contact:
        return False
    
    # Soft delete for GDPR compliance
    db_contact.is_active = False
    db_contact.updated_at = datetime.utcnow()
    
    db.commit()
    return True


def get_contact_statistics(db: Session, user_id: Optional[int] = None) -> Dict[str, Any]:
    query = db.query(Contact).filter(Contact.is_active == True)
    
    if user_id:
        query = query.filter(Contact.owner_id == user_id)
    
    # Total contacts
    total = query.count()
    
    # Count by status
    by_status = {}
    statuses = [status.value for status in ContactStatus]
    for status in statuses:
        count = query.filter(Contact.status == status).count()
        by_status[status] = count
    
    # Calculate total deal value
    total_value_result = db.query(
        func.sum(Contact.deal_value)
    ).filter(Contact.is_active == True)
    
    if user_id:
        total_value_result = total_value_result.filter(Contact.owner_id == user_id)
    
    total_deal_value = total_value_result.scalar() or 0
    
    # Calculate average deal value
    avg_deal_value = total_deal_value / total if total > 0 else 0
    
    return {
        "total_contacts": total,
        "by_status": by_status,
        "total_deal_value": float(total_deal_value),
        "avg_deal_value": float(avg_deal_value)
    }