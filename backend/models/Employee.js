const mongoose = require('mongoose');
const { STAFF_LEVELS } = require('../constants/domain');

const EmployeeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
      index: true
    },
    staffLevel: {
      type: String,
      enum: Object.values(STAFF_LEVELS),
      required: true,
      index: true
    },
    employeeName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    roleTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 120
    },
    contact: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30
    },
    departmentEmployeeId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40
    },
    assignedComplaints: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Complaint'
      }
    ],
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

EmployeeSchema.index({ department: 1, staffLevel: 1, isActive: 1 });

module.exports = mongoose.model('Employee', EmployeeSchema);
