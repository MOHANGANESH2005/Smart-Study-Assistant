const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  note: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Note',
    required: true
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  questions: [
    {
      question: { type: String, required: true },
      options: { type: [String] }, // Used for MCQ
      answer: { type: String, required: true }, // Correct answer text/index
      explanation: { type: String, required: true },
      type: { type: String, enum: ['mcq', 'short', 'long'], required: true }
    }
  ],
  type: {
    type: String,
    enum: ['mcq', 'mixed'],
    required: true
  },
  numQuestions: {
    type: Number,
    required: true
  },
  duration: {
    type: Number, // duration in seconds
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Quiz', quizSchema);
