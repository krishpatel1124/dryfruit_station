import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Alert, Modal, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import Header from '../components/Header';
import Footer from '../components/Footer';

const AdminProducts = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState({ name: '', description: '', price: '', category: '', stock: '', image: null });

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await API.get('/products');
      setProducts(res.data);
    } catch (err) {
      setError('Failed to fetch products');
    }
  };

  const handleFormChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') {
      setProductForm({ ...productForm, [name]: files[0] });
    } else {
      setProductForm({ ...productForm, [name]: value });
    }
  };

  const openAddModal = () => {
    setEditingProductId(null);
    setProductForm({ name: '', description: '', price: '', category: '', stock: '', image: null });
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingProductId(product._id);
    setProductForm({ name: product.name, description: product.description, price: product.price, category: product.category, stock: product.stock, image: null });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProductId) {
        await API.put(`/products/${editingProductId}`, productForm);
      } else {
        const data = new FormData();
        data.append('name', productForm.name);
        data.append('description', productForm.description);
        data.append('price', productForm.price);
        data.append('category', productForm.category);
        data.append('stock', productForm.stock);
        if (productForm.image) {
          data.append('image', productForm.image);
        }
        await API.post('/products', data, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      setError('Failed to save product');
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      setError('Failed to delete product');
    }
  };

  return (
    <>
      <Header user={{ name: 'Admin' }} onLogout={handleLogout} />
      <Container>
        <h1>Products</h1>
        {error && <Alert variant="danger">{error}</Alert>}
        <Button variant="primary" onClick={openAddModal} className="mb-3">Add Product</Button>
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Price</th>
              <th>Category</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product._id}>
                <td>{product.name}</td>
                <td>{product.description}</td>
                <td>${product.price}</td>
                <td>{product.category}</td>
                <td>{product.stock}</td>
                <td>
                  <Button variant="warning" size="sm" onClick={() => openEditModal(product)}>Edit</Button>{' '}
                  <Button variant="danger" size="sm" onClick={() => handleDelete(product._id)}>Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

        <Modal show={showModal} onHide={() => setShowModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>{editingProductId ? 'Edit Product' : 'Add Product'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form onSubmit={handleSubmit}>
              <Form.Group>
                <Form.Label>Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={productForm.name}
                  onChange={handleFormChange}
                  required
                />
              </Form.Group>
              <Form.Group>
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  name="description"
                  value={productForm.description}
                  onChange={handleFormChange}
                  required
                />
              </Form.Group>
              <Form.Group>
                <Form.Label>Price</Form.Label>
                <Form.Control
                  type="number"
                  name="price"
                  value={productForm.price}
                  onChange={handleFormChange}
                  required
                  min="0"
                  step="0.01"
                />
              </Form.Group>
              <Form.Group>
                <Form.Label>Category</Form.Label>
                <Form.Control
                  type="text"
                  name="category"
                  value={productForm.category}
                  onChange={handleFormChange}
                  required
                />
              </Form.Group>
              <Form.Group>
                <Form.Label>Stock</Form.Label>
                <Form.Control
                  type="number"
                  name="stock"
                  value={productForm.stock}
                  onChange={handleFormChange}
                  required
                  min="0"
                />
              </Form.Group>
              <Form.Group>
                <Form.Label>Image</Form.Label>
                <Form.Control
                  type="file"
                  name="image"
                  onChange={handleFormChange}
                  accept="image/*"
                />
              </Form.Group>
              <Button type="submit" className="mt-3">
                {editingProductId ? 'Update' : 'Add'}
              </Button>
            </Form>
          </Modal.Body>
        </Modal>
      </Container>
      <Footer />
    </>
  );
};

export default AdminProducts;
