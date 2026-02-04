// src/pages/ContactEdit.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert } from 'react-bootstrap';
import api from '../services/api';
import ContactForm from '../components/ContactForm';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ContactEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContact = async () => {
      try {
        const response = await api.get(`/contacts/${id}`);
        setInitialValues(response.data);
      } catch (err) {
        alert('Не вдалося завантажити контакт');
        navigate('/contacts');
      } finally {
        setLoading(false);
      }
    };
    fetchContact();
  }, [id, navigate]);

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      await api.put(`/contacts/${id}`, values);
      navigate('/contacts');
    } catch (err) {
      setSubmitting(false);
      alert('Не вдалося оновити контакт');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!initialValues) return null;

  return (
    <div>
      <h2>Редагувати контакт</h2>
      <ContactForm
        initialValues={initialValues}
        onSubmit={handleSubmit}
        submitLabel="Оновити контакт"
      />
    </div>
  );
}