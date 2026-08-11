import express from 'express';
import Note from '../models/Note.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, async (req, res) => {
    try {
      const notes = await Note.find({ user: req.user.id }).sort({ createdAt: -1 });
      res.json(notes);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  })
  .post(protect, async (req, res) => {
    try {
      const newNote = new Note({ ...req.body, user: req.user.id });
      const savedNote = await newNote.save();
      res.status(201).json(savedNote);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

router.route('/:id')
  .put(protect, async (req, res) => {
    try {
      const note = await Note.findById(req.params.id);
      if (!note) return res.status(404).json({ error: 'Note not found' });
      if (note.user.toString() !== req.user.id) return res.status(401).json({ error: 'User not authorized' });
      
      const updatedNote = await Note.findByIdAndUpdate(req.params.id, req.body, { new: true });
      res.json(updatedNote);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  })
  .delete(protect, async (req, res) => {
    try {
      const note = await Note.findById(req.params.id);
      if (!note) return res.status(404).json({ error: 'Note not found' });
      if (note.user.toString() !== req.user.id) return res.status(401).json({ error: 'User not authorized' });
      
      await Note.findByIdAndDelete(req.params.id);
      res.json({ message: 'Note deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

export default router;
