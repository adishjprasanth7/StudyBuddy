import React, { useState, useEffect } from 'react';
import { Plus, Sparkles, Trash2, HelpCircle, Folder, ChevronRight, Hash, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import RichTextEditor from '../components/RichTextEditor';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [currentNote, setCurrentNote] = useState({ title: '', content: '', aiSummary: '', notebook: 'My Notebook', section: 'General' });
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isQuizzing, setIsQuizzing] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});

  const [selectedNotebook, setSelectedNotebook] = useState('My Notebook');
  const [selectedSection, setSelectedSection] = useState('General');

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/notes');
      setNotes(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async () => {
    try {
      if (currentNote._id) {
        await axios.put(`http://localhost:5000/api/notes/${currentNote._id}`, currentNote);
      } else {
        await axios.post('http://localhost:5000/api/notes', currentNote);
      }
      setIsAdding(false);
      setQuiz(null);
      setUserAnswers({});
      fetchNotes();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/notes/${id}`);
      fetchNotes();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSummarize = async () => {
    if (!currentNote.content) return;
    setIsSummarizing(true);
    try {
      const res = await axios.post('http://localhost:5000/api/ai/summarize', { content: currentNote.content });
      setCurrentNote({ ...currentNote, aiSummary: res.data.summary });
    } catch (err) {
      console.error(err);
      alert('Error generating summary');
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleQuiz = async () => {
    if (!currentNote.content) return;
    setIsQuizzing(true);
    try {
      const res = await axios.post('http://localhost:5000/api/ai/quiz', { content: currentNote.content });
      setQuiz(res.data);
      setUserAnswers({});
    } catch (err) {
      console.error(err);
      alert('Error generating quiz');
    } finally {
      setIsQuizzing(false);
    }
  };

  const handleAnswerSelect = (questionIdx, selectedOption) => {
    setUserAnswers({ ...userAnswers, [questionIdx]: selectedOption });
  };

  // Derive Notebooks and Sections from data
  const notebooks = [...new Set(notes.map(n => n.notebook || 'My Notebook'))];
  if (!notebooks.includes('My Notebook')) notebooks.unshift('My Notebook');

  const filteredNotes = notes.filter(n => (n.notebook || 'My Notebook') === selectedNotebook && (n.section || 'General') === selectedSection);

  return (
    <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-120px)] max-w-7xl mx-auto">
      {/* Sidebar for Notebooks & Sections */}
      <div className="w-full md:w-64 flex-shrink-0 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden h-64 md:h-full">
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <Folder className="w-5 h-5 text-indigo-600" /> Library
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {notebooks.map(nb => {
            const nbSections = [...new Set(notes.filter(n => (n.notebook || 'My Notebook') === nb).map(n => n.section || 'General'))];
            if (!nbSections.includes('General')) nbSections.unshift('General');
            const isActiveNb = selectedNotebook === nb;

            return (
              <div key={nb} className="space-y-1">
                <button 
                  onClick={() => {
                    setSelectedNotebook(nb);
                    setSelectedSection('General');
                  }}
                  className={`w-full text-left font-semibold px-3 py-2 rounded-lg flex items-center gap-2 transition-colors ${isActiveNb ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  <ChevronRight className={`w-4 h-4 transition-transform ${isActiveNb ? 'rotate-90 text-indigo-500' : 'text-gray-400'}`} />
                  {nb}
                </button>
                <AnimatePresence>
                  {isActiveNb && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="pl-6 space-y-1 overflow-hidden"
                    >
                      {nbSections.map(sec => {
                        const isActiveSec = selectedSection === sec;
                        return (
                          <button
                            key={sec}
                            onClick={() => setSelectedSection(sec)}
                            className={`w-full text-left text-sm px-3 py-1.5 rounded-lg flex items-center gap-2 transition-colors ${isActiveSec ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}
                          >
                            <Hash className="w-3.5 h-3.5 opacity-70" />
                            {sec}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <div className="flex justify-between items-center mb-6 flex-shrink-0">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">{selectedSection}</h2>
            <p className="text-gray-500 text-sm mt-1">{selectedNotebook}</p>
          </div>
          <button 
            onClick={() => { 
              setIsAdding(true); 
              setQuiz(null); 
              setUserAnswers({}); 
              setCurrentNote({ title: '', content: '', aiSummary: '', notebook: selectedNotebook, section: selectedSection }); 
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" /> New Note
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 pb-8">
          {isAdding ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <input 
                  type="text" 
                  placeholder="Note Title" 
                  className="flex-1 text-2xl font-bold bg-transparent border-b border-gray-200 pb-2 focus:outline-none focus:border-indigo-500"
                  value={currentNote.title}
                  onChange={(e) => setCurrentNote({...currentNote, title: e.target.value})}
                />
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Notebook" 
                    className="w-1/2 md:w-32 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                    value={currentNote.notebook}
                    onChange={(e) => setCurrentNote({...currentNote, notebook: e.target.value})}
                  />
                  <input 
                    type="text" 
                    placeholder="Section" 
                    className="w-1/2 md:w-32 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                    value={currentNote.section}
                    onChange={(e) => setCurrentNote({...currentNote, section: e.target.value})}
                  />
                </div>
              </div>

              <RichTextEditor 
                content={currentNote.content} 
                onChange={(content) => setCurrentNote({...currentNote, content})} 
              />
              
              {currentNote.aiSummary && (
                <div className="bg-indigo-50 rounded-xl p-4 mb-4 border border-indigo-100 mt-8">
                  <h4 className="font-semibold text-indigo-800 flex items-center gap-2 mb-2"><Sparkles className="w-4 h-4" /> AI Summary</h4>
                  <p className="text-sm text-indigo-900 leading-relaxed">{currentNote.aiSummary}</p>
                </div>
              )}

              {quiz && (
                <div className="bg-orange-50 rounded-xl p-6 mb-4 border border-orange-100 mt-8">
                  <h4 className="font-semibold text-orange-800 flex items-center gap-2 mb-4"><HelpCircle className="w-5 h-5" /> AI Practice Quiz</h4>
                  <div className="space-y-6">
                    {quiz.map((q, idx) => {
                      const isAnswered = userAnswers[idx] !== undefined;
                      const isCorrect = userAnswers[idx] === q.answer;
                      
                      return (
                        <div key={idx} className="space-y-3">
                          <p className="font-medium text-gray-900">{idx + 1}. {q.question}</p>
                          <div className="space-y-2 pl-4">
                            {q.options.map((opt, oIdx) => {
                              const isSelected = userAnswers[idx] === opt;
                              const isActualAnswer = q.answer === opt;
                              
                              let labelClass = "text-sm text-gray-700 cursor-pointer block w-full p-2 rounded-lg border border-transparent hover:bg-orange-100/50 transition-colors";
                              
                              if (isAnswered) {
                                if (isActualAnswer) {
                                  labelClass = "text-sm text-green-700 font-semibold cursor-default block w-full p-2 rounded-lg border border-green-200 bg-green-50";
                                } else if (isSelected && !isCorrect) {
                                  labelClass = "text-sm text-red-700 font-semibold cursor-default block w-full p-2 rounded-lg border border-red-200 bg-red-50";
                                } else {
                                  labelClass = "text-sm text-gray-400 cursor-default block w-full p-2 rounded-lg border border-transparent";
                                }
                              }

                              return (
                                <label key={oIdx} className="flex items-center gap-3 w-full cursor-pointer">
                                  <input 
                                    type="radio" 
                                    name={`q-${idx}`} 
                                    disabled={isAnswered}
                                    checked={isSelected}
                                    onChange={() => handleAnswerSelect(idx, opt)}
                                    className="w-4 h-4 text-orange-500 focus:ring-orange-500 disabled:opacity-50"
                                  />
                                  <span className={labelClass}>{opt}</span>
                                </label>
                              );
                            })}
                          </div>
                          {isAnswered && (
                            <div className="pl-4 mt-2">
                              <span className={`text-sm font-bold ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                                {isCorrect ? '✓ Correct!' : '✗ Incorrect'}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center mt-6">
                <div className="flex gap-4">
                  <button 
                    onClick={handleSummarize}
                    disabled={isSummarizing || !currentNote.content}
                    className="text-indigo-600 font-medium flex items-center gap-2 hover:text-indigo-800 disabled:opacity-50"
                  >
                    <Sparkles className="w-5 h-5" /> {isSummarizing ? 'Summarizing...' : 'Summarize'}
                  </button>
                  <button 
                    onClick={handleQuiz}
                    disabled={isQuizzing || !currentNote.content}
                    className="text-orange-600 font-medium flex items-center gap-2 hover:text-orange-800 disabled:opacity-50"
                  >
                    <HelpCircle className="w-5 h-5" /> {isQuizzing ? 'Generating...' : 'Quiz Me!'}
                  </button>
                  <button 
                    onClick={async () => {
                      if (!currentNote.content) return;
                      const btn = document.getElementById('gen-flash-btn');
                      const originalText = btn.innerHTML;
                      btn.innerHTML = 'Generating...';
                      btn.disabled = true;
                      try {
                        await axios.post('http://localhost:5000/api/ai/generate-flashcards', {
                          title: currentNote.title || 'Untitled Note Flashcards',
                          content: currentNote.content
                        });
                        alert('Flashcards generated successfully! Go to the Flashcards page to study them.');
                      } catch (err) {
                        alert('Failed to generate flashcards.');
                      } finally {
                        btn.innerHTML = originalText;
                        btn.disabled = false;
                      }
                    }}
                    id="gen-flash-btn"
                    disabled={!currentNote.content}
                    className="text-teal-600 font-medium flex items-center gap-2 hover:text-teal-800 disabled:opacity-50"
                  >
                    <Layers className="w-5 h-5" /> Generate Flashcards
                  </button>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setIsAdding(false)}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleSave}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 pb-8">
              {filteredNotes.map((note) => (
                <motion.div 
                  layoutId={note._id}
                  key={note._id}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow group cursor-pointer flex flex-col h-64"
                  onClick={() => { setCurrentNote(note); setIsAdding(true); setQuiz(null); }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-gray-900 text-lg truncate pr-4">{note.title || 'Untitled Note'}</h3>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDelete(note._id); }}
                      className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div 
                    className="prose prose-sm prose-indigo text-gray-500 text-sm overflow-hidden flex-1 max-w-none"
                    dangerouslySetInnerHTML={{ __html: note.content }} 
                  />
                  {note.aiSummary && (
                    <div className="mt-auto pt-4 border-t border-gray-100 flex items-center gap-2 text-xs text-indigo-600 font-medium">
                      <Sparkles className="w-3 h-3" /> Contains AI Summary
                    </div>
                  )}
                </motion.div>
              ))}
              {filteredNotes.length === 0 && (
                <div className="col-span-full py-20 text-center text-gray-400 flex flex-col items-center">
                  <Folder className="w-12 h-12 mb-4 text-gray-300" />
                  <p className="text-lg">No notes in this section.</p>
                  <p className="text-sm">Click "New Note" to create one.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notes;
