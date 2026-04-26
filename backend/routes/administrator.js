const express = require('express');
const { body, validationResult } = require('express-validator');
const crypto = require('crypto');

const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const Employee = require('../models/Employee');
const ComplaintHistory = require('../models/ComplaintHistory');
const { verifyToken, getUser, requireRole, canAccessGrievance } = require('../middleware/auth');
const {
  ROLES,
  DEPARTMENTS,
  STAFF_LEVELS,
  COMPLAINT_STATUSES,
  PRIORITY_LEVELS
} = require('../constants/domain');
const router = express.Router();

const ADMIN_SCOPE = [ROLES.MASTER_ADMIN, ROLES.ADMINISTRATIVE_TEAM];
const DEPT_OR_ADMIN = [ROLES.MASTER_ADMIN, ROLES.ADMINISTRATIVE_TEAM, ROLES.DEPARTMENT_OFFICIAL];

router.use(verifyToken, getUser);

router.get('/me/employee', requireRole([ROLES.DEPARTMENT_OFFICIAL]), async (req, res) => {
  try {
    const emp = await Employee.findOne({ user: req.user._id, isActive: true })
      .populate('department', 'code name')
      .lean();
    if (!emp) return res.status(404).json({ success: false, message: 'Employee profile not linked' });
    return res.json({ success: true, data: { employee: emp } });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/stats', requireRole(DEPT_OR_ADMIN), async (req, res) => {
  try {
    let complaintQuery = {};

    if (req.user.role === ROLES.DEPARTMENT_OFFICIAL) {
      const dept = await Department.findOne({ name: req.user.department }).select('_id');
      complaintQuery = dept ? { assignedDepartment: dept._id } : { assignedDepartment: null };
    }

    const { department, status, priority } = req.query;
    if (department && req.user.role !== ROLES.DEPARTMENT_OFFICIAL) {
      const d = await Department.findById(department);
      if (d) complaintQuery.assignedDepartment = d._id;
    }
    if (status && COMPLAINT_STATUSES.includes(status)) {
      complaintQuery.status = status;
    }
    if (priority && PRIORITY_LEVELS.includes(priority)) {
      complaintQuery.priority = priority;
    }

    const totalComplaints = await Complaint.countDocuments(complaintQuery);
    const pendingStatuses = ['Submitted', 'Assigned', 'In Progress', 'Referred', 'On Hold'];
    const pendingComplaints = await Complaint.countDocuments({
      ...complaintQuery,
      status: { $in: pendingStatuses }
    });
    const inProgress = await Complaint.countDocuments({ ...complaintQuery, status: 'In Progress' });
    const resolvedComplaints = await Complaint.countDocuments({
      ...complaintQuery,
      status: { $in: ['Resolved', 'Closed'] }
    });
    const highPriority = await Complaint.countDocuments({
      ...complaintQuery,
      priority: { $in: ['High', 'Critical'] }
    });

    const totalUsers =
      req.user.role === ROLES.MASTER_ADMIN || req.user.role === ROLES.ADMINISTRATIVE_TEAM
        ? await User.countDocuments({ role: ROLES.USER })
        : 0;
    const totalDepartmentStaff =
      req.user.role === ROLES.MASTER_ADMIN
        ? await User.countDocuments({ role: ROLES.DEPARTMENT_OFFICIAL })
        : 0;

    return res.json({
      success: true,
      data: {
        totalComplaints,
        pendingComplaints,
        inProgress,
        resolvedComplaints,
        highPriority,
        totalUsers,
        totalDepartmentStaff
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch stats', error: error.message });
  }
});

router.get('/departments', requireRole(DEPT_OR_ADMIN), async (req, res) => {
  try {
    const departments = await Department.find({ isActive: true }).sort({ name: 1 }).lean();
    return res.json({ success: true, data: { departments } });
  } catch (error) {
    console.error('Get departments error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch departments', error: error.message });
  }
});

router.post(
  '/departments',
  requireRole([ROLES.MASTER_ADMIN]),
  [
    body('code').trim().isLength({ min: 2, max: 24 }).withMessage('Code required'),
    body('name').isIn(DEPARTMENTS).withMessage('Invalid department name')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
      const { code, name } = req.body;
      const exists = await Department.findOne({ $or: [{ code: code.toUpperCase() }, { name }] });
      if (exists) return res.status(400).json({ success: false, message: 'Department code or name already exists' });
      const dept = await Department.create({ code: code.toUpperCase(), name });
      return res.status(201).json({ success: true, data: { department: dept } });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
);

router.delete('/departments/:id', requireRole([ROLES.MASTER_ADMIN]), async (req, res) => {
  try {
    await Department.findByIdAndUpdate(req.params.id, { isActive: false });
    return res.json({ success: true, message: 'Department deactivated' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/departments/:departmentId/employees', requireRole(DEPT_OR_ADMIN), async (req, res) => {
  try {
    const dept = await Department.findById(req.params.departmentId);
    if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });

    if (req.user.role === ROLES.DEPARTMENT_OFFICIAL) {
      const mine = await Department.findOne({ name: req.user.department }).select('_id');
      if (!mine || mine._id.toString() !== dept._id.toString()) {
        return res.status(403).json({ success: false, message: 'You can only list employees in your department' });
      }
    }

    const employees = await Employee.find({ department: dept._id, isActive: true })
      .populate('user', 'name email')
      .sort({ staffLevel: 1, employeeName: 1 })
      .lean();

    return res.json({ success: true, data: { employees } });
  } catch (error) {
    console.error('Get employees error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch employees', error: error.message });
  }
});

router.get('/complaints', requireRole(DEPT_OR_ADMIN), async (req, res) => {
  try {
    let query = {};
    if (req.user.role === ROLES.DEPARTMENT_OFFICIAL) {
      const dept = await Department.findOne({ name: req.user.department }).select('_id');
      query = dept ? { assignedDepartment: dept._id } : { assignedDepartment: null };
    }

    const { status, priority, department, sort = 'newest' } = req.query;
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (department && req.user.role !== ROLES.DEPARTMENT_OFFICIAL) {
      query.assignedDepartment = department;
    }

    const sortOpt = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

    const complaints = await Complaint.find(query)
      .populate('user', 'name email phone')
      .populate('assignedDepartment', 'code name')
      .populate('assignedEmployee', 'employeeName roleTitle staffLevel email contact departmentEmployeeId')
      .sort(sortOpt);

    return res.json({ success: true, data: { complaints } });
  } catch (error) {
    console.error('Get complaints error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch complaints', error: error.message });
  }
});

router.get('/users', requireRole(ADMIN_SCOPE), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.json({ success: true, data: { users } });
  } catch (error) {
    console.error('Get users error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch users', error: error.message });
  }
});

