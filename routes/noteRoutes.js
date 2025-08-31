const express = require('express');
const Note = require('../models/note');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Create note
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const note = await Note.create({ title, content, author: req.user.id });
    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get notes (only for logged in user)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const notes = await Note.find({ author: req.user.id }).populate('author', 'name email');
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update note
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, content } = req.body;
    const { id } = req.params;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const note = await Note.findOneAndUpdate(
      { _id: id, author: req.user.id },
      { title, content },
      { new: true }
    );

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    res.json(note);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete 
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const note = await Note.findOneAndDelete({ _id: id, author: req.user.id });
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    res.json({ message: 'Note deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
