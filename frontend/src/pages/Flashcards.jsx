import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Layers, Trash2, ArrowLeft, ArrowRight, RotateCcw, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Flashcards = () => {
  const [decks, setDecks] = useState([]);
  const [activeDeck, setActiveDeck] = useState(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    fetchDecks();
  }, []);

  const fetchDecks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/flashcards');
      setDecks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await axios.delete(`http://localhost:5000/api/flashcards/${id}`);
      fetchDecks();
      if (activeDeck && activeDeck._id === id) {
        setActiveDeck(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startStudying = (deck) => {
    setActiveDeck(deck);
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  const nextCard = () => {
    if (currentCardIndex < activeDeck.cards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentCardIndex(prev => prev + 1), 150);
    }
  };

  const prevCard = () => {
    if (currentCardIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentCardIndex(prev => prev - 1), 150);
    }
  };

  return (
    <div className="max-w-7xl mx-auto h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Layers className="w-8 h-8 text-indigo-600" /> Flashcards
          </h2>
          <p className="text-gray-500 mt-2">Study your AI-generated flashcard decks.</p>
        </div>
        {activeDeck && (
          <button 
            onClick={() => setActiveDeck(null)}
            className="text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-lg font-medium transition-colors"
          >
            Back to Decks
          </button>
        )}
      </div>

      {!activeDeck ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {decks.map(deck => (
            <motion.div 
              key={deck._id}
              layoutId={deck._id}
              onClick={() => startStudying(deck)}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-indigo-100 transition-all cursor-pointer group flex flex-col h-48 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -z-10 opacity-50 group-hover:scale-110 transition-transform"></div>
              
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-xl text-gray-900 line-clamp-2">{deck.title}</h3>
                <button 
                  onClick={(e) => handleDelete(deck._id, e)}
                  className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              
              <div className="mt-auto flex items-center justify-between text-sm">
                <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-medium">
                  {deck.cards.length} Cards
                </span>
                <span className="text-gray-400 text-xs uppercase tracking-wide font-semibold">
                  Source: {deck.source}
                </span>
              </div>
            </motion.div>
          ))}
          {decks.length === 0 && (
            <div className="col-span-full py-20 text-center text-gray-400 flex flex-col items-center">
              <Layers className="w-16 h-16 mb-4 text-gray-300" />
              <p className="text-lg">No flashcard decks yet.</p>
              <p className="text-sm max-w-md mx-auto mt-2">Generate flashcards from your Notes or PDF Materials to start studying!</p>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center -mt-12">
          
          <div className="w-full max-w-2xl mb-6 flex justify-between items-center px-4">
            <span className="font-bold text-gray-700">{activeDeck.title}</span>
            <span className="text-sm font-medium bg-white px-3 py-1 rounded-full border border-gray-200 shadow-sm text-indigo-600">
              Card {currentCardIndex + 1} of {activeDeck.cards.length}
            </span>
          </div>

          <div 
            className="w-full max-w-2xl h-96 relative perspective-1000 cursor-pointer" 
            onClick={() => setIsFlipped(!isFlipped)}
          >
            <motion.div
              className="w-full h-full relative preserve-3d"
              animate={{ rotateX: isFlipped ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              {/* Front */}
              <div className="absolute w-full h-full backface-hidden bg-white rounded-3xl shadow-xl border border-gray-100 flex flex-col items-center justify-center p-12 text-center">
                <span className="absolute top-6 left-6 text-xs font-bold text-gray-400 uppercase tracking-widest">Question</span>
                <h3 className="text-3xl font-semibold text-gray-800 leading-tight">
                  {activeDeck.cards[currentCardIndex].front}
                </h3>
                <span className="absolute bottom-6 text-sm text-gray-400 flex items-center gap-2"><RotateCcw className="w-4 h-4" /> Click to flip</span>
              </div>

              {/* Back */}
              <div className="absolute w-full h-full backface-hidden bg-indigo-600 text-white rounded-3xl shadow-xl border border-indigo-700 flex flex-col items-center justify-center p-12 text-center" style={{ transform: 'rotateX(180deg)' }}>
                <span className="absolute top-6 left-6 text-xs font-bold text-indigo-300 uppercase tracking-widest">Answer</span>
                <p className="text-xl md:text-2xl font-medium leading-relaxed">
                  {activeDeck.cards[currentCardIndex].back}
                </p>
                <span className="absolute bottom-6 text-sm text-indigo-300 flex items-center gap-2"><RotateCcw className="w-4 h-4" /> Click to flip back</span>
              </div>
            </motion.div>
          </div>

          <div className="flex gap-6 mt-10">
            <button 
              onClick={prevCard}
              disabled={currentCardIndex === 0}
              className="w-14 h-14 rounded-full bg-white shadow-md border border-gray-100 flex items-center justify-center text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <button 
              onClick={nextCard}
              disabled={currentCardIndex === activeDeck.cards.length - 1}
              className="w-14 h-14 rounded-full bg-white shadow-md border border-gray-100 flex items-center justify-center text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>

        </div>
      )}
    </div>
  );
};

export default Flashcards;
