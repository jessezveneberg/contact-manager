// src/components/ContactForm.js
import React from 'react';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { CONTACT_STATUSES } from '../utils/constants';

const contactValidationSchema = Yup.object({
  full_name: Yup.string().required('Обов’язкове поле'),
  email: Yup.string().email('Невірний email').nullable(),
  phone: Yup.string().nullable(),
  company: Yup.string().nullable(),
  position: Yup.string().nullable(),
  city: Yup.string().nullable(),
  region: Yup.string().nullable(),
  status: Yup.string().required('Оберіть статус'),
  deal_value: Yup.number().min(0, 'Не може бути негативним').nullable(),
  notes: Yup.string().nullable(),
});

export default function ContactForm({ initialValues, onSubmit, submitLabel = "Зберегти" }) {
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={contactValidationSchema}
      onSubmit={onSubmit}
    >
      {({ values, errors, touched, handleChange, handleBlur, isSubmitting }) => (
        <Form>
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">ПІБ *</label>
              <input
                type="text"
                className={`form-control ${errors.full_name && touched.full_name ? 'is-invalid' : ''}`}
                name="full_name"
                value={values.full_name}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting}
              />
              {errors.full_name && touched.full_name && <div className="invalid-feedback">{errors.full_name}</div>}
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                name="email"
                value={values.email || ''}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting}
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">Телефон</label>
              <input
                type="text"
                className="form-control"
                name="phone"
                value={values.phone || ''}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting}
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">Компанія</label>
              <input
                type="text"
                className="form-control"
                name="company"
                value={values.company || ''}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting}
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">Посада</label>
              <input
                type="text"
                className="form-control"
                name="position"
                value={values.position || ''}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting}
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">Статус *</label>
              <select
                className={`form-select ${errors.status && touched.status ? 'is-invalid' : ''}`}
                name="status"
                value={values.status}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting}
              >
                <option value="">Оберіть...</option>
                {CONTACT_STATUSES.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
              {errors.status && touched.status && <div className="invalid-feedback">{errors.status}</div>}
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">Місто</label>
              <input
                type="text"
                className="form-control"
                name="city"
                value={values.city || ''}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting}
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">Область</label>
              <input
                type="text"
                className="form-control"
                name="region"
                value={values.region || ''}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting}
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">Вартість угоди (₴)</label>
              <input
                type="number"
                className="form-control"
                name="deal_value"
                value={values.deal_value || ''}
                onChange={handleChange}
                onBlur={handleBlur}
                min="0"
                step="0.01"
                disabled={isSubmitting}
              />
            </div>

            <div className="col-12 mb-3">
              <label className="form-label">Примітки</label>
              <textarea
                className="form-control"
                name="notes"
                value={values.notes || ''}
                onChange={handleChange}
                onBlur={handleBlur}
                rows="3"
                disabled={isSubmitting}
              />
            </div>

            <div className="col-12">
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Збереження...' : submitLabel}
              </button>
            </div>
          </div>
        </Form>
      )}
    </Formik>
  );
}