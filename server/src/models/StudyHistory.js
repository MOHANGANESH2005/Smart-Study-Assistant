const mongoose = require('mongoose');

const studyHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  activityType: {
    type: String,
    enum: [
      'upload_note',
      'generate_summary',
      'extract_topics',
      'generate_questions',
      'generate_quiz',
      'attempt_quiz',
      'generate_flashcards',
      'mark_flashcard_learned',
      'chat_session'
    ],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId // Can link to Note, Quiz, Subject, etc.
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('StudyHistory', studyHistorySchema);
