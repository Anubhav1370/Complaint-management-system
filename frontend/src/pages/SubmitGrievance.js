import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Spinner, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaFileAlt, FaPaperPlane, FaSearch } from 'react-icons/fa';
import { toast } from 'react-toastify';
import API from '../api';
import { COMPLAINT_CATEGORIES, DEPARTMENTS } from '../constants/domain';
import '../styles.css';

const SubmitGrievance = () => {
  const [formData, setFormData] = useState({
    category: '',
    department: '',
    title: '',
    description: '',
    location: '',
    contactEmail: '',
    priority: 'Medium',
    attachment: null
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [complaintId, setComplaintId] = useState('');
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleChange = (e) => {
    if (e.target.name === 'attachment') {
      setFormData({ ...formData, attachment: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.category || !formData.department || !formData.location) {
      toast.error('Please fill category, department, and location.');
      setLoading(false);
      return;
    }
    if (!formData.title || formData.title.length < 5) {
      toast.error('Title must be at least 5 characters');
      setLoading(false);
      return;
    }
    if (!formData.description || formData.description.length < 20) {
      toast.error('Description must be at least 20 characters');
      setLoading(false);
      return;
    }

    try {
      const submitData = new FormData();
      submitData.append('category', formData.category);
      submitData.append('department', formData.department);
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('location', formData.location);
      submitData.append('priority', formData.priority);
      if (formData.contactEmail?.trim()) submitData.append('contactEmail', formData.contactEmail.trim());
      if (formData.attachment) submitData.append('attachment', formData.attachment);

      const response = await API.post('/complaints/public/submit', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        setComplaintId(response.data.data.complaintId);
        setSubmitted(true);
        toast.success('Complaint submitted successfully.');
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-vh-100 bg-light d-flex align-items-center">
        <Container>
          <Row className="justify-content-center">
            <Col md={8} lg={6}>
              <Card className="border-0 shadow-sm rounded-4 text-center">
                <Card.Body className="p-5">
                  <Badge bg="success" className="mb-3 px-3 py-2">
                    Submitted
                  </Badge>
                  <h2 className="fw-bold text-success mb-3">Complaint Registered</h2>
                  <p className="text-muted mb-2">Your reference ID:</p>
                  <code className="fs-4 text-primary d-block mb-4">{complaintId}</code>
                  <p className="small text-muted mb-4">
                    Save this ID to track progress. Email/SMS confirmation is simulated in this deployment.
                  </p>
                  <div className="d-flex gap-2 justify-content-center flex-wrap">
                    <Button as={Link} to={`/track/${complaintId}`} variant="primary" className="rounded-pill">
                      <FaSearch className="me-2" /> Track this complaint
                    </Button>
                    <Button as={Link} to="/" variant="outline-primary" className="rounded-pill">
                      Home
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    );
  }

  return (
    <div className={`min-vh-100 bg-light py-5 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
      <Container>
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="border-0 shadow-sm rounded-4">
              <Card.Body className="p-4 p-md-5">
                <h2 className="fw-bold mb-2">
                  <FaFileAlt className="me-2 text-primary" />
                  Register Complaint
                </h2>
                <p className="text-muted mb-4">Public submission — no login required. All fields marked * are mandatory.</p>

                <Form onSubmit={handleSubmit}>
                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Category *</Form.Label>
                        <Form.Select name="category" value={formData.category} onChange={handleChange} required className="rounded-3">
                          <option value="">Select</option>
                          {COMPLAINT_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Department *</Form.Label>
                        <Form.Select name="department" value={formData.department} onChange={handleChange} required className="rounded-3">
                          <option value="">Select department</option>
                          {DEPARTMENTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col xs={12}>
                      <Form.Group>
                        <Form.Label>Title *</Form.Label>
                        <Form.Control
                          name="title"
                          value={formData.title}
                          onChange={handleChange}
                          required
                          minLength={5}
                          className="rounded-3"
                        />
                      </Form.Group>
                    </Col>
                    <Col xs={12}>
                      <Form.Group>
                        <Form.Label>Description *</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={5}
                          name="description"
                          value={formData.description}
                          onChange={handleChange}
                          required
                          minLength={20}
                          className="rounded-3"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Location *</Form.Label>
                        <Form.Control name="location" value={formData.location} onChange={handleChange} required className="rounded-3" />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Priority</Form.Label>
                        <Form.Select name="priority" value={formData.priority} onChange={handleChange} className="rounded-3">
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                          <option value="Critical">Critical</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Contact email (optional)</Form.Label>
                        <Form.Control
                          type="email"
                          name="contactEmail"
                          value={formData.contactEmail}
                          onChange={handleChange}
                          className="rounded-3"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>Attachment (optional)</Form.Label>
                        <Form.Control type="file" name="attachment" onChange={handleChange} className="rounded-3" />
                        <Form.Text>Images or PDF, max 5MB</Form.Text>
                      </Form.Group>
                    </Col>
                  </Row>
                  <Button type="submit" variant="primary" size="lg" className="mt-4 rounded-pill px-5" disabled={loading}>
                    {loading ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" /> Submitting…
                      </>
                    ) : (
                      <>
                        <FaPaperPlane className="me-2" /> Submit complaint
                      </>
                    )}
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default SubmitGrievance;
