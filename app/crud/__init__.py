from .user import (
    get_user,
    get_user_by_email,
    get_users,
    create_user,
    authenticate_user
)

from .contact import (
    create_contact,
    get_contact,
    get_contacts,
    search_contacts,
    update_contact,
    delete_contact,
    get_contact_statistics
)

__all__ = [
    # User functions
    "get_user",
    "get_user_by_email", 
    "get_users",
    "create_user",
    "authenticate_user",
    
    # Contact functions
    "create_contact",
    "get_contact", 
    "get_contacts",
    "search_contacts",
    "update_contact",
    "delete_contact",
    "get_contact_statistics"
]