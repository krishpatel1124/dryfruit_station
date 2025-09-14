import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';

const Footer = () => {
  return (
    <footer style={{ backgroundColor: '#343a40', color: '#fff', padding: '40px 0', marginTop: '40px' }}>
      <Container>
        <Row>
          <Col md={4}>
            <h5 style={{ borderBottom: '2px solid #ffc107', paddingBottom: '10px' }}>Dry Fruits Station</h5>
            <p>Quality dry fruits delivered fresh to your doorstep.</p>
          </Col>
          <Col md={4}>
            <h5 style={{ borderBottom: '2px solid #ffc107', paddingBottom: '10px' }}>Contact Us</h5>
            <p>Address: Valsad, Gujarat, India</p>
            <p>Email: support@dryfruitsstation.com</p>
            <p>Phone: +91 12345 67890</p>
          </Col>
          <Col md={4}>
            <h5 style={{ borderBottom: '2px solid #ffc107', paddingBottom: '10px' }}>Follow Us</h5>
            <p>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" style={{ color: '#fff', marginRight: '15px' }}>Facebook</a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" style={{ color: '#fff', marginRight: '15px' }}>Twitter</a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style={{ color: '#fff' }}>Instagram</a>
            </p>
          </Col>
        </Row>
        <Row className="mt-3">
          <Col className="text-center">
            <small>© {new Date().getFullYear()} Dry Fruits Station. All rights reserved.</small>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
