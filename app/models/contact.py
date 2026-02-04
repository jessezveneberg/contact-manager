from sqlalchemy import Column, Integer, String, Text, DateTime, JSON, Boolean, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from ..database import Base

class Contact(Base):
    __tablename__ = "contacts"
    
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(255), nullable=False, index=True)
    phone = Column(String(50), nullable=False, index=True)
    email = Column(String(255), index=True)
    company = Column(String(255))
    position = Column(String(255))
    
    # Ukrainian-specific fields
    city = Column(String(100))
    region = Column(String(100))
    nova_poshta_office = Column(String(100))
    
    # Sales pipeline
    status = Column(String(50), default="lead")  # lead, contacted, qualified, proposal, negotiation, closed_won, closed_lost
    pipeline_stage = Column(String(100))
    deal_value = Column(Integer, default=0)
    probability = Column(Integer, default=0)
    
    # Additional info
    tags = Column(JSON)  # List of tags
    notes = Column(Text)
    source = Column(String(100))  # How they were acquired
    
    # Relationships
    owner_id = Column(Integer, ForeignKey("users.id"))
    created_by = Column(Integer, ForeignKey("users.id"))
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_contacted = Column(DateTime(timezone=True))
    
    # GDPR compliance
    gdpr_consent = Column(Boolean, default=False)
    consent_date = Column(DateTime(timezone=True))
    
    # Metadata
    is_active = Column(Boolean, default=True)
    
    # Relationships
    interactions = relationship("Interaction", back_populates="contact", cascade="all, delete-orphan")
    documents = relationship("Document", back_populates="contact", cascade="all, delete-orphan")

class Interaction(Base):
    __tablename__ = "interactions"
    
    id = Column(Integer, primary_key=True, index=True)
    contact_id = Column(Integer, ForeignKey("contacts.id"))
    type = Column(String(50))  # call, email, meeting, message
    channel = Column(String(50))  # viber, telegram, phone, email
    subject = Column(String(255))
    content = Column(Text)
    outcome = Column(String(255))
    
    # Ukrainian messengers integration
    messenger_id = Column(String(255))  # ID from Viber/Telegram
    is_incoming = Column(Boolean, default=True)
    
    # User who made the interaction
    user_id = Column(Integer, ForeignKey("users.id"))
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    scheduled_for = Column(DateTime(timezone=True))
    
    # Relationship
    contact = relationship("Contact", back_populates="interactions")

class Document(Base):
    __tablename__ = "documents"
    
    id = Column(Integer, primary_key=True, index=True)
    contact_id = Column(Integer, ForeignKey("contacts.id"))
    filename = Column(String(255))
    file_path = Column(String(500))
    file_type = Column(String(50))
    file_size = Column(Integer)
    description = Column(Text)
    
    # Nova Poshta integration
    is_ttn = Column(Boolean, default=False)
    ttn_number = Column(String(100))
    
    uploaded_by = Column(Integer, ForeignKey("users.id"))
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationship
    contact = relationship("Contact", back_populates="documents")