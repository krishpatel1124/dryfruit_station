import React, { useEffect, useState } from 'react';
import { Container, Alert, Card, ListGroup, Button } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import CustomerHeader from '../components/CustomerHeader';
import SupplierHeader from '../components/SupplierHeader';
import Header from '../components/Header';
import Footer from '../components/Footer';

const BillDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bill, setBill] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Determine user role from localStorage or context (assuming it's stored)
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role = user.role;

  useEffect(() => {
    const fetchBillDetails = async () => {
      try {
        const res = await API.get(`/bills/${id}`);
        console.log('Bill data:', res.data);  // Added for debugging
        setBill(res.data);
      } catch (err) {
        setError('Failed to fetch bill details');
      } finally {
        setLoading(false);
      }
    };
    fetchBillDetails();
  }, [id]);

  const renderHeader = () => {
    if (role === 'customer') return <CustomerHeader user={user} />;
    if (role === 'supplier') return <SupplierHeader user={user} />;
    if (role === 'admin') return <Header user={user} />;
    return null;
  };

  if (loading) return <div>Loading...</div>;

  return (
    <>
      {renderHeader()}
      <div className="text-center mb-4 mt-3">
        <img src="/logo.jpg" alt="Dry Fruits Station" width="60" height="60" style={{ borderRadius: '8px' }} />
        <h2>Dry Fruits Station</h2>
      </div>
      <Container className="mt-4" style={{ backgroundColor: '#649662ff', padding: '20px', borderRadius: '8px' }}>
        <Button variant="secondary" onClick={() => navigate(-1)} className="mb-3">Back</Button>
        <h1>Bill Details</h1>
        {error && <Alert variant="danger">{error}</Alert>}
        {bill && (
          <Card>
            <Card.Header>
              <h4>Bill ID: {bill._id}</h4>
            </Card.Header>
            <Card.Body>
              <p><strong>Customer:</strong> {bill.customer ? bill.customer.name : 'N/A'}</p>
              {/* Removed supplier and admin display as per user request */}
              {/* <p><strong>Supplier(s):</strong> {[...new Set(bill.products.map(item => item.product?.supplier?.name).filter(Boolean))].join(', ') || 'N/A'}</p> */}
              {/* <p><strong>Admin:</strong> {bill.admin ? bill.admin.name : 'N/A'}</p> */}
              <p><strong>Order ID:</strong> {bill.order ? bill.order._id : 'N/A'}</p>
              <p><strong>Order Status:</strong> {bill.order?.status || 'N/A'}</p>
              <p><strong>Date:</strong> {new Date(bill.createdAt).toLocaleDateString()}</p>
              <p><strong>Payment Status:</strong> {bill.status}</p>
              <p><strong>Total Amount:</strong> ${bill.totalAmount.toFixed(2)}</p>
              <h5>Products:</h5>
              <ListGroup variant="flush">
                {bill.products && bill.products.map((item, index) => (
                  <ListGroup.Item key={index}>
                    {item.product ? item.product.name : 'Unknown Product'}  - Quantity: {item.quantity} - Price: ${item.price.toFixed(2)}
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </Card.Body>
          </Card>
        )}
      </Container>
      <Footer />
    </>
  );
};

export default BillDetails;
