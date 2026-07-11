const Note = require('../models/Note');
const Summary = require('../models/Summary');
const ImportantTopic = require('../models/ImportantTopic');
const Question = require('../models/Question');
const Flashcard = require('../models/Flashcard');
const StudyHistory = require('../models/StudyHistory');
const { callGemini } = require('../config/gemini');

/**
 * Helper to truncate extremely long note content if it exceeds token/safety limits
 */
const getNoteContentLimit = (contentText, maxChars = 25000) => {
  if (contentText.length > maxChars) {
    return contentText.substring(0, maxChars) + '\n[Truncated for length limitations...]';
  }
  return contentText;
};

/**
 * @desc    Generate AI Summaries for a note
 * @route   POST /api/summaries/generate
 * @access  Private
 */
const generateSummary = async (req, res) => {
  const { noteId } = req.body;

  try {
    const note = await Note.findOne({ _id: noteId, user: req.user._id });
    if (!note) {
      return res.status(404).json({ message: 'Note not found or unauthorized' });
    }

    // Check if summary already exists
    const existingSummary = await Summary.findOne({ note: noteId });
    if (existingSummary) {
      return res.json(existingSummary);
    }

    const content = getNoteContentLimit(note.contentText);
    const prompt = `
    You are an expert study assistant. Analyze the following text and generate study materials.
    You MUST respond with a valid JSON object matching this schema:
    {
      "summary": "General overall summary of the text (approx 2-3 paragraphs)",
      "shortSummary": "A concise one or two sentence summary summarizing the main point.",
      "detailedSummary": "A highly detailed structured markdown-like summary covering all key aspects (approx 4-6 paragraphs)",
      "learningOutcomes": ["outcome 1", "outcome 2", ...],
      "keyConcepts": ["concept 1", "concept 2", ...],
      "importantDefinitions": [
        { "term": "term name", "definition": "detailed definition text" }
      ],
      "examPoints": ["critical point 1 likely to appear on exam", "critical point 2", ...]
    }
    
    Ensure the JSON is strictly formatted and valid. Do not include any text, code blocks, or explanations outside the JSON object.
    
    TEXT CONTENT:
    ${content}
    `;

    const generatedJSON = await callGemini(prompt, true);

    const summary = await Summary.create({
      note: noteId,
      user: req.user._id,
      summary: generatedJSON.summary,
      shortSummary: generatedJSON.shortSummary,
      detailedSummary: generatedJSON.detailedSummary,
      learningOutcomes: generatedJSON.learningOutcomes || [],
      keyConcepts: generatedJSON.keyConcepts || [],
      importantDefinitions: generatedJSON.importantDefinitions || [],
      examPoints: generatedJSON.examPoints || []
    });

    await StudyHistory.create({
      user: req.user._id,
      activityType: 'generate_summary',
      description: `Generated AI Summary for note "${note.noteTitle}"`,
      referenceId: noteId
    });

    res.status(201).json(summary);
  } catch (error) {
    console.error('AI Summary generation error:', error);
    res.status(500).json({ message: 'AI processing failed: ' + error.message });
  }
};

/**
 * @desc    Get summary for a note
 * @route   GET /api/summaries/:noteId
 * @access  Private
 */
