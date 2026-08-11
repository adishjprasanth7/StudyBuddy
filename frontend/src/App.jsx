import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { BookOpen, Target, FileText, LayoutDashboard, Layers } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Notes from './pages/Notes';
import Materials from './pages/Materials';
import Goals from './pages/Goals';
import Flashcards from './pages/Flashcards';
import AIAssistantWidget from './components/AIAssistantWidget';
import PomodoroTimer from './components/PomodoroTimer';

function App() {
  return (
    <Router>
      <div className="flex h-screen bg-gray-50 text-gray-900">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col justify-between">
          <div>
            <div className="h-16 flex items-center px-6 border-b border-gray-200">
              <h1 className="text-xl font-bold text-indigo-600 flex items-center gap-2">
                <BookOpen className="w-6 h-6" /> StudyBuddy
              </h1>
            </div>
            <nav className="p-4 space-y-2">
              <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-indigo-50 text-gray-700 hover:text-indigo-600 transition-colors">
                <LayoutDashboard className="w-5 h-5" /> Dashboard
              </Link>
              <Link to="/notes" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-indigo-50 text-gray-700 hover:text-indigo-600 transition-colors">
                <FileText className="w-5 h-5" /> Notes
              </Link>
              <Link to="/materials" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-indigo-50 text-gray-700 hover:text-indigo-600 transition-colors">
                <BookOpen className="w-5 h-5" /> Materials
              </Link>
              <Link to="/flashcards" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-indigo-50 text-gray-700 hover:text-indigo-600 transition-colors">
                <Layers className="w-5 h-5" /> Flashcards
              </Link>
              <Link to="/goals" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-indigo-50 text-gray-700 hover:text-indigo-600 transition-colors">
                <Target className="w-5 h-5" /> Goals
              </Link>
            </nav>
          </div>
          <div className="p-4">
            <PomodoroTimer />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto relative">
          <header className="h-16 bg-white border-b border-gray-200 flex items-center px-8 md:hidden">
            <h1 className="text-xl font-bold text-indigo-600">StudyBuddy</h1>
          </header>
          
          <div className="p-8 pb-32">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/notes" element={<Notes />} />
              <Route path="/materials" element={<Materials />} />
              <Route path="/flashcards" element={<Flashcards />} />
              <Route path="/goals" element={<Goals />} />
            </Routes>
          </div>
          
          {/* Global Floating AI Assistant Widget */}
          <AIAssistantWidget />
        </main>
      </div>
    </Router>
  );
}

export default App;
