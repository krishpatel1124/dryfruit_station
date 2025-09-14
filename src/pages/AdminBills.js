import React, { useEffect, useState } from 'react';
import { Container, Table, Alert, Form, Row, Col, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import Header from '../components/Header';
import Footer from '../components/Footer';

const AdminBills = () => {
  const navigate = useNavigate();
  const [bills, setBills] = useState([]);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const fetchBills = async () => {
    try {
      let url = '/bills/admin';
      if (statusFilter) {
        url += `?status=${statusFilter}`;
      }
      const res = await API.get(url);
      setBills(res.data);
    } catch (err) {
      setError('Failed to fetch bills');
    }
  };

  useEffect(() => {
    fetchBills();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleCancel = async (billId) => {
    try {
      await API.put(`/bills/cancel/${billId}`);
      fetchBills();
    } catch (err) {
      setError('Failed to cancel bill');
    }
  };

  const handleMarkPaid = async (billId) => {
    try {
      await API.put(`/bills/paid/${billId}`);
      fetchBills();
    } catch (err) {
      setError('Failed to mark bill as paid');
    }
  };

  return (
    <>
      <Header user={{ name: 'Admin' }} onLogout={handleLogout} />
      <Container className="mt-4">
        <h1>All Bills</h1>
        {error && <Alert variant="danger">{error}</Alert>}
        <Row className="mb-3">
          <Col md={3}>
            <Form.Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="cancelled">Cancelled</option>
            </Form.Select>
          </Col>
        </Row>
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Date</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bills.map(bill => (
              <tr key={bill._id}>
                <td>{bill.customer ? bill.customer.name : 'N/A'}</td>
                <td>{new Date(bill.createdAt).toLocaleDateString()}</td>
                <td>${bill.totalAmount.toFixed(2)}</td>
                <td>{bill.status}</td>
                <td>
                  <Button variant="primary" size="sm" onClick={() => navigate(`/admin/bill/${bill._id}`)} className="me-2">
                    View
                  </Button>
                  {bill.status === 'pending' && (
                    <>
                      <Button variant="success" size="sm" onClick={() => handleMarkPaid(bill._id)} className="me-2">
                        Mark Paid
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleCancel(bill._id)}>
                        Cancel
                      </Button>
                    </>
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

export default AdminBills;
