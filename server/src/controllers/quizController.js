const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Note = require('../models/Note');
const StudyHistory = require('../models/StudyHistory');
const { callGemini } = require('../config/gemini');

/**
 * @desc    Generate a new quiz from note content
 * @route   POST /api/quizzes/generate
 * @access  Private
 */
const generateQuiz = async (req, res) => {
  const { noteId, type, numQuestions } = req.body;

  try {
    if (!noteId || !type || !numQuestions) {
      return res.status(400).json({ message: 'noteId, type (mcq/mixed), and numQuestions are required' });
    }

    const note = await Note.findOne({ _id: noteId, user: req.user._id });
    if (!note) {
      return res.status(404).json({ message: 'Note not found or unauthorized' });
    }

    const content = note.contentText.substring(0, 25000); // safety length limit
    
    let questionTypeDesc = '';
    if (type === 'mcq') {
      questionTypeDesc = 'All questions MUST be Multiple Choice (MCQ) format with 4 options.';
    } else {
      questionTypeDesc = 'Generate a mix of MCQ, short answer, and long answer questions. Include 4 options ONLY for MCQ questions.';
    }

    const prompt = `
    You are an academic test maker. Create a comprehensive quiz from the following text.
    Number of questions: ${numQuestions}
    Quiz Type: ${type}
    
    ${questionTypeDesc}
    
    You MUST respond with a valid JSON object matching this schema:
    {
      "title": "A descriptive title for the quiz",
      "questions": [
        {
          "question": "Question text here?",
          "options": ["Option A", "Option B", "Option C", "Option D"], (OMIT or set to null if type is short or long)
          "answer": "The correct option text (e.g. Option B) or a complete model answer for short/long questions",
          "explanation": "Detailed explanation of why this answer is correct",
          "type": "mcq" | "short" | "long"
        }
      ]
    }
    
    Ensure the JSON is strictly formatted and valid. Do not include any formatting other than the JSON object itself.
    
    TEXT CONTENT:
    ${content}
    `;

    const generatedQuiz = await callGemini(prompt, true);

    // Calculate duration (e.g., 60s for mcq, 90s for short, 120s for long)
    let totalDurationSeconds = 0;
    const questions = generatedQuiz.questions.map((q) => {
      if (q.type === 'mcq') totalDurationSeconds += 60;
      else if (q.type === 'short') totalDurationSeconds += 90;
      else totalDurationSeconds += 120;
      
      return {
        question: q.question,
        options: q.type === 'mcq' ? q.options : undefined,
        answer: q.answer,
        explanation: q.explanation,
        type: q.type
      };
    });

    const quiz = await Quiz.create({
      note: noteId,
      subject: note.subject,
      user: req.user._id,
      title: generatedQuiz.title || `Quiz on ${note.noteTitle}`,
      questions,
      type,
      numQuestions: questions.length,
      duration: totalDurationSeconds
    });

    await StudyHistory.create({
      user: req.user._id,
      activityType: 'generate_quiz',
      description: `Created quiz "${quiz.title}" with ${quiz.numQuestions} questions`,
      referenceId: quiz._id
    });

    res.status(201).json(quiz);
  } catch (error) {
    console.error('Quiz generation error:', error);
    res.status(500).json({ message: 'AI Quiz creation failed: ' + error.message });
  }
};

/**
 * @desc    Get details of a specific quiz
 * @route   GET /api/quizzes/:id
 * @access  Private
 */
const getQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id })
      .populate('subject', 'subjectName subjectCode');
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    
    res.json(quiz);
  } catch (error) {
    console.error('Fetch quiz error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

/**
 * @desc    Submit answers for a quiz, evaluate, and save attempt
 * @route   POST /api/quizzes/:id/attempt
 * @access  Private
 */
const attemptQuiz = async (req, res) => {
  const { answers } = req.body; // array of { questionIndex, userAnswer }

  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id });
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'Answers must be submitted as an array' });
    }

    const evaluationResults = [];
    let correctCount = 0;

    // Check if there are short/long questions that need AI-based semantic evaluation
    const nonMcqAnswersToGrade = [];

    for (let i = 0; i < quiz.questions.length; i++) {
      const question = quiz.questions[i];
      const submittedAnswer = answers.find((a) => a.questionIndex === i);
      const userAnswerText = submittedAnswer ? submittedAnswer.userAnswer : '';

      if (question.type === 'mcq') {
        // Simple direct match for MCQs
        const isCorrect = userAnswerText.trim().toLowerCase() === question.answer.trim().toLowerCase();
        if (isCorrect) correctCount++;
        evaluationResults.push({
          questionIndex: i,
          userAnswer: userAnswerText,
          isCorrect
        });
      } else {
        // Queue for AI evaluation
        nonMcqAnswersToGrade.push({
          questionIndex: i,
          questionText: question.question,
          correctAnswer: question.answer,
          userAnswer: userAnswerText
        });
      }
    }

    // Evaluate short/long answers using Gemini if there are any
    if (nonMcqAnswersToGrade.length > 0) {
      try {
        const prompt = `
        You are a strict academic grader. Grade these short/long student answers.
        For each student answer, compare it to the model correct answer. Evaluate if it is semantically correct and captures the key points (allow minor differences in wording).
        Return a score of 1 if it is mostly correct, and 0 if it is incorrect.
        
        You MUST respond with a valid JSON array matching this schema:
        [
          { "questionIndex": number, "score": 0 | 1 }
        ]
        
        ANSWERS TO GRADE:
        ${JSON.stringify(nonMcqAnswersToGrade, null, 2)}
        `;

        const gradingResult = await callGemini(prompt, true);

        // Map grading result back
        gradingResult.forEach((res) => {
          const matchedItem = nonMcqAnswersToGrade.find((item) => item.questionIndex === res.questionIndex);
          if (matchedItem) {
            const isCorrect = res.score === 1;
            if (isCorrect) correctCount++;
            evaluationResults.push({
              questionIndex: res.questionIndex,
              userAnswer: matchedItem.userAnswer,
              isCorrect
            });
          }
        });
      } catch (err) {
        console.error('Gemini grading error, falling back to simple keyword inclusion:', err);
        // Fallback to simple includes/similarity if Gemini fails
        nonMcqAnswersToGrade.forEach((item) => {
          const cleanUser = item.userAnswer.toLowerCase().trim();
          const cleanCorrect = item.correctAnswer.toLowerCase().trim();
          // Check if user answer includes parts of correct answer
          const isCorrect = cleanUser.length > 4 && (cleanCorrect.includes(cleanUser) || cleanUser.includes(cleanCorrect));
          if (isCorrect) correctCount++;
          evaluationResults.push({
            questionIndex: item.questionIndex,
            userAnswer: item.userAnswer,
            isCorrect
          });
        });
      }
    }

    // Sort evaluation results by question index
    evaluationResults.sort((a, b) => a.questionIndex - b.questionIndex);

    // Save attempt
    const attempt = await QuizAttempt.create({
      quiz: quiz._id,
      user: req.user._id,
      subject: quiz.subject,
      score: correctCount,
      totalQuestions: quiz.numQuestions,
      answers: evaluationResults
    });

    await StudyHistory.create({
      user: req.user._id,
      activityType: 'attempt_quiz',
      description: `Attempted quiz "${quiz.title}" - scored ${correctCount}/${quiz.numQuestions}`,
      referenceId: attempt._id
    });

    res.status(201).json({
      attempt,
      correctCount,
      totalQuestions: quiz.numQuestions,
      percentage: Math.round((correctCount / quiz.numQuestions) * 100),
      evaluationDetails: evaluationResults
    });
  } catch (error) {
    console.error('Quiz submission error:', error);
    res.status(500).json({ message: 'Quiz submission evaluation failed: ' + error.message });
  }
};

/**
 * @desc    Get recent quiz attempts
 * @route   GET /api/quizzes/attempts/recent
 * @access  Private
 */
const getRecentAttempts = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({ user: req.user._id })
      .populate('quiz', 'title type')
      .populate('subject', 'subjectName subjectCode')
      .sort({ attemptDate: -1 })
      .limit(10);
    res.json(attempts);
  } catch (error) {
    console.error('Fetch attempts error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

module.exports = {
  generateQuiz,
  getQuiz,
  attemptQuiz,
  getRecentAttempts
};
