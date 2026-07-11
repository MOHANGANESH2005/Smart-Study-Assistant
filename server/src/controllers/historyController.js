const StudyHistory = require('../models/StudyHistory');

/**
 * @desc    Get complete study history timeline for user
 * @route   GET /api/history
 * @access  Private
 */
const getStudyHistory = async (req, res) => {
  try {
    const history = await StudyHistory.find({ user: req.user._id })
      .sort({ date: -1 })
      .limit(50); // Get recent 50 activities
      
    res.json(history);
  } catch (error) {
    console.error('Fetch study history error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

module.exports = { getStudyHistory };
