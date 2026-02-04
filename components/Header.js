// src/components/Header.js
import React from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  if (!user) return null;

  return (
    <Navbar bg="light" expand="lg" className="mb-4 shadow-sm">
      <Container>
        <Navbar.Brand as={Link} to="/contacts">Contact Manager CRM</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/contacts">Контакти</Nav.Link>
            <Nav.Link as={Link} to="/">Дашборд</Nav.Link>
          </Nav>
          <Nav>
            <Navbar.Text className="me-3">
              Вітаємо, {user.full_name} ({user.role})
            </Navbar.Text>
            <Button variant="outline-danger" size="sm" onClick={handleLogout}>
              Вийти
            </Button>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}