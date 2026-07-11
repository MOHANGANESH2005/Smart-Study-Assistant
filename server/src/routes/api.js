const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Controllers
const {
  registerUser,
  loginUser,
  getUserProfile
} = require('../controllers/authController');

const {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject
} = require('../controllers/subjectController');

const {
  uploadNote,
  getNotes,
  deleteNote
} = require('../controllers/noteController');

const {
  generateSummary,
  getSummary,
  extractTopics,
  getTopics,
  generateQuestions,
  getQuestions,
  generateFlashcards,
  getFlashcards,
  markFlashcardLearned
} = require('../controllers/aiController');

const {
  generateQuiz,
  getQuiz,
  attemptQuiz,
  getRecentAttempts
} = require('../controllers/quizController');

const {
  sendMessage,
  getHistory,
  clearHistory
} = require('../controllers/chatController');

const { getStudyHistory } = require('../controllers/historyController');
const { getDashboardData } = require('../controllers/dashboardController');

// --- Auth Routes ---
router.post('/auth/register', registerUser);
router.post('/auth/login', loginUser);
router.get('/auth/profile', protect, getUserProfile);

// --- Subject CRUD Routes ---
router.get('/subjects', protect, getSubjects);
router.post('/subjects', protect, createSubject);
router.put('/subjects/:id', protect, updateSubject);
router.delete('/subjects/:id', protect, deleteSubject);

// --- Notes Upload Routes ---
router.post('/notes/upload', protect, upload.single('file'), uploadNote);
router.get('/notes', protect, getNotes);
router.delete('/notes/:id', protect, deleteNote);

// --- AI Summarization Routes ---
router.post('/summaries/generate', protect, generateSummary);
router.get('/summaries/:noteId', protect, getSummary);

// --- AI Topics Extraction Routes ---
router.post('/topics/extract', protect, extractTopics);
router.get('/topics/:noteId', protect, getTopics);

// --- AI Questions Generation Routes ---
router.post('/questions/generate', protect, generateQuestions);
router.get('/questions/:noteId', protect, getQuestions);

// --- AI Quiz Routes ---
router.post('/quizzes/generate', protect, generateQuiz);
router.get('/quizzes/attempts/recent', protect, getRecentAttempts);
router.get('/quizzes/:id', protect, getQuiz);
router.post('/quizzes/:id/attempt', protect, attemptQuiz);

// --- AI Flashcards Routes ---
router.post('/flashcards/generate', protect, generateFlashcards);
router.get('/flashcards/note/:noteId', protect, getFlashcards);
router.put('/flashcards/:id/learned', protect, markFlashcardLearned);

// --- AI Chatbot Routes ---
router.post('/chat/message', protect, sendMessage);
router.get('/chat/history', protect, getHistory);
router.delete('/chat/history', protect, clearHistory);

// --- Study History Route ---
router.get('/history', protect, getStudyHistory);

// --- Dashboard Analytics Route ---
router.get('/dashboard', protect, getDashboardData);

module.exports = router;
