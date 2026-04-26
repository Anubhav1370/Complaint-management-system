const express = require('express');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');

const Complaint = require('../models/Complaint');
const Attachment = require('../models/Attachment');
const ComplaintHistory = require('../models/ComplaintHistory');
const Comment = require('../models/Comment');
const User = require('../models/User');
const Department = require('../models/Department');
const Employee = require('../models/Employee');
const { verifyToken, getUser, requireRole, canAccessGrievance } = require('../middleware/auth');
const {
  DEPARTMENTS,
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  ROLES,
  PRIORITY_LEVELS,
  STAFF_LEVELS
} = require('../constants/domain');
const {
  STATUS,
  canTransitionStatus,
  isAdminRole,
  canDepartmentReferOrEscalate,
  canDepartmentResolve,
  canInternalAssign
} = require('../utils/workflow');
const { getEmployeeContext } = require('../utils/employeeContext');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) return cb(null, true);
    cb(new Error('Only images, PDFs, and documents are allowed'));
  }
});

const router = express.Router();

async function logHistory(complaintId, { action, status, message, actorUser, actorRole }) {
  let actorName;
  if (actorUser) {
    const u = await User.findById(actorUser).select('name').lean();
    actorName = u?.name;
  }
  await ComplaintHistory.create({
    complaint: complaintId,
    action,
    status,
    message,
    actorUser,
    actorName,
    actorRole
  });
}

async function syncEmployeeAssignment({ complaintId, fromEmployeeId, toEmployeeId }) {
  if (fromEmployeeId && (!toEmployeeId || fromEmployeeId.toString() !== toEmployeeId.toString())) {
    await Employee.findByIdAndUpdate(fromEmployeeId, { $pull: { assignedComplaints: complaintId } });
  }
  if (toEmployeeId) {
    await Employee.findByIdAndUpdate(toEmployeeId, { $addToSet: { assignedComplaints: complaintId } });
  }
}

// ——— Public ———

router.post(
  '/public/submit',
  upload.single('attachment'),
  [
    body('category').isIn(COMPLAINT_CATEGORIES).withMessage('Invalid complaint category'),
    body('department').isIn(DEPARTMENTS).withMessage('Invalid department'),
    body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
    body('description').trim().isLength({ min: 20, max: 2000 }).withMessage('Description must be 20-2000 characters'),
    body('location').trim().isLength({ min: 3, max: 300 }).withMessage('Location is required'),
    body('contactEmail')
      .optional({ checkFalsy: true })
      .isEmail()
      .withMessage('Invalid email format')
      .normalizeEmail(),
    body('priority').optional().isIn(PRIORITY_LEVELS).withMessage('Invalid priority')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
      }

      const { category, department, title, description, location, contactEmail, priority } = req.body;
      const deptDoc = await Department.findOne({ name: department });
      if (!deptDoc) {
        return res.status(400).json({ success: false, message: 'Department not found in registry' });
      }

      const complaint = new Complaint({
        user: null,
        title,
        description,
        category,
        location,
        priority: priority || 'Medium',
        selectedDepartment: deptDoc._id,
        status: STATUS.SUBMITTED,
        acknowledgementSentAt: new Date(),
        publicContactEmail: contactEmail || undefined
      });

      await complaint.save();

      await logHistory(complaint._id, {
        action: 'Submitted',
        status: STATUS.SUBMITTED,
        message: 'Complaint received. Reference ID generated.',
        actorUser: null,
        actorRole: 'PUBLIC'
      });

      if (req.file) {
        await Attachment.create({
          complaint: complaint._id,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          sizeBytes: req.file.size,
          storagePath: `/uploads/${req.file.filename}`,
          uploadedBy: null
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Complaint submitted successfully',
        data: { complaintId: complaint.complaintId }
      });
    } catch (error) {
      console.error('Public complaint submission error:', error);
      return res.status(500).json({ success: false, message: 'Failed to submit complaint', error: error.message });
    }
  }
);

