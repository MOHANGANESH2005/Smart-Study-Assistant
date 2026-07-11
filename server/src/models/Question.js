const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  note: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Note',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true
  },
  type: {
    type: String,
    enum: ['mcq', 'short', 'long'],
    required: true
  },
  question: {
    type: String,
    required: true
  },
  options: {
    type: [String], // Used for MCQ question types
    default: undefined
  },
  answer: {
    type: String, // Correct option text/index or descriptive answer
    required: true
  },
  explanation: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Question', questionSchema);
