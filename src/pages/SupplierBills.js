import React, { useEffect, useState } from 'react';
import { Container, Table, Alert, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import SupplierHeader from '../components/SupplierHeader';
import Footer from '../components/Footer';

const SupplierBills = () => {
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
        const res = await API.get('/bills/supplier');
        setBills(res.data);
      } catch (err) {
        setError('Failed to fetch bills');
      }
    };
    fetchBills();
  }, []);

  const getPaymentStatusBadge = (status) => {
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

  const getOrderStatusBadge = (status) => {
    switch (status) {
      case 'delivered':
        return <Badge bg="success">Delivered</Badge>;
      case 'shipped':
        return <Badge bg="info">Shipped</Badge>;
      case 'processing':
        return <Badge bg="warning">Processing</Badge>;
      case 'cancelled':
        return <Badge bg="danger">Cancelled</Badge>;
      case 'pending':
      default:
        return <Badge bg="secondary">Pending</Badge>;
    }
  };

  return (
    <>
      <SupplierHeader user={{ name: 'Supplier' }} onLogout={handleLogout} />
      <Container className="mt-4">
        <h1>My Bills</h1>
        {error && <Alert variant="danger">{error}</Alert>}
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Date</th>
              <th>Product Name</th>
              <th>Total Amount</th>
              <th>Payment Status</th>
              <th>Order Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bills.map(bill => (
              <tr key={bill._id}>
                <td>{bill.customer?.name || 'N/A'}</td>
                <td>{new Date(bill.createdAt).toLocaleDateString()}</td>
                <td>{bill.products[0]?.product?.name || 'N/A'}</td>
                <td>${bill.totalAmount.toFixed(2)}</td>
                <td>{getPaymentStatusBadge(bill.status)}</td>
                <td>
                  {bill.order ? getOrderStatusBadge(bill.order.status) : 'N/A'}
                </td>
                <td>
                  <button className="btn btn-primary btn-sm" onClick={() => navigate(`/supplier/bill/${bill._id}`)}>View</button>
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

export default SupplierBills;
