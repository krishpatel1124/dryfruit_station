import React, { useState, useEffect } from 'react';
import { Container, Table, Alert, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import Header from '../components/Header';
import Footer from '../components/Footer';

const AdminOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await API.get('/orders');
      setOrders(res.data);
    } catch (err) {
      setError('Failed to fetch orders');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await API.put(`/orders/${orderId}`, { status });
      fetchOrders();
    } catch (err) {
      setError('Failed to update order status');
    }
  };

  return (
    <>
      <Header user={{ name: 'Admin' }} onLogout={handleLogout} />
      <Container>
        <h1>Orders</h1>
        {error && <Alert variant="danger">{error}</Alert>}
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Product</th>
              <th>Quantity</th>
              <th>Order Status</th>
              <th>Payment Status</th>
              <th>Customer</th>
              <th>Order Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order._id}>
                <td>
                  {order.products && order.products.length > 0
                    ? order.products.length === 1
                      ? order.products[0].product?.name || 'N/A'
                      : `${order.products[0].product?.name || 'N/A'} ${order.products.length > 1 ? `(+${order.products.length - 1} more)` : ''}`
                    : 'N/A'
                  }
                </td>
                <td>
                  {order.products && order.products.length > 0
                    ? order.products.length === 1
                      ? order.products[0].quantity
                      : order.products.reduce((total, item) => total + item.quantity, 0)
                    : 'N/A'
                  }
                </td>
                <td>{order.status}</td>
                <td>{order.bill ? order.bill.status : 'pending'}</td>
                <td>{order.customer?.name || 'N/A'}</td>
                <td>{new Date(order.createdAt).toLocaleString()}</td>
                <td>
                  {order.status === 'delivered' ? (
                    <span className="text-success fw-bold">Completed</span>
                  ) : order.status !== 'cancelled' && order.status !== 'completed' ? (
                    <>
                      {order.status === 'pending' && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => updateOrderStatus(order._id, 'processing')}
                          className="me-2"
                        >
                          Start Processing
                        </Button>
                      )}
                      {order.status === 'processing' && (
                        <Button
                          variant="warning"
                          size="sm"
                          onClick={() => updateOrderStatus(order._id, 'shipped')}
                          className="me-2"
                        >
                          Mark Shipped
                        </Button>
                      )}
                      {order.status === 'shipped' && (
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => updateOrderStatus(order._id, 'delivered')}
                          className="me-2"
                        >
                          Mark Delivered
                        </Button>
                      )}
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => updateOrderStatus(order._id, 'cancelled')}
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <span className="text-muted">No actions available</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Container>
      <Footer />
    </>
  );
};

export default AdminOrders;
