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

module.exports = router;
