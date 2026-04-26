import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge, Spinner, Form, InputGroup } from 'react-bootstrap';
import { FaFileAlt, FaClock, FaCheckCircle, FaExclamationTriangle, FaUsers, FaArrowLeft, FaSearch } from 'react-icons/fa';
import { toast } from 'react-toastify';
import API from '../api';

const TrackGrievance = () => {
  const { complaintId: paramId } = useParams();
  const [inputId, setInputId] = useState(paramId || '');
  const [complaint, setComplaint] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(!!paramId);

  const load = async (id) => {
    if (!id?.trim()) return;
    try {
      setLoading(true);
      const response = await API.get(`/complaints/public/track/${id.trim().toUpperCase()}`);
      setComplaint(response.data.data.complaint);
      setTimeline(response.data.data.timeline || []);
    } catch {
      setComplaint(null);
      setTimeline([]);
      toast.error('Complaint not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (paramId) {
      setInputId(paramId);
      load(paramId);
    }
  }, [paramId]);

  const getStatusBadge = (status) => {
    const statusConfig = {
      Submitted: { variant: 'secondary', icon: <FaFileAlt /> },
      Assigned: { variant: 'info', icon: <FaUsers /> },
      'In Progress': { variant: 'primary', icon: <FaExclamationTriangle /> },
      Referred: { variant: 'warning', icon: <FaClock /> },
      'On Hold': { variant: 'dark', icon: <FaClock /> },
      Resolved: { variant: 'success', icon: <FaCheckCircle /> },
      Closed: { variant: 'dark', icon: <FaCheckCircle /> }
    };
    const config = statusConfig[status] || { variant: 'secondary', icon: <FaFileAlt /> };
    return (
      <Badge bg={config.variant} className="d-flex align-items-center gap-1 fs-6 px-3 py-2">
        {config.icon}
        {status}
      </Badge>
    );
  };

  const steps = ['Submitted', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
  const progressPct = (status) => {
    const i = steps.indexOf(status);
    if (i < 0) return 15;
    return Math.min(100, ((i + 1) / steps.length) * 100);
  };

  return (
    <div className="min-vh-100 bg-light py-5">
      <Container>
        <Row className="mb-4">
          <Col>
            <Button as={Link} to="/" variant="outline-secondary" className="rounded-pill">
              <FaArrowLeft className="me-2" />
              Home
            </Button>
          </Col>
        </Row>

        <Row className="justify-content-center mb-4">
          <Col md={8}>
            <Card className="border-0 shadow-sm rounded-4">
              <Card.Body className="p-4">
                <h5 className="fw-bold mb-3">Track complaint</h5>
                <InputGroup>
                  <Form.Control
                    placeholder="Enter CMS reference (e.g. CMS-000001)"
                    value={inputId}
                    onChange={(e) => setInputId(e.target.value)}
                    className="rounded-start-3"
                  />
                  <Button variant="primary" className="rounded-end-3 px-4" onClick={() => load(inputId)}>
                    <FaSearch className="me-1" /> Track
                  </Button>
                </InputGroup>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {loading && (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
          </div>
        )}

        {!loading && complaint && (
          <Row className="justify-content-center">
            <Col md={10}>
              <Card className="border-0 shadow-sm rounded-4">
                <Card.Header className="bg-white border-0 py-4 d-flex justify-content-between align-items-start flex-wrap gap-2">
                  <div>
                    <h4 className="fw-bold text-primary mb-1">Complaint details</h4>
                    <code className="fs-5">{complaint.complaintId}</code>
                  </div>
                  {getStatusBadge(complaint.status)}
                </Card.Header>
                <Card.Body className="p-4">
                  <div className="mb-4">
                    <div className="d-flex justify-content-between mb-2 small text-muted">
                      <span>Progress</span>
                      <span>{Math.round(progressPct(complaint.status))}%</span>
                    </div>
                    <div className="progress rounded-pill" style={{ height: 8 }}>
                      <div className="progress-bar" style={{ width: `${progressPct(complaint.status)}%` }} />
                    </div>
                  </div>
                  <Row className="mb-3">
                    <Col md={6}>
                      <h6 className="text-muted small">Department</h6>
                      <p className="mb-0">{complaint.assignedDepartment?.name || '—'}</p>
                    </Col>
                    <Col md={6}>
                      <h6 className="text-muted small">Priority</h6>
                      <Badge bg="secondary">{complaint.priority}</Badge>
                    </Col>
                  </Row>
                  <h5 className="fw-bold">{complaint.title}</h5>
                  <p className="text-muted">{complaint.description}</p>

                  <h6 className="mt-4 fw-bold">Activity timeline</h6>
                  <div className="border rounded-3 p-3 bg-light">
                    {timeline.length === 0 ? (
                      <p className="text-muted small mb-0">No activity entries yet.</p>
                    ) : (
                      timeline.map((t) => (
                        <div key={t._id} className="mb-3 pb-3 border-bottom border-white">
                          <div className="fw-semibold small">{t.action}</div>
                          <div className="text-muted small">{t.message}</div>
                          <div className="small text-muted">
                            {t.actorName || t.actorRole || 'System'} · {new Date(t.at).toLocaleString()}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}
      </Container>
    </div>
  );
};

export default TrackGrievance;
