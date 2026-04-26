import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaGlobe, FaUserShield, FaUser, FaInfoCircle } from 'react-icons/fa';

const linkCard = (title, icon, items) => (
  <Card className="border-0 shadow-sm rounded-4 h-100">
    <Card.Body className="p-4">
      <h5 className="fw-bold mb-3">
        {icon} {title}
      </h5>
      <ul className="list-unstyled mb-0">
        {items.map((it) => (
          <li key={it.to} className="mb-2">
            {it.external ? (
              <a href={it.to} className="text-decoration-none">
                {it.label}
              </a>
            ) : (
              <Link to={it.to} className="text-decoration-none">
                {it.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </Card.Body>
  </Card>
);

export default function Sitemap() {
  return (
    <div className="min-vh-100 bg-light py-5">
      <Container>
        <h1 className="fw-bold display-6 mb-2">Sitemap</h1>
        <p className="text-muted mb-4">Complaint Management System — quick navigation map.</p>
        <Row className="g-4">
          <Col md={6} lg={3}>
            {linkCard('Public Access', <FaGlobe className="text-primary me-2" />, [
              { to: '/', label: 'Home' },
              { to: '/submit', label: 'Register Complaint' },
              { to: '/track/demo', label: 'Track Complaint (enter ID on page)' },
              { to: '/faq', label: 'FAQ' },
              { to: '/contact', label: 'Contact Us' }
            ])}
          </Col>
          <Col md={6} lg={3}>
            {linkCard('User Access', <FaUser className="text-success me-2" />, [
              { to: '/login', label: 'User Login' },
              { to: '/register', label: 'Registration' },
              { to: '/dashboard', label: 'Dashboard' }
            ])}
          </Col>
          <Col md={6} lg={3}>
            {linkCard('Administration', <FaUserShield className="text-danger me-2" />, [
              { to: '/login', label: 'Official Login' },
              { to: '/dashboard', label: 'Admin / Department Dashboard' }
            ])}
          </Col>
          <Col md={6} lg={3}>
            {linkCard('Information', <FaInfoCircle className="text-info me-2" />, [
              { to: '/faq', label: 'Help & FAQ' },
              { to: '/contact', label: 'Support' },
              { to: '/sitemap', label: 'Sitemap' }
            ])}
          </Col>
        </Row>
      </Container>
    </div>
  );
}
