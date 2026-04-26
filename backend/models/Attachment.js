const mongoose = require('mongoose');

const AttachmentSchema = new mongoose.Schema(
  {
    complaint: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', required: true, index: true },
    originalName: { type: String, required: true, trim: true, maxlength: 260 },
    mimeType: { type: String, required: true, trim: true, maxlength: 120 },
    sizeBytes: { type: Number, required: true },
    storagePath: { type: String, required: true, trim: true, maxlength: 500 },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    uploadedAt: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

AttachmentSchema.index({ complaint: 1, uploadedAt: -1 });

module.exports = mongoose.model('Attachment', AttachmentSchema);

