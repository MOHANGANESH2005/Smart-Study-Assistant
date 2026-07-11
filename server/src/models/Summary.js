const mongoose = require('mongoose');

const summarySchema = new mongoose.Schema({
  note: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Note',
    required: true,
    unique: true // One summary per note
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  summary: {
    type: String,
    required: true
  },
  shortSummary: {
    type: String,
    required: true
  },
  detailedSummary: {
    type: String,
    required: true
  },
  learningOutcomes: {
    type: [String],
    default: []
  },
  keyConcepts: {
    type: [String],
    default: []
  },
  importantDefinitions: [
    {
      term: { type: String, required: true },
      definition: { type: String, required: true }
    }
  ],
  examPoints: {
    type: [String],
    default: []
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Summary', summarySchema);
