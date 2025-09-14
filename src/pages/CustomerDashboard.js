import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Form, InputGroup, Badge } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import API from '../services/api';
import CustomerHeader from '../components/CustomerHeader';
import Footer from '../components/Footer';
import Cart from '../components/Cart';

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [categories, setCategories] = useState([]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  useEffect(() => {
    fetchCategories();
    if (location.pathname === '/customer' || location.pathname === '/customer/products') {
      fetchProducts();
    } else if (location.pathname === '/customer/orders') {
      fetchOrders();
    }
  }, [location.pathname]);

  // Set selectedCategory from navigation state
  useEffect(() => {
    if (location.pathname === '/customer/products' && location.state?.selectedCategory) {
      setSelectedCategory(location.state.selectedCategory);
    }
  }, [location.pathname, location.state]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await API.get('/products');
      setProducts(res.data);
      setFilteredProducts(res.data);
    } catch (err) {
      setError('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort products
  useEffect(() => {
    let filtered = products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = !selectedCategory || product.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesPrice = (!priceRange.min || product.price >= parseFloat(priceRange.min)) &&
                          (!priceRange.max || product.price <= parseFloat(priceRange.max));

      return matchesSearch && matchesCategory && matchesPrice;
    });

    // Sort products
    filtered.sort((a, b) => {
      let aValue, bValue;
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'price':
          aValue = a.price;
          bValue = b.price;
          break;
        case 'category':
          aValue = a.category.toLowerCase();
          bValue = b.category.toLowerCase();
          break;
        default:
          return 0;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredProducts(filtered);
  }, [products, searchTerm, selectedCategory, priceRange, sortBy, sortOrder]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setPriceRange({ min: '', max: '' });
    setSortBy('name');
    setSortOrder('asc');
  };

  const fetchCategories = async () => {
    try {
      const res = await API.get('/categories');
      // The backend returns categories with populated createdBy field, but frontend expects array of category names
      // Map categories to just names for filtering and display on dashboard
      const categoryNames = res.data.map(cat => ({
        _id: cat._id,
        name: cat.name,
        description: cat.description,
        image: cat.image,
      }));
      setCategories(categoryNames);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await API.get('/orders/my-orders');
      setOrders(res.data);
    } catch (err) {
      setError('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.product._id === product._id);
    if (existingItem) {
      setCart(cart.map(item =>
        item.product._id === product._id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
    // Show a small message to the user that product was added to cart
    alert(`Added "${product.name}" to cart.`);
  };

  const updateQuantity = (index, quantity) => {
    if (quantity <= 0) return;
    setCart(cart.map((item, i) => i === index ? { ...item, quantity } : item));
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const placeOrder = async () => {
    if (cart.length === 0) {
      setError('Cart is empty');
      return;
    }
    try {
      const orderData = {
        products: cart.map(item => ({
          product: item.product._id,
          quantity: item.quantity
        }))
      };
      await API.post('/orders', orderData);
      alert('Order placed successfully');
      setCart([]);
      fetchOrders();
      navigate('/customer/orders');
    } catch (err) {
      setError('Failed to place order');
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to delete this order?')) {
      return;
    }
    try {
      await API.delete(`/orders/${orderId}`);
      alert('Order deleted successfully');
      fetchOrders();
    } catch (err) {
      setError('Failed to delete order');
    }
  };

  const renderContent = () => {
    if (location.pathname === '/customer' || location.pathname === '/customer/products') {
      // Products page: Show products normally
      return (
        <>
          <h1>Browse Products</h1>

          {/* Search and Filter Controls */}
          <div className="mb-4">
            <Row>
              <Col md={6}>
                <InputGroup>
                  <Form.Control
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col md={3}>
                <Form.Select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                  <option value="">All Categories</option>
                  {categories.map(category => (
                    <option key={category._id} value={category.name}>{category.name}</option>
                  ))}
                </Form.Select>
              </Col>
              <Col md={3}>
                <Button variant="outline-secondary" onClick={clearFilters}>
                  Clear Filters
                </Button>
              </Col>
            </Row>
          </div>

          {/* Products Section */}
          <div>
            {selectedCategory && (
              <Alert variant="info" className="d-flex justify-content-between align-items-center">
                <span>Showing products in category: <strong>{selectedCategory}</strong></span>
                <Button variant="outline-secondary" size="sm" onClick={() => setSelectedCategory('')}>
                  Clear Filter
                </Button>
              </Alert>
            )}

            {error && <Alert variant="danger">{error}</Alert>}
            {loading ? (
              <p>Loading...</p>
            ) : (
              <Row>
                {filteredProducts.map(product => (
                  <Col md={4} key={product._id} className="mb-3">
                    <Card style={{ height: '100%' }}>
                      <Card.Img variant="top" src={product.image ? `http://localhost:5000/${product.image}` : '/default-product.png'} style={{ height: '200px', objectFit: 'cover', borderRadius: '8px 8px 0 0' }} />
                      <Card.Body>
                        <Card.Title>{product.name}</Card.Title>
                        <Card.Text>{product.description}</Card.Text>
                        <Card.Text><strong>Category:</strong> {product.category}</Card.Text>
                        <Card.Text><strong>Price:</strong> ${product.price}</Card.Text>
                        <Card.Text><strong>Stock:</strong> {product.stock} available</Card.Text>
                        <Button
                          variant="primary"
                          onClick={() => addToCart(product)}
                          disabled={product.stock === 0}
                        >
                          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                        </Button>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            )}
          </div>
        </>
      );
    } else if (location.pathname === '/customer/cart') {
      return (
        <Cart
          cart={cart}
          onUpdateQuantity={updateQuantity}
          onRemoveFromCart={removeFromCart}
          onClearCart={() => setCart([])}
          onPlaceOrder={placeOrder}
        />
      );
    } else if (location.pathname === '/customer/orders') {
      return (
        <>
          <h1>My Orders</h1>
          <Button variant="primary" onClick={fetchOrders} className="mb-3" disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh Orders'}
          </Button>
          {error && <Alert variant="danger">{error}</Alert>}
          {loading ? (
            <p>Loading...</p>
          ) : (
            <Row>
              {orders
                .slice()
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map(order => (
                  <Col md={6} key={order._id} className="mb-3">
                    <Card>
                      <Card.Body>
                        <Card.Title>Order #{order._id.slice(-8)}</Card.Title>
                        <Card.Text>Total: ${order.totalAmount}</Card.Text>
                        <div className="mb-2">
                          <strong>Order Status: </strong>
                          <Badge
                            bg={
                              order.status === 'completed' || order.status === 'delivered' ? 'success' :
                              order.status === 'processing' ? 'warning' :
                              order.status === 'cancelled' ? 'danger' : 'secondary'
                            }
                          >
                            {order.status}
                          </Badge>
                        </div>
                        <div className="mb-2">
                          <strong>Payment Status: </strong>
                          <Badge
                            bg={
                              order.bill?.status === 'paid' ? 'success' :
                              order.bill?.status === 'cancelled' ? 'danger' : 'warning'
                            }
                          >
                            {order.bill ? order.bill.status : 'pending'}
                          </Badge>
                        </div>
                        <Card.Text>Ordered on: {new Date(order.createdAt).toLocaleDateString()}</Card.Text>
                        <div className="mt-3">
                          <strong>Products:</strong>
                          <ul className="list-unstyled">
                            {order.products.map((item, index) => (
                              <li key={index} className="mb-1">
                                • {item.product.name} - Qty: {item.quantity} - ${item.price}
                              </li>
                            ))}
                          </ul>
                        </div>
                        {order.status !== 'delivered' && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDeleteOrder(order._id)}
                            className="mt-2"
                          >
                            Delete Order
                          </Button>
                        )}
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
            </Row>
          )}
        </>
      );
    }
  };

  return (
    <>
      <CustomerHeader user={{ name: 'Customer' }} onLogout={handleLogout} />
      <Container className="customer-panel">
        {renderContent()}
      </Container>
      <Footer />
    </>
  );
};

export default CustomerDashboard;
