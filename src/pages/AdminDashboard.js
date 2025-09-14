import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import Header from '../components/Header';
import Footer from '../components/Footer';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ users: 0, products: 0, orders: 0 });
  const [error, setError] = useState('');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [usersRes, productsRes, ordersRes] = await Promise.all([
        API.get('/users'),
        API.get('/products'),
        API.get('/orders')
      ]);
      setStats({
        users: usersRes.data.length,
        products: productsRes.data.length,
        orders: ordersRes.data.length
      });
    } catch (err) {
      setError('Failed to fetch statistics');
    }
  };

  return (
    <>
      <Header user={{ name: 'Admin' }} onLogout={handleLogout} />
      <Container>
        <h1>Admin Dashboard</h1>
        {error && <Alert variant="danger">{error}</Alert>}
        <Row>
          <Col md={4}>
            <Card className="text-center mb-4">
              <Card.Body>
                <Card.Title>Total Users</Card.Title>
                <Card.Text className="display-4">{stats.users}</Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="text-center mb-4">
              <Card.Body>
                <Card.Title>Total Products</Card.Title>
                <Card.Text className="display-4">{stats.products}</Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="text-center mb-4">
              <Card.Body>
                <Card.Title>Total Orders</Card.Title>
                <Card.Text className="display-4">{stats.orders}</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
      <Footer />
    </>
  );
};

export default AdminDashboard;
