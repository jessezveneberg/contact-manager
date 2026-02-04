// src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Header from './components/Header';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Contacts from './pages/Contacts';
import ContactCreate from './pages/ContactCreate';
import ContactEdit from './pages/ContactEdit';
import ContactDetail from './pages/ContactDetail'; // ← ДОДАЙТЕ ЦЕ!

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="App">
          <Header />
          <div className="container-fluid px-4">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route element={<PrivateRoute />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/contacts" element={<Contacts />} />
                <Route path="/contacts/new" element={<ContactCreate />} />
                <Route path="/contacts/:id/edit" element={<ContactEdit />} />
                <Route path="/contacts/:id" element={<ContactDetail />} /> {/* ✅ ДОДАНО */}
              </Route>
            </Routes>
          </div>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;