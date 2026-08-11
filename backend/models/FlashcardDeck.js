import mongoose from 'mongoose';

const flashcardDeckSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  title: {
    type: String,
    required: true,
  },
  source: {
    type: String,
    default: 'Manual Entry',
  },
  cards: [{
    front: { type: String, required: true },
    back: { type: String, required: true },
  }],
}, { timestamps: true });

export default mongoose.model('FlashcardDeck', flashcardDeckSchema);
