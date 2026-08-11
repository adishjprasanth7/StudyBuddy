import express from 'express';
import FlashcardDeck from '../models/FlashcardDeck.js';

const router = express.Router();

// Get all flashcard decks
router.get('/', async (req, res) => {
  try {
    const decks = await FlashcardDeck.find().sort({ createdAt: -1 });
    res.json(decks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a flashcard deck (manual entry fallback)
router.post('/', async (req, res) => {
  try {
    const { title, source, cards } = req.body;
    const deck = new FlashcardDeck({ title, source, cards });
    const savedDeck = await deck.save();
    res.status(201).json(savedDeck);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete a flashcard deck
router.delete('/:id', async (req, res) => {
  try {
    const deck = await FlashcardDeck.findByIdAndDelete(req.params.id);
    if (!deck) {
      return res.status(404).json({ error: 'Deck not found' });
    }
    res.json({ message: 'Deck deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
