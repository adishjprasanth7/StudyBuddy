import React, { useState, useEffect } from 'react';
import { Target, CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/goals');
      setGoals(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title) return;

    try {
      await axios.post('http://localhost:5000/api/goals', { title, deadline });
      setTitle('');
      setDeadline('');
      fetchGoals();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleComplete = async (goal) => {
    try {
      await axios.put(`http://localhost:5000/api/goals/${goal._id}`, { completed: !goal.completed });
      fetchGoals();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/goals/${id}`);
      fetchGoals();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Study Goals</h2>
        <p className="text-gray-500 mt-1">Set targets and track your accomplishments.</p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <form onSubmit={handleAdd} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-gray-700 mb-1">Goal</label>
            <input 
              type="text" 
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
              placeholder="e.g. Read Chapter 1-3" 
            />
          </div>
          <div className="w-full md:w-48">
            <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
            <input 
              type="date" 
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
            />
          </div>
          <button 
            type="submit" 
            className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-5 h-5" /> Add Goal
          </button>
        </form>
      </div>

      <div className="space-y-3">
        {goals.map((goal) => (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            key={goal._id}
            className={`bg-white rounded-xl p-4 shadow-sm border ${goal.completed ? 'border-green-100 bg-green-50/30' : 'border-gray-100'} flex items-center justify-between group transition-colors`}
          >
            <div className="flex items-center gap-4 cursor-pointer" onClick={() => toggleComplete(goal)}>
              {goal.completed ? (
                <CheckCircle2 className="w-6 h-6 text-green-500" />
              ) : (
                <Circle className="w-6 h-6 text-gray-300 group-hover:text-indigo-400 transition-colors" />
              )}
              <div>
                <h4 className={`font-medium ${goal.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                  {goal.title}
                </h4>
                {goal.deadline && (
                  <p className="text-xs text-gray-500 mt-0.5">Due: {new Date(goal.deadline).toLocaleDateString()}</p>
                )}
              </div>
            </div>
            <button 
              onClick={() => handleDelete(goal._id)}
              className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Goals;
