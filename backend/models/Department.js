const mongoose = require('mongoose');
const { DEPARTMENTS } = require('../constants/domain');

const DepartmentSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 24
    },
    name: {
      type: String,
      required: true,
      enum: DEPARTMENTS
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Department', DepartmentSchema);
