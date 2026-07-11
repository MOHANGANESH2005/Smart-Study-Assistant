const Subject = require('../models/Subject');
const Note = require('../models/Note');

/**
 * @desc    Get all subjects for the logged-in user
 * @route   GET /api/subjects
 * @access  Private
 */
const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({ user: req.user._id }).sort({ creationDate: -1 });
    res.json(subjects);
  } catch (error) {
    console.error('Fetch subjects error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

/**
 * @desc    Create a new subject
 * @route   POST /api/subjects
 * @access  Private
 */
const createSubject = async (req, res) => {
  const { subjectName, subjectCode, description } = req.body;

  try {
    if (!subjectName || !subjectCode) {
      return res.status(400).json({ message: 'Subject Name and Subject Code are required' });
    }

    // Check if subject code already exists for this user
    const existingSubject = await Subject.findOne({
      user: req.user._id,
      subjectCode: subjectCode.toUpperCase()
    });

    if (existingSubject) {
      return res.status(400).json({ message: 'A subject with this code already exists' });
    }

    const subject = await Subject.create({
      subjectName,
      subjectCode: subjectCode.toUpperCase(),
      description,
      user: req.user._id
    });

    res.status(201).json(subject);
  } catch (error) {
    console.error('Create subject error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

/**
 * @desc    Update a subject
 * @route   PUT /api/subjects/:id
 * @access  Private
 */
const updateSubject = async (req, res) => {
  const { subjectName, subjectCode, description } = req.body;

  try {
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    // Check ownership
    if (subject.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to edit this subject' });
    }

    // Check if code is changing and conflicts with another subject
    if (subjectCode && subjectCode.toUpperCase() !== subject.subjectCode) {
      const codeExists = await Subject.findOne({
        user: req.user._id,
        subjectCode: subjectCode.toUpperCase(),
        _id: { $ne: req.params.id }
      });
      if (codeExists) {
        return res.status(400).json({ message: 'Another subject already uses this subject code' });
      }
      subject.subjectCode = subjectCode.toUpperCase();
    }

    if (subjectName) subject.subjectName = subjectName;
    if (description !== undefined) subject.description = description;

    const updatedSubject = await subject.save();
    res.json(updatedSubject);
  } catch (error) {
    console.error('Update subject error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

/**
 * @desc    Delete a subject
 * @route   DELETE /api/subjects/:id
 * @access  Private
 */
const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    // Check ownership
    if (subject.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to delete this subject' });
    }

    // Clean up notes associated with this subject (could also unlink summary, questions, flashcards)
    await Note.deleteMany({ subject: req.params.id });

    // Use deleteOne or findByIdAndDelete
    await Subject.findByIdAndDelete(req.params.id);

    res.json({ message: 'Subject deleted successfully and associated notes removed' });
  } catch (error) {
    console.error('Delete subject error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

module.exports = {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject
};
