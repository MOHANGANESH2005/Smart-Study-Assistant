const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: [true, 'Subject reference is required']
  },
  noteTitle: {
    type: String,
    required: [true, 'Note Title is required'],
    trim: true
  },
  filePath: {
    type: String,
    required: [true, 'File Path is required']
  },
  fileType: {
    type: String,
    enum: ['pdf', 'docx', 'txt'],
    required: true
  },
  contentText: {
    type: String,
    required: [true, 'Extracted file content is required']
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  uploadDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Note', noteSchema);
