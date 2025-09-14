import React, { useState, useEffect, useContext } from 'react';
import { Container, Card, Button, Alert, Row, Col, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'react-bootstrap-icons';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const res = await API.get('/auth/profile');
      setUser(res.data);
    } catch (err) {
      setError('Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result;
      try {
        const res = await API.put('/auth/profile/image', { profileImage: base64 });
        setUser(res.data.user);
        setSelectedFile(null);
        setError('');
      } catch (error) {
        setError('Failed to upload image');
      }
    };
    reader.readAsDataURL(selectedFile);
  };

  if (loading) {
    return <Container className="mt-5"><p>Loading...</p></Container>;
  }

  return (
    <Container className="mt-5">
      <Button variant="secondary" onClick={() => navigate(-1)} className="mb-3">
        <ArrowLeft className="me-2" />
        Back
      </Button>
      <Row className="justify-content-center">
        <Col md={6}>
          <Card>
            <Card.Header>
              <h3>My Profile</h3>
            </Card.Header>
            <Card.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              {user && (
                <>
                  <p><strong>Name:</strong> {user.name}</p>
                  <p><strong>Email:</strong> {user.email}</p>
                  <p><strong>Role:</strong> {user.role}</p>
                  <p><strong>Joined:</strong> {new Date(user.createdAt).toLocaleDateString()}</p>
                  {user.profileImage && (
                    <div className="mb-3">
                      <img
                        src={user.profileImage}
                        alt="Profile"
                        style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '50%' }}
                      />
                    </div>
                  )}
                  <Form.Group controlId="formFile" className="mb-3">
                    <Form.Label>Upload Profile Image</Form.Label>
                    <Form.Control type="file" onChange={handleFileChange} />
                  </Form.Group>
                  <Button variant="primary" onClick={handleUpload} disabled={!selectedFile}>
                    Upload Image
                  </Button>
                  <Button variant="danger" onClick={handleLogout} className="mt-3 ms-2">
                    Logout
                  </Button>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Profile;
