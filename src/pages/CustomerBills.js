import React, { useEffect, useState } from 'react';
import { Container, Table, Alert, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import CustomerHeader from '../components/CustomerHeader';
import Footer from '../components/Footer';

const CustomerBills = () => {
  const navigate = useNavigate();
  const [bills, setBills] = useState([]);
  const [error, setError] = useState('');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  useEffect(() => {
    const fetchBills = async () => {
      try {
        const res = await API.get('/bills/customer');
        setBills(res.data);
      } catch (err) {
        setError('Failed to fetch bills');
      }
    };
    fetchBills();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'paid':
        return <Badge bg="success">Paid</Badge>;
      case 'cancelled':
        return <Badge bg="danger">Cancelled</Badge>;
      case 'pending':
      default:
        return <Badge bg="warning">Pending Payment</Badge>;
    }
  };

  // New function to get order status badge with updated status
  const getOrderStatusBadge = (order) => {
    if (!order) return 'N/A';
    switch (order.status) {
      case 'completed':
        return <Badge bg="success">Completed</Badge>;
      case 'processing':
        return <Badge bg="warning">Processing</Badge>;
      case 'cancelled':
        return <Badge bg="danger">Cancelled</Badge>;
      case 'shipped':
        return <Badge bg="info">Shipped</Badge>;
      case 'delivered':
        return <Badge bg="primary">Delivered</Badge>;
      default:
        return <Badge bg="secondary">{order.status}</Badge>;
    }
  };

  return (
    <>
      <CustomerHeader user={{ name: 'Customer' }} onLogout={handleLogout} />
      <Container className="mt-4">
        <h1>My Bills</h1>
        {error && <Alert variant="danger">{error}</Alert>}
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Bill ID</th>
              <th>Date</th>
              <th>Total Amount</th>
              <th>Payment Status</th>
              <th>View</th>
            </tr>
          </thead>
          <tbody>
            {bills.map(bill => (
              <tr key={bill._id}>
                <td>{bill._id.slice(-8)}</td>
                <td>{new Date(bill.createdAt).toLocaleDateString()}</td>
                <td>${bill.totalAmount.toFixed(2)}</td>
                <td>{getStatusBadge(bill.status)}</td>
                <td>
                  <button className="btn btn-primary btn-sm" onClick={() => navigate(`/customer/bill/${bill._id}`)}>
                    View
                  </button>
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

export default CustomerBills;
