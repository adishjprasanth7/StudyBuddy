import React, { useState, useEffect } from 'react';
import { Target, FileText, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import axios from 'axios';

const Dashboard = () => {
  const [stats, setStats] = useState({ notesCount: 0, goalsCount: 0, completedGoals: 0 });
  const [goals, setGoals] = useState([]);
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [notesRes, goalsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/notes'),
          axios.get('http://localhost:5000/api/goals')
        ]);
        
        const allGoals = goalsRes.data;
        const allNotes = notesRes.data;
        
        setGoals(allGoals);
        setNotes(allNotes);
        
        setStats({
          notesCount: allNotes.length,
          goalsCount: allGoals.filter(g => !g.completed).length,
          completedGoals: allGoals.filter(g => g.completed).length,
        });
      } catch (err) {
        console.error("Error fetching dashboard data", err);
      }
    };
    fetchData();
  }, []);

  const statCards = [
    { label: "Pending Goals", value: stats.goalsCount, icon: <Target className="w-6 h-6 text-orange-500" />, bg: "bg-orange-100" },
    { label: "Notes Created", value: stats.notesCount, icon: <FileText className="w-6 h-6 text-blue-500" />, bg: "bg-blue-100" },
    { label: "Goals Completed", value: stats.completedGoals, icon: <CheckCircle className="w-6 h-6 text-green-500" />, bg: "bg-green-100" },
  ];

  const pieData = [
    { name: 'Completed', value: stats.completedGoals },
    { name: 'Pending', value: stats.goalsCount },
  ];
  const COLORS = ['#22c55e', '#f97316'];

  // Mock data for weekly activity
  const barData = [
    { name: 'Mon', activities: 2 },
    { name: 'Tue', activities: 4 },
    { name: 'Wed', activities: 1 },
    { name: 'Thu', activities: 5 },
    { name: 'Fri', activities: 3 },
    { name: 'Sat', activities: 0 },
    { name: 'Sun', activities: stats.notesCount + stats.completedGoals }, // Current day spike
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Welcome back!</h2>
        <p className="text-gray-500 mt-1">Here is an overview of your learning progress.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((stat, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={idx} 
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow"
          >
            <div className={`p-4 rounded-xl ${stat.bg}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
              <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Weekly Activity</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <Tooltip cursor={{fill: '#f9fafb'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="activities" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Goal Completion Rate</h3>
          <div className="h-64 flex justify-center">
            {stats.completedGoals === 0 && stats.goalsCount === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-400">No goals set yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex justify-center gap-6 mt-2">
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-500"></div><span className="text-sm text-gray-600">Completed</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-orange-500"></div><span className="text-sm text-gray-600">Pending</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
