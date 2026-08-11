import React, { useState } from 'react';
import { Sparkles, X, Loader2 } from 'lucide-react';
import axios from 'axios';

const PDFViewer = ({ fileUrl, onClose }) => {
  const [inputText, setInputText] = useState('');
  const [summary, setSummary] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);

  const handleSummarize = async () => {
    if (!inputText.trim()) return;
    setIsSummarizing(true);
    setSummary('');
    try {
      const res = await axios.post('http://localhost:5000/api/ai/chat', {
        message: 'Please summarize and explain the following text from my PDF: ' + inputText,
        context: ''
      });
      setSummary(res.data.reply);
    } catch (err) {
      console.error(err);
      alert('Failed to generate summary');
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleSummarizeDocument = async () => {
    setIsSummarizing(true);
    setSummary('');
    try {
      const filename = fileUrl.split('/').pop();
      const res = await axios.post('http://localhost:5000/api/ai/summarize-document', {
        filename: filename
      });
      setSummary(res.data.summary);
    } catch (err) {
      console.error(err);
      alert('Failed to generate full document summary. Make sure the file exists and has text.');
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleGenerateFlashcards = async () => {
    const btn = document.getElementById('gen-doc-flash-btn');
    const originalText = btn.innerHTML;
    btn.innerHTML = 'Generating...';
    btn.disabled = true;
    try {
      const filename = fileUrl.split('/').pop();
      await axios.post('http://localhost:5000/api/ai/generate-document-flashcards', {
        filename: filename,
        title: filename
      });
      alert('Flashcards generated successfully! Go to the Flashcards page to study them.');
    } catch (err) {
      console.error(err);
      alert('Failed to generate flashcards from document.');
    } finally {
      btn.innerHTML = originalText;
      btn.disabled = false;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 md:p-6">
      <div className="bg-white w-full max-w-6xl h-full rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Side: Native PDF Viewer */}
        <div className="flex-1 bg-gray-100 flex flex-col relative overflow-hidden border-r border-gray-200">
          <div className="p-3 bg-white border-b border-gray-200 flex justify-between items-center z-10 shadow-sm">
            <span className="font-semibold text-gray-700 ml-2">Document Viewer</span>
            <button onClick={onClose} className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex-1 w-full h-full bg-gray-200">
            <iframe 
              src={fileUrl} 
              className="w-full h-full border-none"
              title="PDF Viewer"
            />
          </div>
        </div>

        {/* Right Side: AI Assistant Panel */}
        <div className="w-full md:w-96 bg-white flex flex-col h-1/2 md:h-full shrink-0">
          <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" /> AI Summarizer
            </h3>
            <button onClick={onClose} className="hidden md:block p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 flex-1 overflow-y-auto flex flex-col">
            <button
              onClick={handleSummarizeDocument}
              disabled={isSummarizing}
              className="w-full bg-indigo-100 hover:bg-indigo-200 text-indigo-700 font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all mb-3 disabled:opacity-50 border border-indigo-200"
            >
              {isSummarizing ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Reading Document...</>
              ) : (
                <><Sparkles className="w-4 h-4" /> Summarize Entire Document</>
              )}
            </button>

            <button
              id="gen-doc-flash-btn"
              onClick={handleGenerateFlashcards}
              className="w-full bg-teal-50 hover:bg-teal-100 text-teal-700 font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all mb-4 border border-teal-200"
            >
              <Sparkles className="w-4 h-4" /> Generate Flashcards
            </button>
            
            <div className="flex items-center gap-4 mb-4">
              <div className="h-px bg-gray-200 flex-1"></div>
              <span className="text-xs font-medium text-gray-400 uppercase">OR</span>
              <div className="h-px bg-gray-200 flex-1"></div>
            </div>

            <p className="text-xs text-gray-500 mb-2 font-medium">
              Summarize specific text:
            </p>
            
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste text from PDF here..."
              className="w-full h-32 p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none mb-4 text-sm"
            />
            
            <button
              onClick={handleSummarize}
              disabled={isSummarizing || !inputText.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-200 disabled:opacity-50 mb-6"
            >
              {isSummarizing ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</>
              ) : (
                <><Sparkles className="w-4 h-4" /> Summarize & Explain</>
              )}
            </button>

            {summary && (
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex-1 overflow-y-auto">
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2 block">
                  AI Explanation
                </span>
                <div className="prose prose-sm prose-indigo text-indigo-900 leading-relaxed whitespace-pre-wrap">
                  {summary}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PDFViewer;