router.get('/public/track/:complaintId', async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ complaintId: req.params.complaintId.toUpperCase() })
      .populate('user', 'name email phone')
      .populate('assignedDepartment', 'code name')
      .populate('assignedEmployee', 'employeeName roleTitle staffLevel contact departmentEmployeeId')
      .select(
        'complaintId title category description location priority status createdAt resolvedAt closedAt publicContactEmail'
      );

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found with this complaint number' });
    }

    const timeline = await ComplaintHistory.find({ complaint: complaint._id }).sort({ at: 1 }).lean();
    const comments = await Comment.find({ complaint: complaint._id }).sort({ at: 1 }).lean();
    const attachments = await Attachment.find({ complaint: complaint._id }).sort({ uploadedAt: 1 }).lean();

    return res.json({ success: true, data: { complaint, timeline, comments, attachments } });
  } catch (error) {
    console.error('Track complaint error:', error);
    return res.status(500).json({ success: false, message: 'Failed to track complaint', error: error.message });
  }
});

router.get('/public/recent', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 12, 30);
    const rows = await Complaint.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('assignedDepartment', 'code name')
      .select('complaintId status priority createdAt assignedDepartment')
      .lean();

    return res.json({ success: true, data: { complaints: rows } });
  } catch (error) {
    console.error('Recent complaints error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load recent complaints' });
  }
});

router.get('/public/stats', async (req, res) => {
  try {
    const [totalComplaints, inProgressComplaints, resolvedComplaints] = await Promise.all([
      Complaint.countDocuments({}),
      Complaint.countDocuments({ status: { $in: ['In Progress', 'Assigned', 'On Hold', 'Referred'] } }),
      Complaint.countDocuments({ status: 'Resolved' })
    ]);

    return res.json({
      success: true,
      data: {
        totalComplaints,
        inProgressComplaints,
        resolvedComplaints,
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Public stats error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load complaint statistics' });
  }
});

router.use(verifyToken, getUser);

router.get('/:id', canAccessGrievance, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('user', 'name email phone address')
      .populate('assignedDepartment', 'code name')
      .populate({
        path: 'assignedEmployee',
        populate: [{ path: 'department', select: 'code name' }, { path: 'user', select: 'name email' }]
      });

    const timeline = await ComplaintHistory.find({ complaint: complaint._id }).sort({ at: 1 }).lean();
    const comments = await Comment.find({ complaint: complaint._id }).sort({ at: 1 }).lean();
    const attachments = await Attachment.find({ complaint: complaint._id }).sort({ uploadedAt: 1 }).lean();

    return res.json({ success: true, data: { complaint, timeline, comments, attachments } });
  } catch (error) {
    console.error('Get complaint error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch complaint', error: error.message });
  }
});

router.post(
  '/:id/attachments',
  upload.single('file'),
  canAccessGrievance,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'File required' });
      }
      const complaint = req.grievance;
      const att = await Attachment.create({
        complaint: complaint._id,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        storagePath: `/uploads/${req.file.filename}`,
        uploadedBy: req.user._id
      });
      await logHistory(complaint._id, {
        action: 'Document Uploaded',
        status: complaint.status,
        message: `Uploaded: ${req.file.originalname}`,
        actorUser: req.user._id,
        actorRole: req.user.role
      });
      return res.status(201).json({ success: true, data: { attachment: att } });
    } catch (error) {
      console.error('Attachment error:', error);
      return res.status(500).json({ success: false, message: 'Upload failed' });
    }
  }
);

