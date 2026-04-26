import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge, Accordion, Spinner } from 'react-bootstrap';
import {
  FaBolt,
  FaShieldAlt,
  FaChartLine,
  FaBuilding,
  FaQuestionCircle,
  FaEnvelope,
  FaSearch,
  FaPlus,
  FaGlobe
} from 'react-icons/fa';
import API from '../api';
import { FAQ_ITEMS } from '../data/faqData';

const Home = () => {
  const [stats, setStats] = useState({
    totalComplaints: 0,
    inProgressComplaints: 0,
    resolvedComplaints: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await API.get('/complaints/public/stats');
        setStats({
          totalComplaints: res.data?.data?.totalComplaints || 0,
          inProgressComplaints: res.data?.data?.inProgressComplaints || 0,
          resolvedComplaints: res.data?.data?.resolvedComplaints || 0
        });
      } catch {
        setStats({
          totalComplaints: 0,
          inProgressComplaints: 0,
          resolvedComplaints: 0
        });
      } finally {
        setLoading(false);
      }
    };

    loadStats();
    const intervalId = setInterval(loadStats, 20000);
    return () => clearInterval(intervalId);
  }, []);

  const faqPreview = FAQ_ITEMS.slice(0, 6);

  return (
    <div className="min-vh-100 bg-light">
      <div className="bg-primary text-white py-5" style={{ background: 'linear-gradient(135deg, #0d47a1 0%, #1565c0 50%, #1976d2 100%)' }}>
        <Container className="py-lg-4">
          <Row className="align-items-center">
            <Col lg={7} className="mb-4 mb-lg-0">
              <Badge bg="light" text="primary" className="mb-3 px-3 py-2 rounded-pill">
                Government digital services
              </Badge>
              <h1 className="display-4 fw-bold mb-3">Digital Complaint Management System</h1>
              <p className="lead opacity-90 mb-4">
                Register complaints, route them through departments with full workflow controls, and track every step with
                transparency.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Button as={Link} to="/submit" variant="light" size="lg" className="rounded-pill px-4 shadow">
                  <FaPlus className="me-2" />
                  Register complaint
                </Button>
                <Button as={Link} to="/track" variant="outline-light" size="lg" className="rounded-pill px-4">
                  <FaSearch className="me-2" />
                  Track complaint
                </Button>
                <Button as={Link} to="/login" variant="outline-light" size="lg" className="rounded-pill px-4">
                  User login
                </Button>
              </div>
            </Col>
            <Col lg={5}>
              <Card className="border-0 shadow-lg rounded-4 text-dark">
                <Card.Body className="p-4">
                  <h5 className="fw-bold mb-3">Quick track</h5>
                  <p className="text-muted small mb-3">Enter your CMS reference ID</p>
                  <form
                    className="d-flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const id = e.target.elements.cid.value?.trim();
                      if (id) window.location.href = `/track/${encodeURIComponent(id)}`;
                    }}
                  >
                    <input name="cid" className="form-control rounded-3" placeholder="e.g. CMS-000001" />
                    <Button type="submit" variant="primary" className="rounded-3 px-3">
                      <FaSearch />
                    </Button>
                  </form>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>

      <Container className="py-5">
        <h2 className="fw-bold text-center mb-4">Quick actions</h2>
        <Row className="g-4 mb-5">
          {[
            { to: '/submit', icon: FaPlus, title: 'Submit complaint', text: 'Public or registered user submission', color: 'primary' },
            { to: '/track', icon: FaSearch, title: 'Track complaint', text: 'Status and timeline by reference ID', color: 'success' },
            { to: '/public', icon: FaGlobe, title: 'Open tracker', text: 'Recent complaints — limited public view', color: 'info' },
            { to: '/faq', icon: FaQuestionCircle, title: 'FAQs', text: '50+ answers across categories', color: 'warning' },
            { to: '/contact', icon: FaEnvelope, title: 'Contact', text: 'Office address, phone, and web form', color: 'secondary' },
            { to: '/sitemap', icon: FaBuilding, title: 'Sitemap', text: 'Navigate user, admin, and info pages', color: 'dark' }
          ].map((item) => (
            <Col key={item.title} md={6} lg={4}>
              <Card as={Link} to={item.to} className="h-100 border-0 shadow-sm rounded-4 text-decoration-none text-dark card-hover">
                <Card.Body className="p-4">
                  <div className={`text-${item.color} fs-2 mb-2`}>
                    <item.icon />
                  </div>
                  <h5 className="fw-bold">{item.title}</h5>
                  <p className="text-muted small mb-0">{item.text}</p>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        <h2 className="fw-bold text-center mb-4">Why this platform</h2>
        <Row className="g-4 mb-5">
          {[
            { icon: FaShieldAlt, title: 'Transparent process', text: 'Every action is logged with comment, time, and role.' },
            { icon: FaBolt, title: 'Fast resolution', text: 'Priority levels and department routing reduce idle time.' },
            { icon: FaChartLine, title: 'Real-time tracking', text: 'Citizens and officials share a single source of truth.' },
            { icon: FaBuilding, title: 'Department workflow', text: 'Chief and assistant officers assign work to employees with audit trails.' }
          ].map((f) => (
            <Col md={6} lg={3} key={f.title}>
              <Card className="border-0 shadow-sm rounded-4 h-100">
                <Card.Body>
                  <f.icon className="text-primary fs-2 mb-2" />
                  <h6 className="fw-bold">{f.title}</h6>
                  <p className="text-muted small mb-0">{f.text}</p>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        <Row className="g-4 mb-5">
          <Col lg={7}>
            <Card className="border-0 shadow-sm rounded-4">
              <Card.Header className="bg-white border-0 py-3 d-flex justify-content-between align-items-center">
                <span className="fw-bold">Live complaint statistics</span>
                <Badge bg="light" text="dark" className="rounded-pill">
                  Auto refresh
                </Badge>
              </Card.Header>
              <Card.Body className="p-4">
                {loading ? (
                  <div className="text-center py-4">
                    <Spinner animation="border" size="sm" />
                  </div>
                ) : (
                  <Row className="g-3">
                    {[
                      { title: 'Total Complaints Registered', value: stats.totalComplaints, textClass: 'text-primary' },
                      { title: 'In Progress Complaints', value: stats.inProgressComplaints, textClass: 'text-warning' },
                      { title: 'Resolved Complaints', value: stats.resolvedComplaints, textClass: 'text-success' }
                    ].map((item) => (
                      <Col md={4} key={item.title}>
                        <Card className="border-0 bg-light rounded-4 h-100">
                          <Card.Body className="text-center">
                            <h3 className={`fw-bold mb-1 ${item.textClass}`}>{item.value}</h3>
                            <p className="small text-muted mb-0">{item.title}</p>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
              </Card.Body>
            </Card>
          </Col>
          <Col lg={5}>
            <Card className="border-0 shadow-sm rounded-4 h-100">
              <Card.Header className="bg-white border-0 fw-bold">FAQ preview</Card.Header>
              <Card.Body>
                <Accordion>
                  {faqPreview.map((item) => (
                    <Accordion.Item eventKey={String(item.id)} key={item.id}>
                      <Accordion.Header className="small">{item.q}</Accordion.Header>
                      <Accordion.Body className="small text-muted">{item.a}</Accordion.Body>
                    </Accordion.Item>
                  ))}
                </Accordion>
                <div className="text-center mt-3">
                  <Button as={Link} to="/faq" variant="primary" className="rounded-pill">
                    View all FAQs
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Card className="border-0 shadow-sm rounded-4 bg-dark text-white overflow-hidden">
          <Card.Body className="p-4 p-md-5 d-flex flex-column flex-md-row justify-content-between align-items-start gap-3">
            <div>
              <h4 className="fw-bold mb-2">Complaint Management System (CMS)</h4>
              <p className="mb-0 opacity-75 small">
                Enterprise workflow for government: Master Admin, Administrative Team, and Department Officials — with strict
                routing, referrals, and activity logs.
              </p>
            </div>
            <Button as={Link} to="/contact" variant="light" className="rounded-pill">
              Contact us
            </Button>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default Home;
