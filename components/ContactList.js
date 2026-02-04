// src/components/ContactList.js
import React from 'react';
import { Table, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { CONTACT_STATUSES } from '../utils/constants';

const getStatusLabel = (status) => {
  const item = CONTACT_STATUSES.find(s => s.value === status);
  return item ? item.label : status;
};

export default function ContactList({ contacts, onDelete, loading }) {
  if (loading) return <div>Завантаження контактів...</div>;
  if (!contacts || contacts.length === 0) return <p>Контакти не знайдено.</p>;

  return (
    <Table striped bordered hover responsive>
      <thead>
        <tr>
          <th>ПІБ</th>
          <th>Email</th>
          <th>Телефон</th>
          <th>Компанія</th>
          <th>Статус</th>
          <th>Дії</th>
        </tr>
      </thead>
      <tbody>
        {contacts.map(contact => (
          <tr key={contact.id}>
            <td>{contact.full_name}</td>
            <td>{contact.email || '-'}</td>
            <td>{contact.phone || '-'}</td>
            <td>{contact.company || '-'}</td>
            <td>{getStatusLabel(contact.status)}</td>
            <td>
              <Link to={`/contacts/${contact.id}`} className="btn btn-sm btn-outline-primary me-1">
                Перегляд
              </Link>
              <Link to={`/contacts/${contact.id}/edit`} className="btn btn-sm btn-outline-warning me-1">
                Редагувати
              </Link>
              <Button
                variant="outline-danger"
                size="sm"
                onClick={() => onDelete(contact.id)}
              >
                Видалити
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}