router.patch(
  '/:id/assign',
  requireRole([ROLES.MASTER_ADMIN, ROLES.ADMINISTRATIVE_TEAM]),
  [
    body('assignedDepartmentId').isMongoId().withMessage('Valid department ID required'),
    body('assignedEmployeeId').isMongoId().withMessage('Valid officer/employee ID required'),
    body('comment').trim().isLength({ min: 10, max: 2000 }).withMessage('Comment must be 10-2000 characters')
  ],
  canAccessGrievance,
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });

      const complaint = req.grievance;
      if (![STATUS.SUBMITTED, STATUS.REFERRED].includes(complaint.status)) {
        return res.status(400).json({
          success: false,
          message: 'Complaint must be in Submitted or Referred state before central assignment.'
        });
      }

      const { assignedDepartmentId, assignedEmployeeId, comment } = req.body;
      const dept = await Department.findById(assignedDepartmentId);
      const emp = await Employee.findById(assignedEmployeeId);
      if (!dept || !emp || emp.department.toString() !== dept._id.toString()) {
        return res.status(400).json({ success: false, message: 'Invalid assignment — department and officer must match' });
      }

      const fromDept = complaint.assignedDepartment || null;
      const fromEmp = complaint.assignedEmployee || null;

      complaint.status = STATUS.ASSIGNED;
      complaint.assignedDepartment = dept._id;
      complaint.assignedEmployee = emp._id;
      complaint.assignmentHistory.push({
        type: fromDept ? 'REASSIGNED' : 'ASSIGNED',
        fromDepartment: fromDept,
        toDepartment: dept._id,
        fromEmployee: fromEmp,
        toEmployee: emp._id,
        performedBy: req.user._id,
        note: comment
      });

      await complaint.save();
      await syncEmployeeAssignment({
        complaintId: complaint._id,
        fromEmployeeId: fromEmp,
        toEmployeeId: emp._id
      });

      await logHistory(complaint._id, {
        action: fromDept ? 'Reassigned' : 'Assigned',
        status: STATUS.ASSIGNED,
        message: comment,
        actorUser: req.user._id,
        actorRole: req.user.role
      });

      return res.json({ success: true, message: 'Complaint assigned successfully', data: { complaint } });
    } catch (error) {
      console.error('Assign complaint error:', error);
      return res.status(500).json({ success: false, message: 'Failed to assign complaint', error: error.message });
    }
  }
);

router.patch(
  '/:id/internal-assign',
  requireRole([ROLES.DEPARTMENT_OFFICIAL]),
  [
    body('assignedEmployeeId').isMongoId().withMessage('Valid employee ID required'),
    body('comment').trim().isLength({ min: 10, max: 2000 }).withMessage('Comment must be 10-2000 characters')
  ],
  canAccessGrievance,
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });

      const empCtx = await getEmployeeContext(req.user._id);
      if (!empCtx || !canInternalAssign(empCtx.staffLevel)) {
        return res.status(403).json({ success: false, message: 'Only Chief or Assistant Officers may internally assign.' });
      }

      const complaint = req.grievance;
      if (![STATUS.ASSIGNED, STATUS.IN_PROGRESS, STATUS.ON_HOLD].includes(complaint.status)) {
        return res.status(400).json({ success: false, message: 'Internal assignment is not allowed in the current status.' });
      }

      const { assignedEmployeeId, comment } = req.body;
      const newEmp = await Employee.findById(assignedEmployeeId);
      if (!newEmp || newEmp.department.toString() !== complaint.assignedDepartment.toString()) {
        return res.status(400).json({ success: false, message: 'Employee must belong to the assigned department.' });
      }

      const fromEmp = complaint.assignedEmployee || null;
      complaint.assignedEmployee = newEmp._id;
      if (complaint.status === STATUS.ASSIGNED) {
        complaint.status = STATUS.IN_PROGRESS;
      }
      complaint.chiefReviewedAt = complaint.chiefReviewedAt || new Date();
      complaint.assignmentHistory.push({
        type: 'INTERNAL_ASSIGN',
        fromEmployee: fromEmp,
        toEmployee: newEmp._id,
        performedBy: req.user._id,
        note: comment
      });

      await complaint.save();
      await syncEmployeeAssignment({
        complaintId: complaint._id,
        fromEmployeeId: fromEmp,
        toEmployeeId: newEmp._id
      });

      await logHistory(complaint._id, {
        action: 'Internal Assignment',
        status: complaint.status,
        message: comment,
        actorUser: req.user._id,
        actorRole: req.user.role
      });

      return res.json({ success: true, message: 'Assignment updated', data: { complaint } });
    } catch (error) {
      console.error('Internal assign error:', error);
      return res.status(500).json({ success: false, message: 'Internal assignment failed', error: error.message });
    }
  }
);

