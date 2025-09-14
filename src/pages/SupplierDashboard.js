import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Alert, Table, Button, Modal, Form } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import API from '../services/api';
import SupplierHeader from '../components/SupplierHeader';
import Footer from '../components/Footer';

const SupplierDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [stats, setStats] = useState({ products: 0, orders: 0 });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [operationLoading, setOperationLoading] = useState({
    add: false,
    edit: false,
    delete: false,
    fetch: false
  });
  const [successMessage, setSuccessMessage] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    image: null
  });
  const [editProduct, setEditProduct] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    image: null
  });

  const handleLogout = () => {
    try {
      localStorage.removeItem('token');
      navigate('/login');
    } catch (err) {
      console.error('Error during logout:', err);
      // Force navigation even if localStorage fails
      navigate('/login');
    }
  };

  // Error handling utilities
  const handleApiError = (error, operation) => {
    console.error(`${operation} error:`, error);

    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;

      if (status === 401) {
        setError('Session expired. Please login again.');
        setTimeout(() => {
          handleLogout();
        }, 2000);
        return;
      }

      if (status === 403) {
        setError('You do not have permission to perform this action.');
        return;
      }

      if (status === 404) {
        setError(`${operation} failed: Resource not found.`);
        return;
      }

      if (status === 422) {
        setError(data.message || 'Validation error occurred.');
        return;
      }

      if (status >= 500) {
        setError('Server error. Please try again later.');
        return;
      }

      setError(data.message || `${operation} failed.`);
    } else if (error.request) {
      // Network error
      setError('Network error. Please check your connection and try again.');
    } else {
      // Other error
      setError('An unexpected error occurred. Please try again.');
    }
  };

  const clearMessages = () => {
    setError('');
    setSuccessMessage('');
  };

  const showSuccess = (message) => {
    setSuccessMessage(message);
    setError('');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  useEffect(() => {
    if (location.pathname === '/supplier') {
      fetchStats();
    } else if (location.pathname === '/supplier/products') {
      fetchProducts();
    } else if (location.pathname === '/supplier/orders') {
      fetchOrders();
    }
  }, [location.pathname]);

  const fetchStats = async () => {
    setLoading(true);
    clearMessages();
    try {
      const [productsRes, ordersRes] = await Promise.all([
        API.get('/products'),
        API.get('/orders')
      ]);

      // Validate response data
      if (!Array.isArray(productsRes.data) || !Array.isArray(ordersRes.data)) {
        throw new Error('Invalid response format from server');
      }

      setStats({
        products: productsRes.data.length || 0,
        orders: ordersRes.data.length || 0
      });
    } catch (err) {
      handleApiError(err, 'Fetching statistics');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    clearMessages();
    try {
      const res = await API.get('/products');

      // Validate response data
      if (!Array.isArray(res.data)) {
        throw new Error('Invalid products data format');
      }

      setProducts(res.data || []);
    } catch (err) {
      handleApiError(err, 'Fetching products');
      setProducts([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    clearMessages();
    try {
      const res = await API.get('/orders');

      // Validate response data
      if (!Array.isArray(res.data)) {
        throw new Error('Invalid orders data format');
      }

      setOrders(res.data || []);
    } catch (err) {
      handleApiError(err, 'Fetching orders');
      setOrders([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async () => {
    try {
      const formData = new FormData();
      formData.append('name', newProduct.name);
      formData.append('description', newProduct.description);
      formData.append('price', newProduct.price);
      formData.append('category', newProduct.category);
      formData.append('stock', newProduct.stock);
      if (newProduct.image) {
        formData.append('image', newProduct.image);
      }

      await API.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setShowAddModal(false);
      setNewProduct({ name: '', description: '', price: '', category: '', stock: '', image: null });
      fetchProducts();
    } catch (err) {
      setError('Failed to add product');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setEditProduct({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      image: null
    });
    setShowEditModal(true);
  };

  const handleUpdateProduct = async () => {
    try {
      const formData = new FormData();
      formData.append('name', editProduct.name);
      formData.append('description', editProduct.description);
      formData.append('price', editProduct.price);
      formData.append('category', editProduct.category);
      formData.append('stock', editProduct.stock);
      if (editProduct.image) {
        formData.append('image', editProduct.image);
      }

      await API.put(`/products/${editingProduct._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setShowEditModal(false);
      setEditingProduct(null);
      setEditProduct({ name: '', description: '', price: '', category: '', stock: '', image: null });
      fetchProducts();
    } catch (err) {
      setError('Failed to update product');
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await API.delete(`/products/${productId}`);
        fetchProducts();
      } catch (err) {
        setError('Failed to delete product');
      }
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    clearMessages();

    try {
      const response = await API.put(`/orders/${orderId}`, { status });

      // Validate response
      if (!response.data) {
        throw new Error('Invalid response from server');
      }

      showSuccess('Order status updated successfully!');
      await fetchOrders(); // Refresh the orders list

    } catch (err) {
      handleApiError(err, 'Updating order status');
    }
  };

  const renderContent = () => {
    if (location.pathname === '/supplier') {
      return (
        <>
          <h1>Supplier Dashboard</h1>
          {error && <Alert variant="danger">{error}</Alert>}
          {successMessage && <Alert variant="success">{successMessage}</Alert>}
          {loading ? (
            <p>Loading...</p>
          ) : (
            <Row>
              <Col md={6}>
                <Card className="text-center mb-4">
                  <Card.Body>
                    <Card.Title>My Products</Card.Title>
                    <Card.Text className="display-4">{stats.products}</Card.Text>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6}>
                <Card className="text-center mb-4">
                  <Card.Body>
                    <Card.Title>Total Orders</Card.Title>
                    <Card.Text className="display-4">{stats.orders}</Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}
        </>
      );
    } else if (location.pathname === '/supplier/products') {
      return (
        <>
          <h1>My Products</h1>
          {error && <Alert variant="danger">{error}</Alert>}
          {successMessage && <Alert variant="success">{successMessage}</Alert>}
          <Button variant="success" onClick={() => setShowAddModal(true)} className="mb-3" disabled={operationLoading.add}>
            {operationLoading.add ? 'Adding...' : 'Add Product'}
          </Button>
          {loading ? (
            <p>Loading...</p>
          ) : (
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      {product.image ? (
                        <img src={`http://localhost:5000/${product.image}`} alt={product.name} width="50" height="50" />
                      ) : (
                        'No Image'
                      )}
                    </td>
                    <td>{product.name}</td>
                    <td>{product.description}</td>
                    <td>${product.price}</td>
                    <td>{product.category}</td>
                    <td>{product.stock}</td>
                    <td>
                      <Button variant="primary" size="sm" className="me-2" onClick={() => handleEdit(product)} disabled={operationLoading.edit}>
                        {operationLoading.edit ? 'Updating...' : 'Edit'}
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleDelete(product._id)} disabled={operationLoading.delete}>
                        {operationLoading.delete ? 'Deleting...' : 'Delete'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </>
      );
    } else if (location.pathname === '/supplier/orders') {
      return (
        <>
          <h1>My Orders</h1>
          {error && <Alert variant="danger">{error}</Alert>}
          {successMessage && <Alert variant="success">{successMessage}</Alert>}
          {loading ? (
            <p>Loading...</p>
          ) : (
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Order Status</th>
                  <th>Payment Status</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td>{order._id}</td>
                    <td>{order.customer?.name || 'N/A'}</td>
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
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      {order.status === 'delivered' ? (
                        <span className="text-success fw-bold">Complete</span>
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
                        <span className="text-muted">{order.status}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </>
      );
    }
  };

  return (
    <>
      <SupplierHeader user={{ name: 'Supplier' }} onLogout={handleLogout} />
      <Container>
        {renderContent()}
      </Container>
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Product</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control type="text" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control as="textarea" rows={3} value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Price</Form.Label>
              <Form.Control type="number" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Control type="text" value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} />
            </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Stock</Form.Label>
            <Form.Control type="number" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Image</Form.Label>
            <Form.Control type="file" accept="image/*" onChange={(e) => setNewProduct({ ...newProduct, image: e.target.files[0] })} />
          </Form.Group>
        </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)} disabled={operationLoading.add}>Close</Button>
          <Button variant="primary" onClick={handleAddProduct} disabled={operationLoading.add}>
            {operationLoading.add ? 'Saving...' : 'Save Product'}
          </Button>
        </Modal.Footer>
      </Modal>
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Product</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control type="text" value={editProduct.name} onChange={(e) => setEditProduct({ ...editProduct, name: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control as="textarea" rows={3} value={editProduct.description} onChange={(e) => setEditProduct({ ...editProduct, description: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Price</Form.Label>
              <Form.Control type="number" value={editProduct.price} onChange={(e) => setEditProduct({ ...editProduct, price: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Control type="text" value={editProduct.category} onChange={(e) => setEditProduct({ ...editProduct, category: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Stock</Form.Label>
              <Form.Control type="number" value={editProduct.stock} onChange={(e) => setEditProduct({ ...editProduct, stock: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Image</Form.Label>
              <Form.Control type="file" accept="image/*" onChange={(e) => setEditProduct({ ...editProduct, image: e.target.files[0] })} />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)} disabled={operationLoading.edit}>Close</Button>
          <Button variant="primary" onClick={handleUpdateProduct} disabled={operationLoading.edit}>
            {operationLoading.edit ? 'Updating...' : 'Update Product'}
          </Button>
        </Modal.Footer>
      </Modal>
      <Footer />
    </>
  );
};

export default SupplierDashboard;
