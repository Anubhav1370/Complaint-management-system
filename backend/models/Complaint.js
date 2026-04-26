const mongoose = require('mongoose');
const { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES, PRIORITY_LEVELS } = require('../constants/domain');

const AssignmentEventSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['ASSIGNED', 'REASSIGNED', 'REFERRED', 'INTERNAL_ASSIGN', 'STATUS'],
      required: true
    },
    fromDepartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    toDepartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    fromEmployee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    toEmployee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: { type: String, maxlength: 2000 },
    at: { type: Date, default: Date.now }
  },
  { _id: false }
);

const ComplaintSchema = new mongoose.Schema(
  {
    complaintId: { type: String, unique: true, uppercase: true, index: true },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      index: true,
      default: null
    },

    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    category: { type: String, required: true, enum: COMPLAINT_CATEGORIES },

    location: { type: String, required: true, trim: true, maxlength: 300 },

    selectedDepartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },

    priority: {
      type: String,
      enum: PRIORITY_LEVELS,
      default: 'Medium',
      index: true
    },

    status: { type: String, enum: COMPLAINT_STATUSES, default: 'Submitted', index: true },

    assignedDepartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', index: true },
    assignedEmployee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', index: true },

    chiefReviewedAt: { type: Date },

    assignmentHistory: [AssignmentEventSchema],

    acknowledgementSentAt: { type: Date },
    needInfoMessage: { type: String, maxlength: 800 },
    needInfoRequestedAt: { type: Date },
    userInfoReply: { type: String, maxlength: 2000 },
    userInfoRepliedAt: { type: Date },

    resolution: { type: String, maxlength: 1500 },

    resolvedAt: { type: Date },
    closedAt: { type: Date },

    publicContactEmail: { type: String, trim: true, lowercase: true }
  },
  { timestamps: true }
);

ComplaintSchema.pre('save', async function preSave(next) {
  if (this.complaintId) return next();
  try {
    const count = await this.constructor.countDocuments();
    this.complaintId = `CMS-${String(count + 1).padStart(6, '0')}`;
  } catch {
    this.complaintId = `CMS-${Date.now().toString().slice(-6)}`;
  }
  next();
});

module.exports = mongoose.model('Complaint', ComplaintSchema);
