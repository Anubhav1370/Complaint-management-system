const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Department = require('../models/Department');
const { ROLES } = require('../constants/domain');

const generateToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.'
    });
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid token.'
    });
  }
};

const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive.'
      });
    }
    req.user = user;
    next();
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Error fetching user.'
    });
  }
};

const requireRole = (roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  const allowedRoles = Array.isArray(roles) ? roles : [roles];

  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Insufficient permissions.'
    });
  }

  next();
};

const canAccessGrievance = async (req, res, next) => {
  try {
    const Complaint = require('../models/Complaint');
    const grievance = await Complaint.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.'
      });
    }

    const { role } = req.user;

    if (role === ROLES.MASTER_ADMIN || role === ROLES.ADMINISTRATIVE_TEAM) {
      req.grievance = grievance;
      return next();
    }

    if (role === ROLES.USER) {
      if (!grievance.user || grievance.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only view your own complaints.'
        });
      }
      req.grievance = grievance;
      return next();
    }

    if (role === ROLES.DEPARTMENT_OFFICIAL) {
      const dept = grievance.assignedDepartment
        ? await Department.findById(grievance.assignedDepartment).select('name')
        : null;
      const isSameDepartment = dept && req.user.department === dept.name;

      if (!isSameDepartment) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Complaint is not assigned to your department.'
        });
      }
      req.grievance = grievance;
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'Access denied.'
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Error checking complaint access.'
    });
  }
};

module.exports = {
  generateToken,
  verifyToken,
  getUser,
  requireRole,
  canAccessGrievance
};
