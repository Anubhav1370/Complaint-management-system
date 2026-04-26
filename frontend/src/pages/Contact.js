import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaPaperPlane } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../api';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/public/contact', form);
      toast.success('Message sent successfully.');
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 bg-light py-5">
      <Container>
        <Row className="mb-4">
          <Col>
            <h1 className="fw-bold display-6">Contact Us</h1>
            <p className="text-muted">Complaint Management System — citizen support and feedback.</p>
          </Col>
        </Row>
        <Row className="g-4">
          <Col lg={4}>
            <Card className="border-0 shadow-sm rounded-4 h-100">
              <Card.Body className="p-4">
                <div className="mb-4">
                  <FaMapMarkerAlt className="text-primary fs-4 mb-2" />
                  <h6 className="fw-bold">Address</h6>
                  <p className="text-muted mb-0 small">
                    Government CMS Central Office
                    <br />
                    District Administrative Complex
                    <br />
                    India
                  </p>
                </div>
                <div className="mb-4">
                  <FaPhone className="text-primary fs-4 mb-2" />
                  <h6 className="fw-bold">Phone</h6>
                  <p className="text-muted mb-0">1800-000-CMS (simulated)</p>
                </div>
                <div>
                  <FaEnvelope className="text-primary fs-4 mb-2" />
                  <h6 className="fw-bold">Email</h6>
                  <p className="text-muted mb-0 small">support@cms.gov.example</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={8}>
            <Card className="border-0 shadow-sm rounded-4">
              <Card.Body className="p-4 p-md-5">
                <h5 className="fw-bold mb-4">
                  <FaPaperPlane className="me-2 text-primary" />
                  Send a message
                </h5>
                <Form onSubmit={submit}>
                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Name</Form.Label>
                        <Form.Control
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className="rounded-3"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Email</Form.Label>
                        <Form.Control
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          className="rounded-3"
                        />
                      </Form.Group>
                    </Col>
                    <Col xs={12}>
                      <Form.Group>
                        <Form.Label>Message</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={5}
                          required
                          minLength={10}
                          value={form.message}
                          onChange={(e) => setForm({ ...form, message: e.target.value })}
                          className="rounded-3"
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Button type="submit" variant="primary" size="lg" className="mt-3 rounded-pill px-4" disabled={loading}>
                    {loading ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" /> Sending…
                      </>
                    ) : (
                      'Submit'
                    )}
                  </Button>
                </Form>
                <Alert variant="light" className="mt-4 mb-0 border small text-muted">
                  In production, this form would connect to a ticketing system. Here, submission is acknowledged and logged
                  (simulated).
                </Alert>
              </Card.Body>
            </Card>
          </Col>
        </Row>
        <div className="text-center mt-4">
          <Link to="/">← Home</Link>
        </div>
      </Container>
    </div>
  );
}
