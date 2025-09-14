import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Container, Form, Button, Alert, Card, Row, Col } from 'react-bootstrap';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const { email, password } = formData;

  const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async e => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', formData);
      localStorage.setItem('token', res.data.token);
      // Redirect based on role
      const decoded = JSON.parse(atob(res.data.token.split('.')[1]));
      if (decoded.user.role === 'customer') navigate('/customer');
      else if (decoded.user.role === 'supplier') navigate('/supplier');
      else if (decoded.user.role === 'admin') navigate('/admin');
    } catch (err) {
      setError(err.response.data.msg);
    }
  };

  return (
    <div style={{ background: 'linear-gradient(135deg, #ffeaa7 0%, #fab1a0 50%, #fd79a8 100%)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Container>
        <Row className="justify-content-center">
          <Col md={6}>
            <Card className="shadow-lg border-0" style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
              <Card.Body className="p-5">
                <div className="text-center mb-4">
                  <h2 style={{ color: '#d63031', fontWeight: 'bold', textShadow: '1px 1px 2px rgba(0,0,0,0.1)' }}>Welcome Back to Dry Fruits Station</h2>
                  <p style={{ color: '#636e72' }}>Login to access your account and manage your dry fruit business</p>
                </div>
                {error && <Alert variant="danger" className="text-center" style={{ backgroundColor: '#ffeaa7', borderColor: '#d63031', color: '#d63031' }}>{error}</Alert>}
                <Form onSubmit={onSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label style={{ color: '#2d3436', fontWeight: '600' }}>Email Address</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={email}
                      onChange={onChange}
                      required
                      placeholder="Enter your email"
                      style={{ borderRadius: '10px', padding: '10px', border: '2px solid #fdcb6e', backgroundColor: '#fff' }}
                    />
                  </Form.Group>
                  <Form.Group className="mb-4">
                    <Form.Label style={{ color: '#2d3436', fontWeight: '600' }}>Password</Form.Label>
                    <Form.Control
                      type="password"
                      name="password"
                      value={password}
                      onChange={onChange}
                      required
                      placeholder="Enter your password"
                      style={{ borderRadius: '10px', padding: '10px', border: '2px solid #fdcb6e', backgroundColor: '#fff' }}
                    />
                  </Form.Group>
                  <Button
                    type="submit"
                    className="w-100 py-3"
                    style={{ background: 'linear-gradient(45deg, #e17055, #fdcb6e)', border: 'none', borderRadius: '10px', fontWeight: 'bold', color: '#2d3436', boxShadow: '0 4px 8px rgba(0,0,0,0.2)' }}
                  >
                    Login
                  </Button>
                </Form>
                <div className="text-center mt-4">
                  <p style={{ color: '#636e72' }}>Don't have an account? <a href="/register" style={{ color: '#d63031', fontWeight: '600', textDecoration: 'none' }}>Register</a></p>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Login;
