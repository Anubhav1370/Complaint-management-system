import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge, Table, Spinner } from 'react-bootstrap';
import { FaGlobe, FaSearch, FaPlus } from 'react-icons/fa';
import API from '../api';

const PublicGrievance = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await API.get('/complaints/public/recent?limit=15');
        setRows(res.data.data.complaints || []);
      } catch {
        setRows([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="min-vh-100 bg-light py-5">
      <Container>
        <Row className="mb-4 align-items-center">
          <Col>
            <h1 className="fw-bold display-6">
              <FaGlobe className="me-2 text-primary" />
              Open complaint tracker
            </h1>
            <p className="text-muted mb-0">Recent complaints — limited public view (ID, status, department).</p>
          </Col>
          <Col xs="auto" className="d-flex gap-2 flex-wrap">
            <Button as={Link} to="/submit" variant="primary" className="rounded-pill">
              <FaPlus className="me-2" />
              Register complaint
            </Button>
            <Button as={Link} to="/track" variant="outline-primary" className="rounded-pill">
              <FaSearch className="me-2" />
              Track
            </Button>
          </Col>
        </Row>

        <Card className="border-0 shadow-sm rounded-4">
          <Card.Body className="p-0">
            {loading ? (
              <div className="text-center py-5">
                <Spinner animation="border" />
              </div>
            ) : rows.length === 0 ? (
              <div className="text-center text-muted py-5">No complaints to display.</div>
            ) : (
              <Table responsive hover className="mb-0 align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Complaint ID</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Department</th>
                    <th>Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => (
                    <tr key={c._id}>
                      <td>
                        <Link to={`/track/${c.complaintId}`} className="text-decoration-none fw-semibold">
                          {c.complaintId}
                        </Link>
                      </td>
                      <td>
                        <Badge bg="light" text="dark">
                          {c.status}
                        </Badge>
                      </td>
                      <td>{c.priority}</td>
                      <td>{c.assignedDepartment?.name || '—'}</td>
                      <td className="text-muted small">{new Date(c.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default PublicGrievance;
