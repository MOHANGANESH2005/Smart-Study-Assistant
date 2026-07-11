const mongoose = require('mongoose');

const importantTopicSchema = new mongoose.Schema({
  note: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Note',
    required: true,
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  importantTopics: {
    type: [String],
    default: []
  },
  keywords: {
    type: [String],
    default: []
  },
  formulas: {
    type: [String],
    default: []
  },
  definitions: [
    {
      term: { type: String, required: true },
      definition: { type: String, required: true }
    }
  ],
  frequentlyAskedConcepts: {
    type: [String],
    default: []
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('ImportantTopic', importantTopicSchema);
