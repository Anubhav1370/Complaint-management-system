import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar as BSNavbar, Nav, Container, Button, Dropdown, Badge } from 'react-bootstrap';
import { FaUser, FaSignOutAlt, FaHome, FaPlus, FaBell } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { ROLES } from '../constants/domain';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setExpanded(false);
  };

  const getRoleDisplayName = (role) => {
    const roleMap = {
      [ROLES.USER]: 'Citizen',
      [ROLES.MASTER_ADMIN]: 'Master Admin',
      [ROLES.ADMINISTRATIVE_TEAM]: 'Administrative Team',
      [ROLES.DEPARTMENT_OFFICIAL]: 'Department Official'
    };
    return roleMap[role] || role;
  };

  const getRoleColor = (role) => {
    const colorMap = {
      [ROLES.USER]: 'secondary',
      [ROLES.MASTER_ADMIN]: 'danger',
      [ROLES.ADMINISTRATIVE_TEAM]: 'warning',
      [ROLES.DEPARTMENT_OFFICIAL]: 'info'
    };
    return colorMap[role] || 'secondary';
  };

  if (!isAuthenticated) {
    return (
      <BSNavbar expand="lg" className="bg-white shadow-sm border-bottom">
        <Container>
          <BSNavbar.Brand as={Link} to="/" className="fw-bold text-primary">
            <FaHome className="me-2" />
            CMS
          </BSNavbar.Brand>
          <BSNavbar.Toggle aria-controls="nav" onClick={() => setExpanded(!expanded)} />
          <BSNavbar.Collapse id="nav">
            <Nav className="me-auto">
              <Nav.Link as={Link} to="/" onClick={() => setExpanded(false)}>
                Home
              </Nav.Link>
              <Nav.Link as={Link} to="/submit" onClick={() => setExpanded(false)}>
                Register complaint
              </Nav.Link>
              <Nav.Link as={Link} to="/track" onClick={() => setExpanded(false)}>
                Track complaint
              </Nav.Link>
              <Nav.Link as={Link} to="/public" onClick={() => setExpanded(false)}>
                Open tracker
              </Nav.Link>
              <Nav.Link as={Link} to="/faq" onClick={() => setExpanded(false)}>
                FAQs
              </Nav.Link>
              <Nav.Link as={Link} to="/contact" onClick={() => setExpanded(false)}>
                Contact
              </Nav.Link>
              <Nav.Link as={Link} to="/sitemap" onClick={() => setExpanded(false)}>
                Sitemap
              </Nav.Link>
            </Nav>
            <Nav>
              <Button as={Link} to="/login" variant="outline-primary" className="me-2 rounded-pill">
                User login
              </Button>
              <Button as={Link} to="/register" variant="primary" className="rounded-pill">
                Register
              </Button>
            </Nav>
          </BSNavbar.Collapse>
        </Container>
      </BSNavbar>
    );
  }

  return (
    <BSNavbar expand="lg" className="bg-white shadow-sm border-bottom">
      <Container>
        <BSNavbar.Brand as={Link} to="/" className="fw-bold text-primary">
          <FaHome className="me-2" />
          CMS
        </BSNavbar.Brand>

        <BSNavbar.Toggle aria-controls="nav-auth" onClick={() => setExpanded(!expanded)} />

        <BSNavbar.Collapse id="nav-auth">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/dashboard">
              Dashboard
            </Nav.Link>
            {user?.role === ROLES.USER && (
              <Nav.Link as={Link} to="/submit">
                <FaPlus className="me-1" />
                Register complaint
              </Nav.Link>
            )}
            <Nav.Link as={Link} to="/faq">
              FAQs
            </Nav.Link>
            <Nav.Link as={Link} to="/contact">
              Contact
            </Nav.Link>
          </Nav>

          <Nav className="align-items-lg-center gap-2">
            <span className="text-muted small d-none d-lg-inline">
              <FaBell className="me-1" />
              Notifications (UI)
            </span>
            <Dropdown align="end">
              <Dropdown.Toggle variant="outline-primary" className="d-flex align-items-center rounded-pill">
                <FaUser className="me-2" />
                {user?.name}
                <Badge bg={getRoleColor(user?.role)} className="ms-2">
                  {getRoleDisplayName(user?.role)}
                </Badge>
              </Dropdown.Toggle>

              <Dropdown.Menu>
                <Dropdown.Header>
                  <div className="text-center">
                    <div className="fw-bold">{user?.name}</div>
                    <small className="text-muted">{user?.email}</small>
                    {user?.department && <div className="small text-muted">{user.department}</div>}
                  </div>
                </Dropdown.Header>
                <Dropdown.Divider />
                <Dropdown.Item as={Link} to="/dashboard">
                  Dashboard
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout} className="text-danger">
                  <FaSignOutAlt className="me-2" />
                  Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
};

export default Navbar;
