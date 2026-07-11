import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  AreaChart,
  Area,
  CartesianGrid,
  Legend
} from 'recharts';
import {
  BookOpen,
  FileText,
  FileQuestion,
  Layers,
  Sparkles,
  TrendingUp,
  Clock,
  MessageSquare,
  AlertCircle
} from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard');
      setData(res.data);
      setError('');
    } catch (err) {
      console.error('Fetch dashboard details failed:', err);
      setError('Failed to fetch dashboard statistics. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Stats placeholder */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 bg-white border border-slate-100 dark:border-slate-800 dark:bg-slate-900 rounded-2xl animate-pulse" />
          ))}
        </div>

        {/* Charts placeholder */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-white border border-slate-100 dark:border-slate-800 dark:bg-slate-900 rounded-2xl animate-pulse" />
          <div className="h-80 bg-white border border-slate-100 dark:border-slate-800 dark:bg-slate-900 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900/30 dark:bg-red-950/20 text-center flex flex-col items-center justify-center min-h-[300px]">
        <AlertCircle className="text-red-500 mb-3" size={36} />
        <h3 className="text-lg font-bold text-red-700 dark:text-red-400">Connection Error</h3>
        <p className="text-sm text-slate-650 dark:text-slate-300 mt-1 max-w-sm">
          {error}
        </p>
        <button
          onClick={fetchDashboardData}
          className="mt-6 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const { stats, recent, analytics } = data;

  const statCards = [
    { title: 'Total Subjects', value: stats.totalSubjects, icon: BookOpen, color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/40 border border-blue-100/35 dark:border-blue-905/30' },
    { title: 'Notes Uploaded', value: stats.totalNotes, icon: FileText, color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/40 border border-purple-100/35 dark:border-purple-905/30' },
    { title: 'Quizzes Generated', value: stats.totalQuizzes, icon: FileQuestion, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100/35 dark:border-emerald-905/30' },
    { title: 'Flashcards Created', value: stats.totalFlashcards, icon: Layers, color: 'text-pink-500 bg-pink-50 dark:bg-pink-950/40 border border-pink-100/35 dark:border-pink-905/30' }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* 1. Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className="flex items-center gap-4 rounded-2xl bg-white p-5 border border-slate-100 dark:border-slate-800 dark:bg-slate-900 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${card.color}`}>
                <Icon size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{card.title}</p>
                <h4 className="text-2xl font-black text-slate-850 dark:text-slate-100 mt-0.5">{card.value}</h4>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Charts Section (Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* A. Notes Uploaded Per Subject */}
        <div className="rounded-2xl bg-white p-5 border border-slate-100 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-850 dark:text-slate-100 text-sm flex items-center gap-1.5">
            <TrendingUp size={16} className="text-blue-500" />
            <span>Notes Per Subject</span>
          </h4>
          <div className="h-64 text-xs">
            {analytics.notesPerSubject.length === 0 ? (
              <div className="flex h-full items-center justify-center text-slate-400 italic">No notes uploaded.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.notesPerSubject}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="subjectCode" tickLine={false} />
                  <YAxis tickLine={false} />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar dataKey="notesCount" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* B. Quiz Scores Trend */}
        <div className="rounded-2xl bg-white p-5 border border-slate-100 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-850 dark:text-slate-100 text-sm flex items-center gap-1.5">
            <TrendingUp size={16} className="text-emerald-500" />
            <span>Quiz Performance Trend (%)</span>
          </h4>
          <div className="h-64 text-xs">
            {analytics.quizScoresTrend.length === 0 ? (
              <div className="flex h-full items-center justify-center text-slate-400 italic">No quiz attempts yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.quizScoresTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" tickLine={false} />
                  <YAxis domain={[0, 100]} tickLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="percentage" stroke="#10b981" strokeWidth={3} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* C. Flashcards Learned */}
        <div className="rounded-2xl bg-white p-5 border border-slate-100 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-850 dark:text-slate-100 text-sm flex items-center gap-1.5">
            <TrendingUp size={16} className="text-pink-500" />
            <span>Flashcards Progress</span>
          </h4>
          <div className="h-64 text-xs">
            {analytics.flashcardsLearned.length === 0 ? (
              <div className="flex h-full items-center justify-center text-slate-400 italic">No flashcards saved.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.flashcardsLearned}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="subjectCode" tickLine={false} />
                  <YAxis tickLine={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="learned" name="Learned" fill="#ec4899" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="total" name="Total" fill="#fbcfe8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* D. Study Activity Trend */}
        <div className="rounded-2xl bg-white p-5 border border-slate-100 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-850 dark:text-slate-100 text-sm flex items-center gap-1.5">
            <TrendingUp size={16} className="text-indigo-500" />
            <span>Weekly Study Activity Trend</span>
          </h4>
          <div className="h-64 text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.activityTrend}>
                <defs>
                  <linearGradient id="colorActivities" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" tickLine={false} />
                <YAxis tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="activities" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorActivities)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Recent Activity Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recently Uploaded Notes */}
        <div className="rounded-2xl bg-white p-5 border border-slate-100 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-850 dark:text-slate-100 text-sm border-b border-slate-50 dark:border-slate-800 pb-2 flex items-center gap-1.5">
            <Clock size={15} className="text-slate-400" />
            <span>Recent Notes</span>
          </h4>
          {recent.notes.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No notes uploaded recently.</p>
          ) : (
            <div className="space-y-3">
              {recent.notes.map((note) => (
                <div key={note._id} className="flex items-center justify-between text-xs gap-3">
                  <div className="overflow-hidden">
                    <p className="font-bold text-slate-700 dark:text-slate-350 truncate">{note.noteTitle}</p>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">{note.subject?.subjectCode}</span>
                  </div>
                  <span className="shrink-0 text-slate-400">{new Date(note.uploadDate).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Quiz Attempts */}
        <div className="rounded-2xl bg-white p-5 border border-slate-100 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-850 dark:text-slate-100 text-sm border-b border-slate-50 dark:border-slate-800 pb-2 flex items-center gap-1.5">
            <Clock size={15} className="text-slate-400" />
            <span>Recent Quiz Scores</span>
          </h4>
          {recent.quizAttempts.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No quizzes taken recently.</p>
          ) : (
            <div className="space-y-3">
              {recent.quizAttempts.map((attempt) => (
                <div key={attempt._id} className="flex items-center justify-between text-xs gap-3">
                  <div className="overflow-hidden">
                    <p className="font-bold text-slate-700 dark:text-slate-350 truncate">{attempt.quiz?.title}</p>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">{attempt.subject?.subjectCode}</span>
                  </div>
                  <span className="shrink-0 font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-1.5 py-0.5 rounded">
                    {attempt.score}/{attempt.totalQuestions}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent AI Chats */}
        <div className="rounded-2xl bg-white p-5 border border-slate-100 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-850 dark:text-slate-100 text-sm border-b border-slate-50 dark:border-slate-800 pb-2 flex items-center gap-1.5">
            <Clock size={15} className="text-slate-400" />
            <span>Recent AI Chats</span>
          </h4>
          {recent.chats.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No chat sessions recently.</p>
          ) : (
            <div className="space-y-3">
              {recent.chats.map((chat) => (
                <div key={chat._id} className="flex flex-col gap-1 text-xs">
                  <div className="flex items-center justify-between font-bold text-slate-700 dark:text-slate-350">
                    <span className="truncate max-w-[70%]">Q: {chat.message}</span>
                    <span className="text-[9px] text-slate-400 font-normal shrink-0">
                      {new Date(chat.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 italic">
                    AI: {chat.response}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
