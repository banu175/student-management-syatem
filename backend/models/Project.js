const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    fileSize: { type: Number },
    mimetype: { type: String },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    projectId: {
      type: String,
      required: [true, 'Project ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    projectTitle: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    guideId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    guideName: {
      type: String,
      default: 'Unassigned',
      trim: true,
    },
    technology: {
      type: String,
      required: [true, 'Technology is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: [
        'Submitted',
        'Under Review',
        'Approved',
        'In Progress',
        'On Hold',
        'Completed',
        'Rejected',
      ],
      default: 'Submitted',
      required: true,
    },
    submissionDate: {
      type: String,
      required: true,
      default: () => new Date().toISOString().split('T')[0],
    },
    documents: [documentSchema],
  },
  {
    timestamps: true,
    collection: 'projects',
  }
);

// Index for search by title and technology
projectSchema.index({ projectTitle: 'text', technology: 'text' });

module.exports = mongoose.model('Project', projectSchema);
