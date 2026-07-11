const Subject = require('../models/Subject');
const Note = require('../models/Note');
const Quiz = require('../models/Quiz');
const Flashcard = require('../models/Flashcard');
const QuizAttempt = require('../models/QuizAttempt');
const ChatHistory = require('../models/ChatHistory');
const StudyHistory = require('../models/StudyHistory');

/**
 * @desc    Get dashboard statistics, recent activities, and analytics charts data
 * @route   GET /api/dashboard
 * @access  Private
 */
const getDashboardData = async (req, res) => {
  const userId = req.user._id;

  try {
    // 1. Fetch Stats Counts
    const totalSubjects = await Subject.countDocuments({ user: userId });
    const totalNotes = await Note.countDocuments({ user: userId });
    const totalQuizzes = await Quiz.countDocuments({ user: userId });
    const totalFlashcards = await Flashcard.countDocuments({ user: userId });

    // 2. Fetch Recent Activities
    const recentNotes = await Note.find({ user: userId })
      .populate('subject', 'subjectName subjectCode')
      .sort({ uploadDate: -1 })
      .limit(5);

    const recentQuizAttempts = await QuizAttempt.find({ user: userId })
      .populate('quiz', 'title')
      .populate('subject', 'subjectName subjectCode')
      .sort({ attemptDate: -1 })
      .limit(5);

    const recentChats = await ChatHistory.find({ user: userId })
      .populate('subject', 'subjectName subjectCode')
      .sort({ timestamp: -1 })
      .limit(5);

    // 3. Recharts Analytics Data

    // A. Notes Uploaded Per Subject
    const subjects = await Subject.find({ user: userId });
    const notesPerSubject = [];
    for (const sub of subjects) {
      const notesCount = await Note.countDocuments({ user: userId, subject: sub._id });
      notesPerSubject.push({
        subjectName: sub.subjectName,
        subjectCode: sub.subjectCode,
        notesCount
      });
    }

    // B. Quiz Scores Trend (last 10 attempts)
    const attempts = await QuizAttempt.find({ user: userId })
      .populate('quiz', 'title')
      .sort({ attemptDate: 1 }) // Chronological order
      .limit(10);

    const quizScoresTrend = attempts.map((att) => ({
      quizTitle: att.quiz ? att.quiz.title : 'Quiz',
      score: att.score,
      totalQuestions: att.totalQuestions,
      percentage: att.totalQuestions > 0 ? Math.round((att.score / att.totalQuestions) * 100) : 0,
      date: new Date(att.attemptDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }));

    // C. Flashcards Learned status
    const flashcardsLearned = [];
    for (const sub of subjects) {
      const totalCards = await Flashcard.countDocuments({ user: userId, subject: sub._id });
      const learnedCards = await Flashcard.countDocuments({ user: userId, subject: sub._id, learned: true });
      if (totalCards > 0) {
        flashcardsLearned.push({
          subjectCode: sub.subjectCode,
          subjectName: sub.subjectName,
          learned: learnedCards,
          total: totalCards,
          percentage: Math.round((learnedCards / totalCards) * 100)
        });
      }
    }

    // D. Study Activity Trend (activities count grouped by day for last 7 days)
    const activityTrend = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const day = new Date(today);
      day.setDate(today.getDate() - i);
      day.setHours(0, 0, 0, 0);

      const nextDay = new Date(day);
      nextDay.setDate(day.getDate() + 1);

      const count = await StudyHistory.countDocuments({
        user: userId,
        date: { $gte: day, $lt: nextDay }
      });

      const dayLabel = day.toLocaleDateString('en-US', { weekday: 'short' });
      activityTrend.push({
        day: dayLabel,
        activities: count,
        date: day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      });
    }

    res.json({
      stats: {
        totalSubjects,
        totalNotes,
        totalQuizzes,
        totalFlashcards
      },
      recent: {
        notes: recentNotes,
        quizAttempts: recentQuizAttempts,
        chats: recentChats
      },
      analytics: {
        notesPerSubject,
        quizScoresTrend,
        flashcardsLearned,
        activityTrend
      }
    });

  } catch (error) {
    console.error('Fetch dashboard details error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

module.exports = { getDashboardData };
