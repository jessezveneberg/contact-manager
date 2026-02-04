from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class ContactStatus(str, Enum):
    lead = "lead"
    contacted = "contacted"
    qualified = "qualified"
    proposal = "proposal"
    negotiation = "negotiation"
    closed_won = "closed_won"
    closed_lost = "closed_lost"


class ContactBase(BaseModel):
    full_name: str
    phone: str
    email: Optional[str] = None
    company: Optional[str] = None
    position: Optional[str] = None
    city: Optional[str] = None
    region: Optional[str] = None
    nova_poshta_office: Optional[str] = None
    status: ContactStatus = ContactStatus.lead
    pipeline_stage: Optional[str] = None
    deal_value: int = 0
    probability: int = 0
    tags: Optional[List[str]] = None
    notes: Optional[str] = None
    source: Optional[str] = None
    gdpr_consent: bool = False


class ContactCreate(ContactBase):
    pass


class ContactUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    company: Optional[str] = None
    position: Optional[str] = None
    status: Optional[ContactStatus] = None
    tags: Optional[List[str]] = None
    notes: Optional[str] = None
    deal_value: Optional[int] = None
    probability: Optional[int] = None
    last_contacted: Optional[datetime] = None


class ContactSearch(BaseModel):
    query: Optional[str] = None
    status: Optional[ContactStatus] = None
    city: Optional[str] = None
    region: Optional[str] = None
    tags: Optional[List[str]] = None
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None
    min_deal_value: Optional[int] = None
    max_deal_value: Optional[int] = None


class ContactInDB(ContactBase):
    id: int
    owner_id: Optional[int] = None
    created_by: Optional[int] = None
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    last_contacted: Optional[datetime] = None
    consent_date: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class ContactStatistics(BaseModel):
    total_contacts: int
    by_status: Dict[str, int]
    total_deal_value: float
    avg_deal_value: float