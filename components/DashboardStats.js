// src/components/DashboardStats.js
import React from 'react';
import { Card, Row, Col, ProgressBar, Table, Alert } from 'react-bootstrap';

export default function DashboardStats({ stats }) {
  // Безпечне отримання даних з перевіркою на undefined
  const safeGet = (obj, path, defaultValue = 0) => {
    if (!obj || typeof obj !== 'object') return defaultValue;
    
    const keys = path.split('.');
    let result = obj;
    
    for (const key of keys) {
      if (result === null || result === undefined) return defaultValue;
      result = result[key];
    }
    
    return result !== undefined ? result : defaultValue;
  };

  // Отримання даних з безпечними значеннями за замовчуванням
  const total = safeGet(stats, 'total') || safeGet(stats, 'totalContacts') || safeGet(stats, 'statistics.totalContacts') || 0;
  const active = safeGet(stats, 'active') || safeGet(stats, 'activeContacts') || safeGet(stats, 'statistics.activeContacts') || 0;
  const inactive = safeGet(stats, 'inactive') || safeGet(stats, 'inactiveContacts') || safeGet(stats, 'statistics.inactiveContacts') || 0;
  const newThisMonth = safeGet(stats, 'newThisMonth') || safeGet(stats, 'newContacts') || safeGet(stats, 'statistics.newContacts') || 0;
  
  // Для старих версій компонента, що шукають 'client'
  const clientTotal = safeGet(stats, 'client.total') || safeGet(stats, 'clients.total') || safeGet(stats, 'byCategory.client') || 0;
  const usersTotal = safeGet(stats, 'users.total') || total;

  // Категорії
  const byCategory = safeGet(stats, 'byCategory') || {
    client: safeGet(stats, 'client') || clientTotal,
    partner: safeGet(stats, 'partner') || safeGet(stats, 'byCategory.partner') || 0,
    supplier: safeGet(stats, 'supplier') || safeGet(stats, 'byCategory.supplier') || 0
  };

  // Статуси
  const byStatus = safeGet(stats, 'byStatus') || {
    active: active,
    inactive: inactive
  };

  // Остання активність
  const recentActivity = safeGet(stats, 'recentActivity') || safeGet(stats, 'activity') || [];

  // Якщо немає даних
  if (total === 0 && active === 0 && inactive === 0) {
    return (
      <Alert variant="info">
        <Alert.Heading>Немає даних для відображення</Alert.Heading>
        <p>Статистика ще не доступна або немає даних у системі.</p>
      </Alert>
    );
  }

  return (
    <div>
      {/* Основна статистика */}
      <Row className="mb-4">
        <Col md={3} sm={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <Card.Title className="display-6 text-primary">{total}</Card.Title>
              <Card.Text className="text-muted">Всього контактів</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <Card.Title className="display-6 text-success">{active}</Card.Title>
              <Card.Text className="text-muted">Активних</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <Card.Title className="display-6 text-warning">{newThisMonth}</Card.Title>
              <Card.Text className="text-muted">Нових цього місяця</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <Card.Title className="display-6 text-secondary">{inactive}</Card.Title>
              <Card.Text className="text-muted">Неактивних</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Розподіл за статусами */}
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Розподіл за статусами</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-1">
                  <span>Активні</span>
                  <span className="text-success">{byStatus.active} ({total > 0 ? Math.round((byStatus.active / total) * 100) : 0}%)</span>
                </div>
                <ProgressBar 
                  now={byStatus.active} 
                  max={total} 
                  variant="success"
                  style={{ height: '10px' }}
                />
              </div>
            </Col>
            
            <Col md={6}>
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-1">
                  <span>Неактивні</span>
                  <span className="text-secondary">{byStatus.inactive} ({total > 0 ? Math.round((byStatus.inactive / total) * 100) : 0}%)</span>
                </div>
                <ProgressBar 
                  now={byStatus.inactive} 
                  max={total} 
                  variant="secondary"
                  style={{ height: '10px' }}
                />
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Розподіл за категоріями */}
      {byCategory && Object.keys(byCategory).length > 0 && (
        <Card className="mb-4">
          <Card.Header>
            <h5 className="mb-0">Розподіл за категоріями</h5>
          </Card.Header>
          <Card.Body>
            <Row>
              {Object.entries(byCategory).map(([category, count]) => (
                <Col md={4} key={category} className="mb-3">
                  <Card>
                    <Card.Body className="text-center">
                      <Card.Title className="text-capitalize mb-1">{category}</Card.Title>
                      <Card.Text className="display-5 fw-bold">{count}</Card.Text>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card.Body>
        </Card>
      )}

      {/* Остання активність */}
      {recentActivity.length > 0 && (
        <Card>
          <Card.Header>
            <h5 className="mb-0">Остання активність</h5>
          </Card.Header>
          <Card.Body>
            <Table responsive hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Контакт</th>
                  <th>Дія</th>
                  <th>Дата</th>
                </tr>
              </thead>
              <tbody>
                {recentActivity.slice(0, 5).map((activity, index) => (
                  <tr key={activity.id || index}>
                    <td>{index + 1}</td>
                    <td>{activity.name || 'Невідомий контакт'}</td>
                    <td>
                      <span className={`badge bg-${activity.action === 'додано' ? 'success' : 'info'}`}>
                        {activity.action || 'оновлено'}
                      </span>
                    </td>
                    <td>{activity.date || 'Невідома дата'}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}
    </div>
  );
}