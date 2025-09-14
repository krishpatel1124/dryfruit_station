import React, { useState } from 'react';
import { Card, Button, Row, Col, Form, Modal } from 'react-bootstrap';
import API from '../services/api';

const Cart = ({ cart, onUpdateQuantity, onRemoveFromCart, onClearCart }) => {
  const [showModal, setShowModal] = useState(false);
  const [orderResult, setOrderResult] = useState(null);
  const [error, setError] = useState('');

  const totalAmount = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);

  const handlePlaceOrder = async () => {
    try {
      const products = cart.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
      }));
      const res = await API.post('/orders', { products });
      setOrderResult(res.data);
      setShowModal(true);
      // Clear cart immediately after successful order placement
      if (res.data) {
        // Assuming parent component passed a prop to clear cart
        if (typeof onClearCart === 'function') {
          onClearCart();
        }
      }
    } catch (err) {
      setError('Failed to place order');
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setOrderResult(null);
  };

  return (
    <div>
      <h2>Your Cart</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {cart.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          {cart.map((item, index) => (
            <Card key={index} className="mb-3">
              <Card.Body>
                <Row>
                  <Col md={2}>
                    <img
                      src={item.product.image ? `http://localhost:5000${item.product.image.startsWith('/uploads') ? item.product.image : '/' + item.product.image}` : '/default-product.png'}
                      alt={item.product.name}
                      style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '8px' }}
                    />
                  </Col>
                  <Col md={6}>
                    <Card.Title>{item.product.name}</Card.Title>
                    <Card.Text>{item.product.description}</Card.Text>
                    <Card.Text>Price: ${item.product.price}</Card.Text>
                  </Col>
                  <Col md={2}>
                    <Form.Control
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => onUpdateQuantity(index, parseInt(e.target.value))}
                    />
                  </Col>
                  <Col md={2}>
                    <Button variant="danger" onClick={() => onRemoveFromCart(index)}>
                      Remove
                    </Button>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          ))}
          <h4>Total: ${totalAmount.toFixed(2)}</h4>
          <Button variant="success" onClick={handlePlaceOrder}>
            Place Order
          </Button>
        </>
      )}

      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>Order Placed</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {orderResult ? (
            <>
              <p>Your order has been placed successfully.</p>
              <p>Order ID: {orderResult.order._id}</p>
              <p>Bill ID: {orderResult.bill._id}</p>
              <p>Total Amount: ${orderResult.bill.totalAmount.toFixed(2)}</p>
              <p>Status: {orderResult.bill.status}</p>
            </>
          ) : (
            <p>Loading...</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Cart;