router.post(
  '/employees',
  requireRole([ROLES.MASTER_ADMIN]),
  [
    body('username').trim().isLength({ min: 3, max: 30 }),
    body('email').isEmail().normalizeEmail(),
    body('name').trim().isLength({ min: 2, max: 100 }),
    body('departmentId').isMongoId(),
    body('staffLevel').isIn(Object.values(STAFF_LEVELS)),
    body('phone').optional().trim(),
    body('employeeId').optional().trim()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

      const { username, email, name, departmentId, staffLevel, phone, employeeId } = req.body;
      const dept = await Department.findById(departmentId);
      if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });

      const password = crypto.randomBytes(9).toString('base64url');
      const user = await User.create({
        username,
        email,
        password,
        name,
        role: ROLES.DEPARTMENT_OFFICIAL,
        department: dept.name,
        employeeId: employeeId || `${dept.code}-U-${Date.now().toString().slice(-4)}`,
        phone
      });

      const titles = {
        [STAFF_LEVELS.CHIEF_OFFICER]: 'Chief Officer',
        [STAFF_LEVELS.ASSISTANT_OFFICER]: 'Assistant Officer',
        [STAFF_LEVELS.EMPLOYEE]: 'Department Employee'
      };

      const employee = await Employee.create({
        user: user._id,
        department: dept._id,
        staffLevel,
        employeeName: name,
        roleTitle: titles[staffLevel],
        email,
        contact: phone || '0000000000',
        departmentEmployeeId: `${dept.code}-E-${staffLevel.slice(0, 1)}-${user._id.toString().slice(-4)}`
      });

      return res.status(201).json({
        success: true,
        message: 'Employee created',
        data: { user: user.toJSON(), employee, generatedPassword: password }
      });
    } catch (error) {
      console.error('Create employee error:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
);

router.patch('/employees/:id/deactivate', requireRole([ROLES.MASTER_ADMIN]), async (req, res) => {
  try {
    const emp = await Employee.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!emp) return res.status(404).json({ success: false, message: 'Not found' });
    await User.findByIdAndUpdate(emp.user, { isActive: false });
    return res.json({ success: true, message: 'Employee deactivated' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.patch(
  '/complaints/:id/status',
  requireRole(ADMIN_SCOPE),
  [
    body('status').isIn(COMPLAINT_STATUSES),
    body('comment').trim().isLength({ min: 10, max: 2000 }),
    body('resolution').optional().trim().isLength({ max: 1500 })
  ],
  canAccessGrievance,
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

      const complaint = req.grievance;
      complaint.status = req.body.status;
      if (req.body.resolution) complaint.resolution = req.body.resolution;
      if (complaint.status === 'Resolved') complaint.resolvedAt = new Date();
      if (complaint.status === 'Closed') complaint.closedAt = new Date();

      await complaint.save();

      await ComplaintHistory.create({
        complaint: complaint._id,
        action: 'Admin Status Override',
        status: complaint.status,
        message: req.body.comment,
        actorUser: req.user._id,
        actorRole: req.user.role
      });

      return res.json({ success: true, message: 'Status updated', data: { complaint } });
    } catch (error) {
      console.error('Admin status update error:', error);
      return res.status(500).json({ success: false, message: 'Failed to update status', error: error.message });
    }
  }
);

module.exports = router;
