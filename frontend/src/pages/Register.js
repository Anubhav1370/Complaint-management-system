import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { FaUser } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    name: '',
    phone: '',
    address: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const validateForm = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\d{10}$/;

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }
    if (!formData.username.trim() || formData.username.trim().length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }
    if (!emailRegex.test(formData.email.trim())) {
      errors.email = 'Invalid email format';
    }
    if (formData.phone.trim() && !phoneRegex.test(formData.phone.trim())) {
      errors.phone = 'Phone must be 10 digits';
    }
    if (formData.address.trim() && formData.address.trim().length < 5) {
      errors.address = 'Address must be at least 5 characters';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError('Please correct highlighted fields');
      return;
    }
    setLoading(true);
    setError('');
    setFieldErrors({});

    try {
      const payload = {
        username: formData.username.trim(),
        email: formData.email.trim(),
        name: formData.name.trim(),
        phone: formData.phone.trim() || undefined,
        address: formData.address.trim() || undefined
      };

      const result = await register(payload);

      if (result.success) {
        toast.success('Registration successful.');
        if (result.generatedPassword) {
          toast.info(`Auto-generated password (save this): ${result.generatedPassword}`, { autoClose: 12000 });
        }
        navigate('/dashboard');
      } else {
        setError(result.message || 'Registration failed');
        toast.error(result.message);
      }
    } catch {
      setError('An unexpected error occurred');
      toast.error('Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 bg-light d-flex align-items-center py-5">
      <Container>
        <Row className="justify-content-center">
          <Col md={8} lg={6}>
            <Card className="shadow-sm border-0 rounded-4">
              <Card.Body className="p-5">
                <div className="text-center mb-4">
                  <h2 className="fw-bold text-primary mb-2">
                    <FaUser className="me-2" />
                    User Registration
                  </h2>
                  <p className="text-muted mb-0">
                    Create your account for the Complaint Management System. Password is auto-generated and shown once after
                    successful registration.
                  </p>
                </div>

                {error && (
                  <Alert variant="danger" className="rounded-3">
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label className="fw-semibold">Full name</Form.Label>
                        <Form.Control
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          minLength={2}
                          className="rounded-3"
                          isInvalid={!!fieldErrors.name}
                        />
                        <Form.Control.Feedback type="invalid">{fieldErrors.name}</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label className="fw-semibold">Username</Form.Label>
                        <Form.Control
                          name="username"
                          value={formData.username}
                          onChange={handleChange}
                          required
                          minLength={3}
                          className="rounded-3"
                          isInvalid={!!fieldErrors.username}
                        />
                        <Form.Control.Feedback type="invalid">{fieldErrors.username}</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label className="fw-semibold">Email</Form.Label>
                        <Form.Control
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="rounded-3"
                          isInvalid={!!fieldErrors.email}
                        />
                        <Form.Control.Feedback type="invalid">{fieldErrors.email}</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label className="fw-semibold">Phone</Form.Label>
                        <Form.Control
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="Optional"
                          className="rounded-3"
                          isInvalid={!!fieldErrors.phone}
                        />
                        <Form.Control.Feedback type="invalid">{fieldErrors.phone}</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col xs={12}>
                      <Form.Group className="mb-3">
                        <Form.Label className="fw-semibold">Address</Form.Label>
                        <Form.Control
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          placeholder="Optional"
                          className="rounded-3"
                          isInvalid={!!fieldErrors.address}
                        />
                        <Form.Control.Feedback type="invalid">{fieldErrors.address}</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Button type="submit" variant="primary" size="lg" className="w-100 rounded-pill py-3 fw-bold" disabled={loading}>
                    {loading ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Registering…
                      </>
                    ) : (
                      'Create account'
                    )}
                  </Button>
                </Form>

                <div className="text-center mt-4">
                  <p className="text-muted mb-2">Already registered?</p>
                  <Link to="/login" className="text-primary text-decoration-none fw-semibold">
                    User login
                  </Link>
                </div>
                <div className="text-center mt-2">
                  <Link to="/" className="text-muted text-decoration-none small">
                    ← Back to Home
                  </Link>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Register;
