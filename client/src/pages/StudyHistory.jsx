import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { History, Upload, Sparkles, HelpCircle, Layers, MessageSquare, AlertCircle, Calendar } from 'lucide-react';

const StudyHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await api.get('/history');
      setHistory(res.data);
    } catch (err) {
      console.error('Fetch history failed:', err);
      setError('Failed to load activity logs.');
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'upload_note':
        return { icon: Upload, color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/30' };
      case 'generate_summary':
        return { icon: Sparkles, color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/30' };
      case 'extract_topics':
        return { icon: Sparkles, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/30' };
      case 'generate_questions':
      case 'generate_quiz':
        return { icon: HelpCircle, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/30' };
      case 'attempt_quiz':
        return { icon: HelpCircle, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/30' };
      case 'generate_flashcards':
      case 'mark_flashcard_learned':
        return { icon: Layers, color: 'text-pink-500 bg-pink-50 dark:bg-pink-950/40 border border-pink-100 dark:border-pink-900/30' };
      case 'chat_session':
        return { icon: MessageSquare, color: 'text-cyan-500 bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-100 dark:border-cyan-900/30' };
      default:
        return { icon: History, color: 'text-slate-500 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800' };
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-650 dark:bg-red-950/30 dark:text-red-400 border border-red-200 dark:border-red-800/30 flex items-center gap-1.5">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900 min-h-[400px]">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3 mb-6">
          Study Activity Timeline
        </h3>

        {loading ? (
          <div className="space-y-6 pl-4 border-l border-slate-100 dark:border-slate-850">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex gap-4 items-start animate-pulse">
                <div className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-800 shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-2/3" />
                  <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : history.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center h-[300px]">
            <History size={40} className="text-slate-300 dark:text-slate-700 mb-3" />
            <h4 className="font-bold text-slate-800 dark:text-slate-200">No activity logged yet</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
              Interact with the application by creating subjects, uploading notes, running AI analysis, and taking quizzes to populate your timeline.
            </p>
          </div>
        ) : (
          /* Timeline vertical track */
          <div className="relative pl-6 border-l-2 border-slate-100 dark:border-slate-800 space-y-8 ml-3 py-2">
            {history.map((item) => {
              const { icon: Icon, color } = getActivityIcon(item.activityType);
              return (
                <div key={item._id} className="relative flex items-start gap-4 group">
                  {/* Outer Timeline Dot Indicator */}
                  <span className="absolute -left-[38px] top-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-white dark:bg-slate-950 transition-colors z-10">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full ${color}`}>
                      <Icon size={14} />
                    </span>
                  </span>

                  {/* Activity Details Card */}
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-150 leading-relaxed">
                      {item.description}
                    </p>
                    
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Calendar size={12} />
                      <span>
                        {new Date(item.date).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudyHistory;
