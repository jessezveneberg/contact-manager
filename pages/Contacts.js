// src/pages/Contacts.js
import React, { useState, useEffect } from 'react';
import { Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ContactList from '../components/ContactList';
import ContactFilters from '../components/ContactFilters';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({});

  const loadContacts = async () => {
    setLoading(true);
    try {
      const response = await api.post('/contacts/search', filters);
      setContacts(response.data);
    } catch (err) {
      setError('Не вдалося завантажити контакти');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContacts();
  }, [filters]);

  const handleDelete = async (id) => {
    if (window.confirm('Ви впевнені, що хочете видалити цей контакт?')) {
      try {
        await api.delete(`/contacts/${id}`);
        loadContacts();
      } catch (err) {
        alert('Не вдалося видалити контакт');
      }
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Контакти</h2>
        <Link to="/contacts/new" className="btn btn-success">+ Новий контакт</Link>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <ContactFilters filters={filters} onFilterChange={setFilters} />

      <ContactList contacts={contacts} onDelete={handleDelete} loading={loading} />
    </div>
  );
}