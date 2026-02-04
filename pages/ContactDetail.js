// src/pages/ContactDetail.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Alert, Button } from 'react-bootstrap';
import api from '../services/api';

export default function ContactDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchContact = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/contacts/${id}`);
        setContact(res.data);
      } catch (err) {
        console.error('Помилка завантаження контакту:', err);
        if (err.response?.status === 404) {
          setError('Контакт не знайдено');
        } else if (err.response?.status === 403) {
          setError('Доступ заборонено');
        } else {
          setError('Помилка сервера. Спробуйте пізніше.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchContact();
  }, [id]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Завантаження...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <Alert variant="danger">{error}</Alert>
        <Button onClick={() => navigate('/contacts')}>Повернутися до списку</Button>
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="container mt-5">
        <Alert variant="warning">Контакт не завантажено.</Alert>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <Card>
        <Card.Header className="bg-primary text-white">
          <h4>{contact.full_name}</h4>
        </Card.Header>
        <Card.Body>
          <p><strong>Email:</strong> {contact.email || '—'}</p>
          <p><strong>Телефон:</strong> {contact.phone || '—'}</p>
          <p><strong>Компанія:</strong> {contact.company || '—'}</p>
          <p><strong>Статус:</strong> {contact.status}</p>
          <p><strong>Місто:</strong> {contact.city || '—'}</p>
          <p><strong>Область:</strong> {contact.region || '—'}</p>
          <p><strong>Вартість угоди:</strong> {contact.deal_value} ₴</p>
          {contact.notes && (
            <p><strong>Примітки:</strong> {contact.notes}</p>
          )}
        </Card.Body>
        <Card.Footer className="text-end">
          <Button
            variant="outline-primary"
            onClick={() => navigate(`/contacts/${id}/edit`)}
          >
            Редагувати
          </Button>
          <Button
            variant="outline-secondary"
            className="ms-2"
            onClick={() => navigate('/contacts')}
          >
            Назад
          </Button>
        </Card.Footer>
      </Card>
    </div>
  );
}