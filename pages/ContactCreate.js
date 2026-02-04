// src/pages/ContactCreate.js
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert } from 'react-bootstrap';
import api from '../services/api';
import ContactForm from '../components/ContactForm';

const initialContact = {
  full_name: '',
  email: '',
  phone: '',
  company: '',
  position: '',
  city: '',
  region: '',
  status: 'lead',
  deal_value: 0,
  notes: ''
};

export default function ContactCreate() {
  const navigate = useNavigate();

  const handleSubmit = async (values, { setSubmitting, setErrors }) => {
    try {
      await api.post('/contacts/', values);
      navigate('/contacts', { replace: true });
    } catch (err) {
      setSubmitting(false);
      if (err.response?.data?.detail) {
        alert(err.response.data.detail);
      } else {
        alert('Не вдалося створити контакт');
      }
    }
  };

  return (
    <div>
      <h2>Створити новий контакт</h2>
      <ContactForm
        initialValues={initialContact}
        onSubmit={handleSubmit}
        submitLabel="Створити контакт"
      />
    </div>
  );
}