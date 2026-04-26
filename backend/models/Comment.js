const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema(
  {
    complaint: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', required: true, index: true },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    actorUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    actorRole: { type: String, trim: true, maxlength: 30 },
    at: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

CommentSchema.index({ complaint: 1, at: -1 });

module.exports = mongoose.model('Comment', CommentSchema);

