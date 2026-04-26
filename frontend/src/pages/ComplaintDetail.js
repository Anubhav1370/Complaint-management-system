import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Button, Form, Modal, ListGroup } from 'react-bootstrap';
import { FaArrowLeft, FaClock, FaComments, FaPaperPlane } from 'react-icons/fa';
import API from '../api';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';
import { ROLES, COMPLAINT_STATUSES, isAdminLike } from '../constants/domain';

const ComplaintDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [showStatus, setShowStatus] = useState(false);
  const [statusForm, setStatusForm] = useState({ status: '', comment: '', resolution: '' });

  const load = async () => {
    try {
      const res = await API.get(`/complaints/${id}`);
      setData(res.data.data);
    } catch {
      toast.error('Failed to load complaint');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const complaint = data?.complaint;
  const timeline = data?.timeline || [];
  const apiComments = data?.comments || [];

  const submitComment = async () => {
    if (!comment.trim()) return;
    try {
      await API.post(`/complaints/${id}/comments`, { message: comment });
      setComment('');
      toast.success('Comment added');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const submitStatus = async () => {
    if (!statusForm.status || statusForm.comment.trim().length < 5) {
      toast.error('Select status and enter a comment (min 5 characters).');
      return;
    }
    try {
      await API.patch(`/complaints/${id}/status`, {
        status: statusForm.status,
        comment: statusForm.comment,
        resolution: statusForm.resolution || undefined
      });
      toast.success('Updated');
      setShowStatus(false);
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      Submitted: 'secondary',
      Assigned: 'info',
      'In Progress': 'primary',
      Referred: 'warning',
      'On Hold': 'dark',
      Resolved: 'success',
      Closed: 'dark'
    };
    return <Badge bg={map[status] || 'secondary'}>{status}</Badge>;
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <div className="spinner-border text-primary" />
      </Container>
    );
  }

  if (!complaint) {
    return (
      <Container className="py-5">
        <Card className="border-0 shadow-sm rounded-4 text-center p-5">
          <p className="mb-3">Complaint not found or access denied.</p>
          <Button as={Link} to="/dashboard" variant="primary">
            Dashboard
          </Button>
        </Card>
      </Container>
    );
  }

  const canComment =
    user &&
    (user.role === ROLES.USER ||
      isAdminLike(user.role) ||
      user.role === ROLES.DEPARTMENT_OFFICIAL);
  const canStatus =
    user &&
    (isAdminLike(user.role) || user.role === ROLES.DEPARTMENT_OFFICIAL) &&
    complaint.status !== 'Closed';

  return (
    <Container className="py-4">
      <Button variant="outline-secondary" className="mb-3 rounded-pill" onClick={() => navigate('/dashboard')}>
        <FaArrowLeft className="me-2" />
        Back
      </Button>

      <Row className="mb-3">
        <Col>
          <h2 className="fw-bold mb-1">Complaint {complaint.complaintId}</h2>
          <p className="text-muted mb-0">{complaint.title}</p>
        </Col>
        <Col xs="auto">{getStatusBadge(complaint.status)}</Col>
      </Row>

      <Row className="g-4">
        <Col lg={8}>
          <Card className="border-0 shadow-sm rounded-4 mb-3">
            <Card.Body>
              <h6 className="text-muted">Description</h6>
              <p>{complaint.description}</p>
              <Row>
                <Col md={6}>
                  <small className="text-muted">Location</small>
                  <p>{complaint.location}</p>
                </Col>
                <Col md={6}>
                  <small className="text-muted">Category</small>
                  <p>{complaint.category}</p>
                </Col>
                <Col md={6}>
                  <small className="text-muted">Priority</small>
                  <p>{complaint.priority}</p>
                </Col>
                <Col md={6}>
                  <small className="text-muted">Department</small>
                  <p>{complaint.assignedDepartment?.name || '—'}</p>
                </Col>
              </Row>
              {complaint.resolution && (
                <div className="mt-3 p-3 bg-light rounded-3">
                  <strong>Resolution</strong>
                  <p className="mb-0">{complaint.resolution}</p>
                </div>
              )}
            </Card.Body>
          </Card>

          <Card className="border-0 shadow-sm rounded-4">
            <Card.Header className="bg-white fw-bold">
              <FaClock className="me-2" />
              Activity log
            </Card.Header>
            <ListGroup variant="flush">
              {timeline.length === 0 ? (
                <ListGroup.Item className="text-muted">No entries.</ListGroup.Item>
              ) : (
                timeline.map((t) => (
                  <ListGroup.Item key={t._id}>
                    <div className="d-flex justify-content-between">
                      <strong>{t.action}</strong>
                      <small className="text-muted">{new Date(t.at).toLocaleString()}</small>
                    </div>
                    <div className="small text-muted">
                      {t.actorName || t.actorRole || 'System'}
                      {t.status ? ` · ${t.status}` : ''}
                    </div>
                    {t.message && <div className="small mt-1">{t.message}</div>}
                  </ListGroup.Item>
                ))
              )}
            </ListGroup>
          </Card>
        </Col>

        <Col lg={4}>
          <Card className="border-0 shadow-sm rounded-4 mb-3">
            <Card.Header className="bg-white fw-bold">
              <FaComments className="me-2" />
              Comments
            </Card.Header>
            <Card.Body style={{ maxHeight: 280, overflowY: 'auto' }}>
              {apiComments.length === 0 ? (
                <p className="text-muted small mb-0">No comments.</p>
              ) : (
                apiComments.map((c) => (
                  <div key={c._id} className="mb-2 pb-2 border-bottom small">
                    <div className="fw-semibold">{c.actorRole}</div>
                    <div>{c.message}</div>
                    <div className="text-muted">{new Date(c.at).toLocaleString()}</div>
                  </div>
                ))
              )}
            </Card.Body>
            {canComment && (
              <Card.Footer className="bg-white">
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add a comment…"
                  className="mb-2 rounded-3"
                />
                <Button size="sm" variant="primary" className="rounded-pill" onClick={submitComment}>
                  <FaPaperPlane className="me-1" /> Post
                </Button>
              </Card.Footer>
            )}
          </Card>

          {canStatus && (
            <Card className="border-0 shadow-sm rounded-4">
              <Card.Body>
                <Button variant="outline-primary" className="w-100 rounded-pill" onClick={() => setShowStatus(true)}>
                  Update status
                </Button>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>

      <Modal show={showStatus} onHide={() => setShowStatus(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Workflow status</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-2">
            <Form.Label>Next status</Form.Label>
            <Form.Select
              value={statusForm.status}
              onChange={(e) => setStatusForm((s) => ({ ...s, status: e.target.value }))}
            >
              <option value="">Select</option>
              {COMPLAINT_STATUSES.filter((x) => x !== complaint.status).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          {statusForm.status === 'Resolved' && (
            <Form.Group className="mb-2">
              <Form.Label>Resolution summary</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={statusForm.resolution}
                onChange={(e) => setStatusForm((s) => ({ ...s, resolution: e.target.value }))}
              />
            </Form.Group>
          )}
          <Form.Group>
            <Form.Label>Comment</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={statusForm.comment}
              onChange={(e) => setStatusForm((s) => ({ ...s, comment: e.target.value }))}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={submitStatus}>Save</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ComplaintDetail;
