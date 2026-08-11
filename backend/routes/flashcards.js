import express from 'express';
import FlashcardDeck from '../models/FlashcardDeck.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, async (req, res) => {
    try {
      const decks = await FlashcardDeck.find({ user: req.user.id }).sort({ createdAt: -1 });
      res.json(decks);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  })
  .post(protect, async (req, res) => {
    try {
      const { title, source, cards } = req.body;
      const deck = new FlashcardDeck({ user: req.user.id, title, source, cards });
      const savedDeck = await deck.save();
      res.status(201).json(savedDeck);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

router.route('/:id')
  .delete(protect, async (req, res) => {
    try {
      const deck = await FlashcardDeck.findById(req.params.id);
      if (!deck) return res.status(404).json({ error: 'Deck not found' });
      if (deck.user.toString() !== req.user.id) return res.status(401).json({ error: 'User not authorized' });
      
      await FlashcardDeck.findByIdAndDelete(req.params.id);
      res.json({ message: 'Deck deleted successfully' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

export default router;