router.patch(
  '/:id/refer',
  [
    body('toDepartmentId').isMongoId().withMessage('Valid target department required'),
    body('comment').trim().isLength({ min: 10, max: 2000 }).withMessage('Comment must be 10-2000 characters')
  ],
  canAccessGrievance,
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });

      const { toDepartmentId, comment } = req.body;
      const complaint = req.grievance;

      const isAdmin = isAdminRole(req.user.role);
      let deptCan = false;
      if (req.user.role === ROLES.DEPARTMENT_OFFICIAL) {
        const empCtx = await getEmployeeContext(req.user._id);
        deptCan = empCtx && canDepartmentReferOrEscalate(empCtx.staffLevel);
      }

      if (!isAdmin && !deptCan) {
        return res.status(403).json({ success: false, message: 'You are not allowed to refer this complaint.' });
      }

      if ([STATUS.CLOSED, STATUS.RESOLVED].includes(complaint.status)) {
        return res.status(400).json({ success: false, message: 'Cannot refer a closed or resolved complaint.' });
      }

      const target = await Department.findById(toDepartmentId);
      if (!target) return res.status(404).json({ success: false, message: 'Target department not found' });

      const fromDept = complaint.assignedDepartment;

      complaint.status = STATUS.REFERRED;
      complaint.assignedDepartment = target._id;
      const previousEmployee = complaint.assignedEmployee;
      complaint.assignedEmployee = null;
      complaint.assignmentHistory.push({
        type: 'REFERRED',
        fromDepartment: fromDept,
        toDepartment: target._id,
        performedBy: req.user._id,
        note: comment
      });

      await complaint.save();
      await syncEmployeeAssignment({
        complaintId: complaint._id,
        fromEmployeeId: previousEmployee,
        toEmployeeId: null
      });

      await logHistory(complaint._id, {
        action: 'Referred',
        status: STATUS.REFERRED,
        message: comment,
        actorUser: req.user._id,
        actorRole: req.user.role
      });

      return res.json({ success: true, message: 'Complaint referred to the selected department', data: { complaint } });
    } catch (error) {
      console.error('Refer error:', error);
      return res.status(500).json({ success: false, message: 'Referral failed', error: error.message });
    }
  }
);

