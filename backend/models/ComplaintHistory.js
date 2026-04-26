const mongoose = require('mongoose');
const { COMPLAINT_STATUSES } = require('../constants/domain');

const ComplaintHistorySchema = new mongoose.Schema(
  {
    complaint: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', required: true, index: true },
    action: { type: String, required: true, trim: true, maxlength: 120 },
    status: { type: String, enum: COMPLAINT_STATUSES },
    message: { type: String, trim: true, maxlength: 2000 },
    actorUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    actorName: { type: String, trim: true, maxlength: 120 },
    actorRole: { type: String, trim: true, maxlength: 40 },
    at: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

ComplaintHistorySchema.index({ complaint: 1, at: -1 });

module.exports = mongoose.model('ComplaintHistory', ComplaintHistorySchema);
