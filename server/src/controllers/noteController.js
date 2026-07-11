const path = require('path');
const fs = require('fs');
const Note = require('../models/Note');
const Subject = require('../models/Subject');
const StudyHistory = require('../models/StudyHistory');
const Summary = require('../models/Summary');
const ImportantTopic = require('../models/ImportantTopic');
const Question = require('../models/Question');
const Flashcard = require('../models/Flashcard');
const Quiz = require('../models/Quiz');
const { extractText } = require('../utils/extractor');

/**
 * @desc    Upload study notes, extract text, and store details
 * @route   POST /api/notes
 * @access  Private
 */
const uploadNote = async (req, res) => {
  const { noteTitle, subject } = req.body;

  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file (.pdf, .docx, or .txt)' });
    }

    if (!noteTitle || !subject) {
      // Remove uploaded file if other validations fail
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Note Title and Subject are required' });
    }

    // Verify subject exists and belongs to user
    const targetSubject = await Subject.findOne({ _id: subject, user: req.user._id });
    if (!targetSubject) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Subject not found or unauthorized' });
    }

    const fileExtension = path.extname(req.file.originalname).substring(1).toLowerCase();
    
    // Extract text from the file
    let extractedText = '';
    try {
      extractedText = await extractText(req.file.path, fileExtension);
    } catch (err) {
      // Clean up uploaded file
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ message: 'Failed to extract text from file: ' + err.message });
    }

    if (!extractedText || extractedText.trim() === '') {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'File is empty or contains no extractable text.' });
    }

    // Create Note document
    const note = await Note.create({
      subject,
      noteTitle,
      filePath: req.file.path,
      fileType: fileExtension,
      contentText: extractedText,
      user: req.user._id
    });

    // Log to study history
    await StudyHistory.create({
      user: req.user._id,
      activityType: 'upload_note',
      description: `Uploaded notes "${noteTitle}" for Subject "${targetSubject.subjectName}"`,
      referenceId: note._id
    });

    res.status(201).json(note);
  } catch (error) {
    console.error('Upload note error:', error);
    // Cleanup file in case of crash
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

/**
 * @desc    Get all notes for user, with optional subject filter
 * @route   GET /api/notes
 * @access  Private
 */
const getNotes = async (req, res) => {
  const { subjectId } = req.query;

  try {
    const query = { user: req.user._id };
    if (subjectId) {
      query.subject = subjectId;
    }

    const notes = await Note.find(query)
      .populate('subject', 'subjectName subjectCode')
      .sort({ uploadDate: -1 });

    res.json(notes);
  } catch (error) {
    console.error('Fetch notes error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

/**
 * @desc    Delete a study note and cascading references
 * @route   DELETE /api/notes/:id
 * @access  Private
 */
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id).populate('subject', 'subjectName');

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Check ownership
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to delete this note' });
    }

    // Delete physical file
    if (fs.existsSync(note.filePath)) {
      fs.unlinkSync(note.filePath);
    }

    // Cascading delete for other documents related to this note
    await Summary.deleteMany({ note: note._id });
    await ImportantTopic.deleteMany({ note: note._id });
    await Question.deleteMany({ note: note._id });
    await Flashcard.deleteMany({ note: note._id });
    await Quiz.deleteMany({ note: note._id });
    
    // Log history cleanup notice if desired, or delete from history
    await StudyHistory.deleteMany({ referenceId: note._id });

    // Delete Note DB record
    await Note.findByIdAndDelete(req.params.id);

    res.json({ message: `Note "${note.noteTitle}" deleted and associated AI generations removed.` });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

module.exports = {
  uploadNote,
  getNotes,
  deleteNote
};
