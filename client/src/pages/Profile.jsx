import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { User, Mail, BookOpen, FileText, CheckCircle, ShieldAlert, Sparkles } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const [dbRes, subRes] = await Promise.all([
        api.get('/dashboard'),
        api.get('/subjects')
      ]);
      setStats(dbRes.data.stats);
      setSubjects(subRes.data);
    } catch (err) {
      console.error('Fetch profile stats error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Student Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white shadow-lg shadow-blue-500/20 relative overflow-hidden">
        {/* Subtle glowing elements */}
        <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute right-1/4 -top-10 h-32 w-32 rounded-full bg-white/5 blur-xl" />

        <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md text-white font-extrabold text-3xl border border-white/20">
            {user?.fullName?.charAt(0).toUpperCase() || 'S'}
          </div>
          <div className="text-center sm:text-left space-y-1">
            <h3 className="text-2xl font-extrabold tracking-tight">{user?.fullName}</h3>
            <p className="text-blue-100/90 text-sm flex items-center justify-center sm:justify-start gap-1.5 font-medium">
              <Mail size={14} />
              {user?.email}
            </p>
            <div className="flex items-center justify-center sm:justify-start gap-1.5 mt-2">
              <span className="rounded bg-white/20 px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase">
                Student Account
              </span>
              <span className="rounded bg-indigo-500/50 px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase">
                AI Active
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid splits */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left column: stats metrics cards */}
        <div className="md:col-span-1 space-y-4">
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900">
            <h4 className="font-bold text-slate-850 dark:text-slate-100 border-b border-slate-50 dark:border-slate-800 pb-3 mb-4 flex items-center gap-2">
              <User size={16} />
              <span>Workspace Stats</span>
            </h4>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-12 bg-slate-50 dark:bg-slate-800 rounded animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-4 text-sm">
                <div className="flex justify-between items-center py-1.5 border-b border-slate-50 dark:border-slate-850">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Total Courses</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{stats?.totalSubjects || 0}</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-50 dark:border-slate-850">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Uploaded Notes</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{stats?.totalNotes || 0}</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-50 dark:border-slate-850">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Practice Quizzes</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{stats?.totalQuizzes || 0}</span>
                </div>
                <div className="flex justify-between items-center py-1.5">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Concepts Flashcards</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{stats?.totalFlashcards || 0}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right column: enrolled courses list */}
        <div className="md:col-span-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900 min-h-[250px]">
            <h4 className="font-bold text-slate-850 dark:text-slate-100 border-b border-slate-50 dark:border-slate-800 pb-3 mb-4 flex items-center gap-2">
              <BookOpen size={16} />
              <span>Registered Courses</span>
            </h4>

            {loading ? (
              <div className="space-y-3">
                {[1, 2].map((n) => (
                  <div key={n} className="h-16 bg-slate-50 dark:bg-slate-800 rounded animate-pulse" />
                ))}
              </div>
            ) : subjects.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-sm">
                No subjects registered. Go to the Subjects page to register!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {subjects.map((sub) => (
                  <div
                    key={sub._id}
                    className="p-4 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 flex gap-3 items-start"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 font-bold text-xs uppercase">
                      {sub.subjectCode.substring(0, 2)}
                    </span>
                    <div className="overflow-hidden">
                      <h5 className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">{sub.subjectName}</h5>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">{sub.subjectCode}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
