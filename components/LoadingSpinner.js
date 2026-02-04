// src/components/LoadingSpinner.js
import React from 'react';

export default function LoadingSpinner() {
  return (
    <div className="d-flex justify-content-center align-items-center vh-100">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Завантаження...</span>
      </div>
    </div>
  );
}