const ChatHistory = require('../models/ChatHistory');
const Subject = require('../models/Subject');
const Note = require('../models/Note');
const StudyHistory = require('../models/StudyHistory');
const { callGemini } = require('../config/gemini');

/**
 * @desc    Send a message to the study chatbot, evaluate with context, and return response
 * @route   POST /api/chat/message
 * @access  Private
 */
const sendMessage = async (req, res) => {
  const { message, subjectId } = req.body;

  try {
    if (!message) {
      return res.status(400).json({ message: 'Message content is required' });
    }

    // Retrieve recent chat history for context (last 10 messages)
    const recentHistory = await ChatHistory.find({ user: req.user._id })
      .sort({ timestamp: -1 })
      .limit(10);
    
    // Reverse to chronological order
    recentHistory.reverse();

    // Build context
    let systemPrompt = `
    You are "AI Smart Study Assistant", a premium personal tutor chatbot.
    Your goal is to help the student learn. Answer doubts, explain concepts clearly, provide study tips, and make complex ideas simple.
    Be encouraging, structured, and academic. Use Markdown formatting for your responses.
    `;

    let contextText = '';
    let subjectName = '';

    if (subjectId) {
      const subject = await Subject.findOne({ _id: subjectId, user: req.user._id });
      if (subject) {
        subjectName = subject.subjectName;
        contextText += `The student is currently asking about the subject: "${subject.subjectName}" (Code: ${subject.subjectCode}). Description: ${subject.description || 'None'}.\n`;
        
        // Retrieve student's notes in this subject to provide context-aware answers!
        const notes = await Note.find({ subject: subjectId, user: req.user._id }).limit(3);
        if (notes && notes.length > 0) {
          contextText += `Here is context from notes uploaded by the student for this subject:\n`;
          notes.forEach((note) => {
            contextText += `--- Note Title: ${note.noteTitle} ---\n`;
            contextText += `${note.contentText.substring(0, 3000)}\n`; // Limit characters to avoid token bloat
          });
        }
      }
    }

    // Prepare full prompt with chat history and context
    let fullPrompt = `${systemPrompt}\n`;
    if (contextText) {
      fullPrompt += `[STUDY CONTEXT]:\n${contextText}\n`;
    }

    fullPrompt += `[CONVERSATION HISTORY]:\n`;
    recentHistory.forEach((chat) => {
      fullPrompt += `User: ${chat.message}\n`;
      fullPrompt += `Assistant: ${chat.response}\n`;
    });

    fullPrompt += `\n[NEW USER QUESTION]:\nUser: ${message}\nAssistant:`;

    // Call Gemini API
    const aiResponse = await callGemini(fullPrompt, false);

    // Save chat to MongoDB
    const chatRecord = await ChatHistory.create({
      user: req.user._id,
      subject: subjectId || undefined,
      message: message,
      response: aiResponse
    });

    // Check if we should log to study history (e.g. if this is the start of a chat session)
    // We log if there's no chat in the last 15 minutes
    const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);
    const recentSession = await StudyHistory.findOne({
      user: req.user._id,
      activityType: 'chat_session',
      createdAt: { $gte: fifteenMinsAgo }
    });

    if (!recentSession) {
      const logDescription = subjectName 
        ? `Started AI Doubt-Solving chat session for Subject "${subjectName}"`
        : `Started general AI Doubt-Solving chat session`;
      
      await StudyHistory.create({
        user: req.user._id,
        activityType: 'chat_session',
        description: logDescription,
        referenceId: chatRecord._id
      });
    }

    res.status(201).json({
      _id: chatRecord._id,
      message: chatRecord.message,
      response: chatRecord.response,
      timestamp: chatRecord.timestamp,
      subject: chatRecord.subject
    });
  } catch (error) {
    console.error('Chat bot error:', error);
    res.status(500).json({ message: 'Chatbot processing failed: ' + error.message });
  }
};

/**
 * @desc    Get complete chat history
 * @route   GET /api/chat/history
 * @access  Private
 */
const getHistory = async (req, res) => {
  const { subjectId } = req.query;

  try {
    const query = { user: req.user._id };
    if (subjectId) {
      query.subject = subjectId;
    }

    const history = await ChatHistory.find(query)
      .populate('subject', 'subjectName subjectCode')
      .sort({ timestamp: 1 }); // Ascending chronological order

    res.json(history);
  } catch (error) {
    console.error('Fetch chat history error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

/**
 * @desc    Clear chat history
 * @route   DELETE /api/chat/history
 * @access  Private
 */
const clearHistory = async (req, res) => {
  try {
    await ChatHistory.deleteMany({ user: req.user._id });
    res.json({ message: 'Chat history cleared successfully' });
  } catch (error) {
    console.error('Clear chat history error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

module.exports = {
  sendMessage,
  getHistory,
  clearHistory
};
