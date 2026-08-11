import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { BookOpen, Target, FileText, LayoutDashboard, Layers, LogOut } from 'lucide-react';
import { useContext } from 'react';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Dashboard from './pages/Dashboard';
import Notes from './pages/Notes';
import Materials from './pages/Materials';
import Goals from './pages/Goals';
import Flashcards from './pages/Flashcards';
import Login from './pages/Login';
import Register from './pages/Register';
import AIAssistantWidget from './components/AIAssistantWidget';
import PomodoroTimer from './components/PomodoroTimer';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="h-screen flex items-center justify-center bg-gray-50 text-gray-500">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

const MainLayout = () => {
  const { user, logout } = useContext(AuthContext);

  if (!user) return null;

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 w-full">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col justify-between shrink-0">
        <div>
          <div className="h-16 flex items-center px-6 border-b border-gray-200">
            <h1 className="text-xl font-bold text-indigo-600 flex items-center gap-2">
              <BookOpen className="w-6 h-6" /> StudyBuddy
            </h1>
          </div>
          
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-semibold truncate text-gray-800">{user.name}</span>
            </div>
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
        <div className="p-4 flex flex-col gap-4">
          <PomodoroTimer />
          <button 
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors w-full font-medium"
          >
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-8 md:hidden justify-between">
          <h1 className="text-xl font-bold text-indigo-600">StudyBuddy</h1>
          <button onClick={logout} className="text-red-600 p-2"><LogOut className="w-5 h-5" /></button>
        </header>
        
        <div className="p-8 pb-32">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/materials" element={<Materials />} />
            <Route path="/flashcards" element={<Flashcards />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
        
        {/* Global Floating AI Assistant Widget */}
        <AIAssistantWidget />
      </main>
    </div>
  );
};

const AuthRouter = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return <div className="h-screen flex items-center justify-center bg-gray-50 text-gray-500">Loading...</div>;
  }

  return (
    <Router>
      {!user ? (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      ) : (
        <MainLayout />
      )}
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <AuthRouter />
    </AuthProvider>
  );
}

export default App;
