const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  subjectName: {
    type: String,
    required: [true, 'Subject Name is required'],
    trim: true
  },
  subjectCode: {
    type: String,
    required: [true, 'Subject Code is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  creationDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound unique key to prevent duplicate subject codes for a single user
subjectSchema.index({ user: 1, subjectCode: 1 }, { unique: true });

module.exports = mongoose.model('Subject', subjectSchema);
