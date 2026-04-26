import React, { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, Form, Modal, Row, Spinner } from 'react-bootstrap';
import {
  FaClock,
  FaExclamationTriangle,
  FaFileAlt,
  FaSearch,
  FaUsers,
  FaCheckCircle,
  FaBolt,
  FaRandom
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';
import API from '../api';
import '../styles.css';
import { ROLES, COMPLAINT_STATUSES, PRIORITY_LEVELS, isAdminLike, STAFF_LEVELS } from '../constants/domain';

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [employee, setEmployee] = useState(null);

  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterDept, setFilterDept] = useState('');

  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchComplaintId, setSearchComplaintId] = useState('');
  const [searchResult, setSearchResult] = useState(null);

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [assignData, setAssignData] = useState({
    assignedDepartmentId: '',
    assignedEmployeeId: '',
    comment: ''
  });

  const [showReferModal, setShowReferModal] = useState(false);
  const [referData, setReferData] = useState({ toDepartmentId: '', comment: '' });

  const [showInternalModal, setShowInternalModal] = useState(false);
  const [internalData, setInternalData] = useState({ assignedEmployeeId: '', comment: '' });

  const isUser = user?.role === ROLES.USER;
  const isDept = user?.role === ROLES.DEPARTMENT_OFFICIAL;
  const isAdmin = isAdminLike(user?.role);

  const canAssignCentral = isAdmin;
  const canRefer =
    isAdmin ||
    (isDept &&
      employee &&
      (employee.staffLevel === STAFF_LEVELS.CHIEF_OFFICER ||
        employee.staffLevel === STAFF_LEVELS.ASSISTANT_OFFICER));
  const canInternal =
    isDept &&
    employee &&
    (employee.staffLevel === STAFF_LEVELS.CHIEF_OFFICER || employee.staffLevel === STAFF_LEVELS.ASSISTANT_OFFICER);

  const getStatusBadge = (status) => {
    const statusConfig = {
      Submitted: { variant: 'secondary', icon: <FaFileAlt /> },
      Assigned: { variant: 'info', icon: <FaUsers /> },
      'In Progress': { variant: 'primary', icon: <FaExclamationTriangle /> },
      Referred: { variant: 'warning', icon: <FaRandom /> },
      'On Hold': { variant: 'dark', icon: <FaClock /> },
      Resolved: { variant: 'success', icon: <FaCheckCircle /> },
      Closed: { variant: 'dark', icon: <FaCheckCircle /> }
    };
    const cfg = statusConfig[status] || { variant: 'secondary', icon: <FaFileAlt /> };
    return (
      <Badge bg={cfg.variant} className="d-inline-flex align-items-center gap-1">
        {cfg.icon}
        {status}
      </Badge>
    );
  };

  const loadDashboard = async () => {
    try {
      setLoading(true);
      if (isUser) {
        const res = await API.get('/users/complaints');
        const list = res.data.data.complaints;
        setComplaints(list);
        setStats({
          totalComplaints: list.length,
          pendingComplaints: list.filter((c) =>
            ['Submitted', 'Assigned', 'In Progress', 'Referred', 'On Hold'].includes(c.status)
          ).length,
          resolvedComplaints: list.filter((c) => ['Resolved', 'Closed'].includes(c.status)).length,
          inProgress: list.filter((c) => c.status === 'In Progress').length,
          highPriority: list.filter((c) => ['High', 'Critical'].includes(c.priority)).length
        });
      } else if (isAdmin || isDept) {
        if (isDept) {
          try {
            const er = await API.get('/administrator/me/employee');
            setEmployee(er.data.data.employee);
          } catch {
            setEmployee(null);
          }
        }
        const qp = {};
        if (filterStatus) qp.status = filterStatus;
        if (filterPriority) qp.priority = filterPriority;
        if (filterDept && isAdmin) qp.department = filterDept;

        const [statsRes, complaintsRes] = await Promise.all([
          API.get('/administrator/stats', { params: qp }),
          API.get('/administrator/complaints', { params: qp })
        ]);
        setStats(statsRes.data.data);
        setComplaints(complaintsRes.data.data.complaints);
      } else {
        setStats(null);
        setComplaints([]);
      }
    } catch (e) {
      console.error(e);
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.role, filterStatus, filterPriority, filterDept]);

  const openAssign = async (complaint) => {
    try {
      setSelectedComplaint(complaint);
      setAssignData({ assignedDepartmentId: '', assignedEmployeeId: '', comment: '' });
      setEmployees([]);
      setShowAssignModal(true);
      const res = await API.get('/administrator/departments');
      setDepartments(res.data.data.departments);
    } catch (e) {
      console.error(e);
      toast.error('Failed to load departments');
    }
  };

  const onDepartmentChange = async (deptId) => {
    setAssignData((p) => ({ ...p, assignedDepartmentId: deptId, assignedEmployeeId: '' }));
    setEmployees([]);
    if (!deptId) return;
    try {
      const res = await API.get(`/administrator/departments/${deptId}/employees`);
      setEmployees(res.data.data.employees);
    } catch (e) {
      console.error(e);
      toast.error('Failed to load employees');
    }
  };

  const submitAssign = async () => {
    if (!selectedComplaint) return;
    if (
      !assignData.assignedDepartmentId ||
      !assignData.assignedEmployeeId ||
      assignData.comment.trim().length < 10
    ) {
      toast.error('Select department, officer, and add a comment (min 10 characters).');
      return;
    }
    try {
      await API.patch(`/complaints/${selectedComplaint._id}/assign`, assignData);
      toast.success('Assigned successfully');
      setShowAssignModal(false);
      await loadDashboard();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Assignment failed');
    }
  };

  const openRefer = (c) => {
    setSelectedComplaint(c);
    setReferData({ toDepartmentId: '', comment: '' });
    setShowReferModal(true);
    API.get('/administrator/departments').then((res) => setDepartments(res.data.data.departments));
  };

  const submitRefer = async () => {
    if (!selectedComplaint || referData.comment.trim().length < 10 || !referData.toDepartmentId) {
      toast.error('Select target department and enter a comment (min 10 characters).');
      return;
    }
    try {
      await API.patch(`/complaints/${selectedComplaint._id}/refer`, referData);
      toast.success('Complaint referred');
      setShowReferModal(false);
      await loadDashboard();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Referral failed');
    }
  };

  const openInternal = async (c) => {
    setSelectedComplaint(c);
    setInternalData({ assignedEmployeeId: '', comment: '' });
    setShowInternalModal(true);
    const deptId = c.assignedDepartment?._id;
    if (deptId) {
      const res = await API.get(`/administrator/departments/${deptId}/employees`);
      setEmployees(res.data.data.employees);
    } else setEmployees([]);
  };

  const submitInternal = async () => {
    if (!selectedComplaint || internalData.comment.trim().length < 10 || !internalData.assignedEmployeeId) {
      toast.error('Select employee and add a comment.');
      return;
    }
    try {
      await API.patch(`/complaints/${selectedComplaint._id}/internal-assign`, internalData);
      toast.success('Internal assignment updated');
      setShowInternalModal(false);
      await loadDashboard();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const deleteComplaint = async (complaintId) => {
    if (!window.confirm('Delete this complaint permanently?')) return;
    try {
      await API.delete(`/complaints/${complaintId}`);
      toast.success('Complaint deleted');
      await loadDashboard();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to delete complaint');
    }
  };

  const search = async () => {
    if (!searchComplaintId.trim()) return toast.error('Enter a complaint ID');
    try {
      const res = await API.get(`/complaints/public/track/${searchComplaintId.trim()}`);
      setSearchResult(res.data.data.complaint);
    } catch {
      setSearchResult(null);
      toast.error('Complaint not found');
    }
  };

  if (loading) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col className="text-center">
            <Spinner animation="border" />
            <div className="text-muted mt-3">Loading dashboard…</div>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <div className="min-vh-100 bg-light">
      <Container className="py-5">
        <Row className="mb-4">
          <Col>
            <Card className="border-0 shadow-sm rounded-4">
              <Card.Body className="p-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div>
                  <div className="fw-bold fs-4">Welcome, {user?.name}</div>
                  <div className="text-muted">
                    {user?.role?.replace(/_/g, ' ')}
                    {user?.department ? ` · ${user.department}` : ''}
                  </div>
                </div>
                <Button variant="outline-primary" className="rounded-pill" onClick={() => setShowSearchModal(true)}>
                  <FaSearch className="me-1" /> Search
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {(isAdmin || isDept) && (
          <Row className="mb-3 g-2">
            <Col md={4}>
              <Form.Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-3"
              >
                <option value="">All statuses</option>
                {COMPLAINT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col md={4}>
              <Form.Select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="rounded-3"
              >
                <option value="">All priorities</option>
                {PRIORITY_LEVELS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Form.Select>
            </Col>
            {isAdmin && (
              <Col md={4}>
                <Form.Control
                  placeholder="Filter by department Mongo ID (optional)"
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                  className="rounded-3"
                />
              </Col>
            )}
          </Row>
        )}

        {stats && (
          <Row className="mb-4 g-3">
            <Col md={2}>
              <Card className="border-0 shadow-sm rounded-4 text-center h-100">
                <Card.Body className="p-3">
                  <FaFileAlt className="text-primary mb-2" size={24} />
                  <div className="fw-bold fs-4">{stats.totalComplaints ?? 0}</div>
                  <div className="text-muted small">Total</div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={2}>
              <Card className="border-0 shadow-sm rounded-4 text-center h-100">
                <Card.Body className="p-3">
                  <FaClock className="text-warning mb-2" size={24} />
                  <div className="fw-bold fs-4 text-warning">{stats.pendingComplaints ?? 0}</div>
                  <div className="text-muted small">Pending</div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={2}>
              <Card className="border-0 shadow-sm rounded-4 text-center h-100">
                <Card.Body className="p-3">
                  <FaBolt className="text-primary mb-2" size={24} />
                  <div className="fw-bold fs-4">{stats.inProgress ?? 0}</div>
                  <div className="text-muted small">In progress</div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={2}>
              <Card className="border-0 shadow-sm rounded-4 text-center h-100">
                <Card.Body className="p-3">
                  <FaCheckCircle className="text-success mb-2" size={24} />
                  <div className="fw-bold fs-4 text-success">{stats.resolvedComplaints ?? 0}</div>
                  <div className="text-muted small">Resolved / closed</div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={2}>
              <Card className="border-0 shadow-sm rounded-4 text-center h-100">
                <Card.Body className="p-3">
                  <FaExclamationTriangle className="text-danger mb-2" size={24} />
                  <div className="fw-bold fs-4 text-danger">{stats.highPriority ?? 0}</div>
                  <div className="text-muted small">High / critical</div>
                </Card.Body>
              </Card>
            </Col>
            {(isAdmin || isUser) && stats.totalUsers != null && (
              <Col md={2}>
                <Card className="border-0 shadow-sm rounded-4 text-center h-100">
                  <Card.Body className="p-3">
                    <FaUsers className="text-info mb-2" size={24} />
                    <div className="fw-bold fs-4 text-info">{stats.totalUsers ?? '—'}</div>
                    <div className="text-muted small">Citizen users</div>
                  </Card.Body>
                </Card>
              </Col>
            )}
          </Row>
        )}

        <Row>
          <Col>
            <Card className="border-0 shadow-sm rounded-4">
              <Card.Header className="bg-white border-0 py-3 fw-bold">Complaints</Card.Header>
              <Card.Body className="p-0">
                {complaints.length === 0 ? (
                  <div className="text-center py-5 text-muted">No complaints found</div>
                ) : (
                  <div className="table-responsive" style={{ maxHeight: 640, overflowY: 'auto' }}>
                    <table className="table table-hover mb-0">
                      <thead className="table-light sticky-top">
                        <tr>
                          <th>ID</th>
                          <th>Title</th>
                          <th>Status</th>
                          <th>Assigned</th>
                          <th>Priority</th>
                          <th>Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {complaints.map((c) => (
                          <tr key={c._id}>
                            <td>
                              <Link to={`/complaint/${c._id}`} className="text-decoration-none">
                                <code className="text-primary">{c.complaintId}</code>
                              </Link>
                            </td>
                            <td>
                              <div className="fw-semibold">{c.title}</div>
                              <div className="text-muted small">{c.user?.name || 'Public'}</div>
                            </td>
                            <td>{getStatusBadge(c.status)}</td>
                            <td>
                              {c.assignedEmployee ? (
                                <div>
                                  <div className="fw-semibold small">{c.assignedEmployee.employeeName}</div>
                                  <div className="text-muted small">{c.assignedDepartment?.name}</div>
                                </div>
                              ) : (
                                <span className="text-muted small">—</span>
                              )}
                            </td>
                            <td>
                              <Badge bg="secondary">{c.priority || 'Medium'}</Badge>
                            </td>
                            <td className="text-muted small">{new Date(c.createdAt).toLocaleDateString()}</td>
                            <td>
                              <div className="d-flex flex-wrap gap-1">
                                {canAssignCentral && (
                                  <Button size="sm" variant="primary" onClick={() => openAssign(c)}>
                                    Assign
                                  </Button>
                                )}
                                {canRefer && ['Submitted', 'Assigned', 'In Progress', 'On Hold'].includes(c.status) && (
                                  <Button size="sm" variant="warning" onClick={() => openRefer(c)}>
                                    Refer
                                  </Button>
                                )}
                                {canInternal && c.assignedDepartment && (
                                  <Button size="sm" variant="outline-primary" onClick={() => openInternal(c)}>
                                    Internal
                                  </Button>
                                )}
                                {(isAdmin || isUser) && (
                                  <Button size="sm" variant="outline-danger" onClick={() => deleteComplaint(c._id)}>
                                    Delete
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      <Modal show={showSearchModal} onHide={() => setShowSearchModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <FaSearch className="me-2" />
            Search complaint
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Complaint ID</Form.Label>
            <Form.Control
              value={searchComplaintId}
              onChange={(e) => setSearchComplaintId(e.target.value)}
              placeholder="CMS-000001"
            />
          </Form.Group>
          <div className="d-flex gap-2">
            <Button variant="primary" onClick={search}>
              Search
            </Button>
            <Button variant="secondary" onClick={() => setShowSearchModal(false)}>
              Close
            </Button>
          </div>
          {searchResult && (
            <Card className="mt-4 border-0 bg-light">
              <Card.Body>
                <Row>
                  <Col md={6}>
                    <div>
                      <strong>ID:</strong> {searchResult.complaintId}
                    </div>
                    <div>
                      <strong>Title:</strong> {searchResult.title}
                    </div>
                    <div>
                      <strong>Status:</strong> {searchResult.status}
                    </div>
                  </Col>
                  <Col md={6}>
                    <div>
                      <strong>Department:</strong> {searchResult.assignedDepartment?.name || '—'}
                    </div>
                    <div>
                      <strong>Location:</strong> {searchResult.location}
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          )}
        </Modal.Body>
      </Modal>

      <Modal show={showAssignModal} onHide={() => setShowAssignModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Assign to department & officer</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Department</Form.Label>
            <Form.Select value={assignData.assignedDepartmentId} onChange={(e) => onDepartmentChange(e.target.value)}>
              <option value="">Select</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Officer / employee</Form.Label>
            <Form.Select
              value={assignData.assignedEmployeeId}
              onChange={(e) => setAssignData((p) => ({ ...p, assignedEmployeeId: e.target.value }))}
              disabled={!assignData.assignedDepartmentId}
            >
              <option value="">Select</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.employeeName} — {emp.roleTitle} ({emp.staffLevel})
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group>
            <Form.Label>Comment (required)</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={assignData.comment}
              onChange={(e) => setAssignData((p) => ({ ...p, comment: e.target.value }))}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="success" onClick={submitAssign}>
            Assign
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showReferModal} onHide={() => setShowReferModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Refer to another department</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Target department</Form.Label>
            <Form.Select
              value={referData.toDepartmentId}
              onChange={(e) => setReferData((p) => ({ ...p, toDepartmentId: e.target.value }))}
            >
              <option value="">Select</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group>
            <Form.Label>Comment</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={referData.comment}
              onChange={(e) => setReferData((p) => ({ ...p, comment: e.target.value }))}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="warning" onClick={submitRefer}>
            Refer
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showInternalModal} onHide={() => setShowInternalModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Internal assignment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Employee</Form.Label>
            <Form.Select
              value={internalData.assignedEmployeeId}
              onChange={(e) => setInternalData((p) => ({ ...p, assignedEmployeeId: e.target.value }))}
            >
              <option value="">Select</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.employeeName} — {emp.staffLevel}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group>
            <Form.Label>Comment</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={internalData.comment}
              onChange={(e) => setInternalData((p) => ({ ...p, comment: e.target.value }))}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={submitInternal}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
