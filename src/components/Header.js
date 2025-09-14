import React, { useContext } from 'react';
import { Navbar, Nav, Container, NavDropdown, Image } from 'react-bootstrap';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Header = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const profileImage = user && user.profileImage ? user.profileImage : '/default-profile.png';

  return (
    <Navbar bg="dark" variant="dark" expand="lg" sticky="top">
      <Container>
        <Navbar.Brand as={NavLink} to="/admin" className="d-flex align-items-center">
          <img
            alt="Dry Fruit Logo"
            src="/logo.jpg"
            width="50"
            height="50"
            style={{ objectFit: 'contain', borderRadius: '8px', marginRight: '10px' }}
          />
          <span style={{ fontWeight: 'bold', fontSize: '1.5rem' }}>Dry Fruits Station - Admin Panel</span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/admin" end>Dashboard</Nav.Link>
            <Nav.Link as={NavLink} to="/admin/orders">Order</Nav.Link>
            <Nav.Link as={NavLink} to="/admin/customers">Customer</Nav.Link>
            <Nav.Link as={NavLink} to="/admin/products">Product</Nav.Link>
            <Nav.Link as={NavLink} to="/admin/categories">Categories</Nav.Link>
            <Nav.Link as={NavLink} to="/admin/bills">Bills</Nav.Link>
          </Nav>
          <Nav>
            <NavDropdown
              title={
                <Image
                  src={profileImage}
                  roundedCircle
                  width="30"
                  height="30"
                  alt="Profile"
                />
              }
              id="profile-dropdown"
              align="end"
            >
              <NavDropdown.Item as={NavLink} to="/profile">Profile</NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={handleLogout}>Logout</NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
