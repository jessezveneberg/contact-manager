// src/components/ContactFilters.js
import React from 'react';
import { CONTACT_STATUSES } from '../utils/constants';

export default function ContactFilters({ filters, onFilterChange }) {
  return (
    <div className="row mb-4">
      <div className="col-md-3">
        <input
          type="text"
          className="form-control"
          placeholder="Пошук..."
          value={filters.query || ''}
          onChange={(e) => onFilterChange({ ...filters, query: e.target.value })}
        />
      </div>
      <div className="col-md-3">
        <select
          className="form-select"
          value={filters.status || ''}
          onChange={(e) => onFilterChange({ ...filters, status: e.target.value || null })}
        >
          <option value="">Усі статуси</option>
          {CONTACT_STATUSES.map(s => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
      <div className="col-md-3">
        <input
          type="text"
          className="form-control"
          placeholder="Місто"
          value={filters.city || ''}
          onChange={(e) => onFilterChange({ ...filters, city: e.target.value })}
        />
      </div>
      <div className="col-md-3">
        <input
          type="text"
          className="form-control"
          placeholder="Область"
          value={filters.region || ''}
          onChange={(e) => onFilterChange({ ...filters, region: e.target.value })}
        />
      </div>
    </div>
  );
}