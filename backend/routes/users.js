const express = require('express');
const { body, validationResult } = require('express-validator');

const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const ComplaintHistory = require('../models/ComplaintHistory');
const { verifyToken, getUser, requireRole } = require('../middleware/auth');
const { COMPLAINT_CATEGORIES, DEPARTMENTS, ROLES, PRIORITY_LEVELS } = require('../constants/domain');

const router = express.Router();

router.use(verifyToken, getUser);

router.post('/complaints', requireRole([ROLES.USER]), [
  body('category').isIn(COMPLAINT_CATEGORIES).withMessage('Invalid complaint category'),
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('description').trim().isLength({ min: 20, max: 5000 }).withMessage('Description must be 20-5000 characters'),
  body('location').trim().isLength({ min: 3, max: 300 }).withMessage('Location is required (3-300 characters)'),
  body('priority').isIn(PRIORITY_LEVELS).withMessage('Invalid priority'),
  body('department').optional({ checkFalsy: true }).isIn(DEPARTMENTS).withMessage('Invalid department selection')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });

    const { category, title, description, location, priority, department } = req.body;

    let selectedDepartment = undefined;
    if (department) {
      const dept = await Department.findOne({ name: department });
      if (dept) selectedDepartment = dept._id;
    }

    const complaint = await Complaint.create({
      user: req.user._id,
      title,
      description,
      category,
      location,
      priority,
      selectedDepartment,
      status: 'Submitted'
    });

    complaint.acknowledgementSentAt = new Date();
    await complaint.save();

    await ComplaintHistory.create({
      complaint: complaint._id,
      action: 'Submitted',
      status: 'Submitted',
      message: 'Complaint submitted successfully. Acknowledgement sent (simulated).',
      actorUser: req.user._id,
      actorRole: req.user.role
    });

    return res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: { complaintId: complaint.complaintId, complaint }
    });
  } catch (error) {
    console.error('Submit complaint error:', error);
    return res.status(500).json({ success: false, message: 'Failed to submit complaint', error: error.message });
  }
});

router.get('/complaints', requireRole([ROLES.USER]), async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id })
      .populate('assignedDepartment', 'code name')
      .populate('assignedEmployee', 'employeeName roleTitle staffLevel contact departmentEmployeeId')
      .sort({ createdAt: -1 });

    return res.json({ success: true, data: { complaints } });
  } catch (error) {
    console.error('Get user complaints error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch complaints', error: error.message });
  }
});

module.exports = router;