router.patch(
  '/:id/status',
  [
    body('status').isIn(COMPLAINT_STATUSES).withMessage('Invalid status'),
    body('comment').trim().isLength({ min: 5, max: 2000 }).withMessage('Comment is required (5-2000 characters)'),
    body('resolution').optional().trim().isLength({ max: 1500 })
  ],
  canAccessGrievance,
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });

      const { status, comment, resolution } = req.body;
      const complaint = req.grievance;
      const prev = complaint.status;

      if (!canTransitionStatus(prev, status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid workflow transition from "${prev}" to "${status}".`
        });
      }

      const isAdm = isAdminRole(req.user.role);
      const isDept = req.user.role === ROLES.DEPARTMENT_OFFICIAL;
      const empCtx = isDept ? await getEmployeeContext(req.user._id) : null;

      if (status === STATUS.CLOSED && !(isAdm || (empCtx && empCtx.staffLevel === STAFF_LEVELS.CHIEF_OFFICER))) {
        return res.status(403).json({ success: false, message: 'Only Master Admin, Administrative Team, or Chief Officer may close.' });
      }

      if (status === STATUS.RESOLVED) {
        if (!isAdm && !isDept) {
          return res.status(403).json({ success: false, message: 'Insufficient permission to resolve.' });
        }
        if (!resolution && !complaint.resolution) {
          return res.status(400).json({ success: false, message: 'Resolution summary is required to mark as Resolved.' });
        }
      }

      if ([STATUS.IN_PROGRESS, STATUS.ON_HOLD].includes(status) && !isAdm && !isDept) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }

      complaint.status = status;
      if (resolution) complaint.resolution = resolution;
      if (status === STATUS.RESOLVED) complaint.resolvedAt = new Date();
      if (status === STATUS.CLOSED) complaint.closedAt = new Date();

      await complaint.save();
      if ([STATUS.RESOLVED, STATUS.CLOSED].includes(status) && complaint.assignedEmployee) {
        await syncEmployeeAssignment({
          complaintId: complaint._id,
          fromEmployeeId: complaint.assignedEmployee,
          toEmployeeId: null
        });
      }
      await logHistory(complaint._id, {
        action: 'Status Update',
        status,
        message: comment,
        actorUser: req.user._id,
        actorRole: req.user.role
      });

      return res.json({ success: true, message: 'Status updated', data: { complaint } });
    } catch (error) {
      console.error('Update status error:', error);
      return res.status(500).json({ success: false, message: 'Failed to update status', error: error.message });
    }
  }
);

router.patch(
  '/:id/request-info',
  requireRole([ROLES.MASTER_ADMIN, ROLES.ADMINISTRATIVE_TEAM, ROLES.DEPARTMENT_OFFICIAL]),
  [body('message').trim().isLength({ min: 10, max: 800 }).withMessage('Message must be 10-800 characters')],
  canAccessGrievance,
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });

      const complaint = req.grievance;
      if (!canTransitionStatus(complaint.status, STATUS.ON_HOLD)) {
        return res.status(400).json({ success: false, message: 'Cannot request information in the current state.' });
      }
      complaint.status = STATUS.ON_HOLD;
      complaint.needInfoMessage = req.body.message;
      complaint.needInfoRequestedAt = new Date();

      await complaint.save();
      await logHistory(complaint._id, {
        action: 'Request More Info',
        status: STATUS.ON_HOLD,
        message: req.body.message,
        actorUser: req.user._id,
        actorRole: req.user.role
      });
      return res.json({ success: true, message: 'Information requested', data: { complaint } });
    } catch (error) {
      console.error('Request info error:', error);
      return res.status(500).json({ success: false, message: 'Failed to request information', error: error.message });
    }
  }
);

router.patch(
  '/:id/provide-info',
  requireRole([ROLES.USER]),
  [body('message').trim().isLength({ min: 10, max: 1200 }).withMessage('Message must be 10-1200 characters')],
  canAccessGrievance,
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });

      const complaint = req.grievance;
      complaint.userInfoReply = req.body.message;
      complaint.userInfoRepliedAt = new Date();
      const nextStatus = complaint.assignedEmployee ? STATUS.IN_PROGRESS : STATUS.ASSIGNED;
      if (complaint.status === STATUS.ON_HOLD && canTransitionStatus(STATUS.ON_HOLD, nextStatus)) {
        complaint.status = nextStatus;
      }

      await complaint.save();
      await logHistory(complaint._id, {
        action: 'User Reply',
        status: complaint.status,
        message: req.body.message,
        actorUser: req.user._id,
        actorRole: req.user.role
      });
      return res.json({ success: true, message: 'Information submitted', data: { complaint } });
    } catch (error) {
      console.error('Provide info error:', error);
      return res.status(500).json({ success: false, message: 'Failed to submit information', error: error.message });
    }
  }
);

router.post(
  '/:id/comments',
  [body('message').trim().isLength({ min: 1, max: 2000 }).withMessage('Message must be 1-2000 characters')],
  canAccessGrievance,
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });

      await Comment.create({
        complaint: req.params.id,
        message: req.body.message,
        actorUser: req.user._id,
        actorRole: req.user.role
      });

      await logHistory(req.params.id, {
        action: 'Comment',
        status: req.grievance.status,
        message: req.body.message,
        actorUser: req.user._id,
        actorRole: req.user.role
      });

      return res.json({ success: true, message: 'Comment added' });
    } catch (error) {
      console.error('Add comment error:', error);
      return res.status(500).json({ success: false, message: 'Failed to add comment', error: error.message });
    }
  }
);

router.delete('/:id', requireRole([ROLES.USER, ROLES.MASTER_ADMIN, ROLES.ADMINISTRATIVE_TEAM]), canAccessGrievance, async (req, res) => {
  try {
    const complaint = req.grievance;
    if (complaint.assignedEmployee) {
      await syncEmployeeAssignment({
        complaintId: complaint._id,
        fromEmployeeId: complaint.assignedEmployee,
        toEmployeeId: null
      });
    }
    await Attachment.deleteMany({ complaint: complaint._id });
    await Comment.deleteMany({ complaint: complaint._id });
    await ComplaintHistory.deleteMany({ complaint: complaint._id });
    await Complaint.findByIdAndDelete(complaint._id);
    return res.json({ success: true, message: 'Complaint deleted successfully' });
  } catch (error) {
    console.error('Delete complaint error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete complaint', error: error.message });
  }
});

module.exports = router;
