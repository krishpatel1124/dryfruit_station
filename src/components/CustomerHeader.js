import React, { useContext } from 'react';
import { Navbar, Nav, Container, NavDropdown, Image } from 'react-bootstrap';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const CustomerHeader = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const profileImage = user && user.profileImage ? user.profileImage : '/default-profile.png';

  return (
    <Navbar bg="success" variant="dark" expand="lg" sticky="top">
      <Container>
        <Navbar.Brand as={NavLink} to="/customer">
          <img
            alt="Customer Logo"
            src="/logo.jpg"
            width="50"
            height="50"
            style={{ objectFit: 'contain', borderRadius: '8px' }}
            className="d-inline-block align-top me-2"
          />
          Dry Fruits Station
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/customer">Browse Products</Nav.Link>
            <Nav.Link as={NavLink} to="/customer/cart">Cart</Nav.Link>
            <Nav.Link as={NavLink} to="/customer/orders">My Orders</Nav.Link>
            <Nav.Link as={NavLink} to="/customer/bills">My Bills</Nav.Link>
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

export default CustomerHeader;