const getSummary = async (req, res) => {
  try {
    const summary = await Summary.findOne({ note: req.params.noteId, user: req.user._id });
    if (!summary) {
      return res.status(404).json({ message: 'Summary not generated yet for this note' });
    }
    res.json(summary);
  } catch (error) {
    console.error('Fetch summary error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

/**
 * @desc    Extract Important Topics from a note
 * @route   POST /api/topics/extract
 * @access  Private
 */
const extractTopics = async (req, res) => {
  const { noteId } = req.body;

  try {
    const note = await Note.findOne({ _id: noteId, user: req.user._id });
    if (!note) {
      return res.status(404).json({ message: 'Note not found or unauthorized' });
    }

    const existingTopics = await ImportantTopic.findOne({ note: noteId });
    if (existingTopics) {
      return res.json(existingTopics);
    }

    const content = getNoteContentLimit(note.contentText);
    const prompt = `
    You are an expert academic tutor. Analyze the following text and extract topics, keywords, formulas, and frequently asked concepts.
    You MUST respond with a valid JSON object matching this schema:
    {
      "importantTopics": ["Topic 1", "Topic 2", ...],
      "keywords": ["keyword 1", "keyword 2", ...],
      "formulas": ["formula 1/equation 1", "formula 2", ... (provide empty array if no math/science formulas exist in the text)],
      "definitions": [
        { "term": "term name", "definition": "definition text" }
      ],
      "frequentlyAskedConcepts": ["concept 1 commonly tested", "concept 2 commonly tested", ...]
    }
    
    Ensure the JSON is strictly formatted and valid. Do not include any content outside this JSON.
    
    TEXT CONTENT:
    ${content}
    `;

    const generatedJSON = await callGemini(prompt, true);

    const topics = await ImportantTopic.create({
      note: noteId,
      user: req.user._id,
      importantTopics: generatedJSON.importantTopics || [],
      keywords: generatedJSON.keywords || [],
      formulas: generatedJSON.formulas || [],
      definitions: generatedJSON.definitions || [],
      frequentlyAskedConcepts: generatedJSON.frequentlyAskedConcepts || []
    });

    await StudyHistory.create({
      user: req.user._id,
      activityType: 'extract_topics',
      description: `Extracted Important Topics from note "${note.noteTitle}"`,
      referenceId: noteId
    });

    res.status(201).json(topics);
  } catch (error) {
    console.error('Topics extraction error:', error);
    res.status(500).json({ message: 'AI processing failed: ' + error.message });
  }
};

/**
 * @desc    Get extracted topics for a note
 * @route   GET /api/topics/:noteId
 * @access  Private
 */
const getTopics = async (req, res) => {
  try {
    const topics = await ImportantTopic.findOne({ note: req.params.noteId, user: req.user._id });
    if (!topics) {
      return res.status(404).json({ message: 'Topics not extracted yet for this note' });
    }
    res.json(topics);
  } catch (error) {
    console.error('Fetch topics error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

/**
 * @desc    Generate practice questions for a note
 * @route   POST /api/questions/generate
 * @access  Private
 */
const generateQuestions = async (req, res) => {
  const { noteId, difficulty, type } = req.body;

  try {
    if (!noteId || !difficulty || !type) {
      return res.status(400).json({ message: 'noteId, difficulty, and type are required' });
    }

    const note = await Note.findOne({ _id: noteId, user: req.user._id });
    if (!note) {
      return res.status(404).json({ message: 'Note not found or unauthorized' });
    }

    const content = getNoteContentLimit(note.contentText);
    const prompt = `
    You are an expert examiner. Generate exactly 5 practice questions from the text.
    Difficulty level: ${difficulty}
    Question type: ${type}
    
    If type is "mcq", you must include an array of 4 options. The answer field must contain the correct option text.
    If type is "short" or "long", options should be omitted or null, and the answer field must contain a sample correct answer.
    
    You MUST respond with a valid JSON array of objects matching this schema:
    [
      {
        "question": "Question statement here",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "answer": "Option B (or the correct short/long answer text)",
        "explanation": "Detailed explanation of why the answer is correct."
      }
    ]
    
    Do not include any wrapping text outside the JSON array. Make sure the difficulty matches "${difficulty}" and type matches "${type}".
    
    TEXT CONTENT:
    ${content}
    `;

    const generatedJSON = await callGemini(prompt, true);

    const questionsToCreate = generatedJSON.map((q) => ({
      note: noteId,
      user: req.user._id,
      difficulty,
      type,
      question: q.question,
      options: type === 'mcq' ? q.options : undefined,
      answer: q.answer,
      explanation: q.explanation
    }));

    const createdQuestions = await Question.insertMany(questionsToCreate);

    await StudyHistory.create({
      user: req.user._id,
      activityType: 'generate_questions',
      description: `Generated 5 ${difficulty} difficulty ${type} questions for note "${note.noteTitle}"`,
      referenceId: noteId
    });

    res.status(201).json(createdQuestions);
  } catch (error) {
    console.error('Questions generation error:', error);
    res.status(500).json({ message: 'AI processing failed: ' + error.message });
  }
};

/**
 * @desc    Get questions generated for a note
 * @route   GET /api/questions/:noteId
 * @access  Private
 */
const getQuestions = async (req, res) => {
  try {
    const questions = await Question.find({ note: req.params.noteId, user: req.user._id }).sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    console.error('Fetch questions error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

/**
 * @desc    Generate Flashcards for a note
 * @route   POST /api/flashcards/generate
 * @access  Private
 */
const generateFlashcards = async (req, res) => {
  const { noteId } = req.body;

  try {
    const note = await Note.findOne({ _id: noteId, user: req.user._id });
    if (!note) {
      return res.status(404).json({ message: 'Note not found or unauthorized' });
    }

    // Check if flashcards already exist
    const existingCards = await Flashcard.find({ note: noteId, user: req.user._id });
    if (existingCards && existingCards.length > 0) {
      return res.json(existingCards);
    }

    const content = getNoteContentLimit(note.contentText);
    const prompt = `
    You are an AI study cards creator. Extract 8-10 key concepts or terms from the text and formulate a Q&A study card for each.
    You MUST respond with a valid JSON array of objects matching this schema:
    [
      {
        "concept": "Name of the concept/term",
        "question": "A flashcard question about this concept",
        "answer": "A clear, concise answer to the question",
        "explanation": "Further detailed context or explanation of the answer"
      }
    ]
    
    Do not include any wrapping text outside the JSON array. Keep answers and explanations concise so they fit on a standard flashcard.
    
    TEXT CONTENT:
    ${content}
    `;

    const generatedJSON = await callGemini(prompt, true);

    const flashcardsToCreate = generatedJSON.map((card) => ({
      note: noteId,
      subject: note.subject,
      user: req.user._id,
      front: {
        question: card.question,
        concept: card.concept
      },
      back: {
        answer: card.answer,
        explanation: card.explanation
      }
    }));

    const createdCards = await Flashcard.insertMany(flashcardsToCreate);

    await StudyHistory.create({
      user: req.user._id,
      activityType: 'generate_flashcards',
      description: `Generated ${createdCards.length} flashcards for note "${note.noteTitle}"`,
      referenceId: noteId
    });

    res.status(201).json(createdCards);
  } catch (error) {
    console.error('Flashcard generation error:', error);
    res.status(500).json({ message: 'AI processing failed: ' + error.message });
  }
};

/**
 * @desc    Get flashcards for a note
 * @route   GET /api/flashcards/note/:noteId
 * @access  Private
 */
const getFlashcards = async (req, res) => {
  try {
    const flashcards = await Flashcard.find({ note: req.params.noteId, user: req.user._id });
    res.json(flashcards);
  } catch (error) {
    console.error('Fetch flashcards error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

/**
 * @desc    Mark a flashcard as learned
 * @route   PUT /api/flashcards/:id/learned
 * @access  Private
 */
const markFlashcardLearned = async (req, res) => {
  try {
    const card = await Flashcard.findOne({ _id: req.params.id, user: req.user._id });
    if (!card) {
      return res.status(404).json({ message: 'Flashcard not found' });
    }

    card.learned = req.body.learned !== undefined ? req.body.learned : true;
    await card.save();

    if (card.learned) {
      await StudyHistory.create({
        user: req.user._id,
        activityType: 'mark_flashcard_learned',
        description: `Marked flashcard "${card.front.concept}" as learned`,
        referenceId: card.note
      });
    }

    res.json(card);
  } catch (error) {
    console.error('Update flashcard learned error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

module.exports = {
  generateSummary,
  getSummary,
  extractTopics,
  getTopics,
  generateQuestions,
  getQuestions,
  generateFlashcards,
  getFlashcards,
  markFlashcardLearned
};
