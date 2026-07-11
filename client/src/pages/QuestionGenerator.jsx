import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { HelpCircle, Brain, Sparkles, BookOpen, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';

const QuestionGenerator = () => {
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState('');
  const [loadingNotes, setLoadingNotes] = useState(true);
  
  // Generation Options
  const [difficulty, setDifficulty] = useState('medium');
  const [type, setType] = useState('mcq');
  
  const [questions, setQuestions] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [fetchingExisting, setFetchingExisting] = useState(false);
  const [error, setError] = useState('');
  
  // Toggle answer states
  const [revealedAnswers, setRevealedAnswers] = useState({});

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    setLoadingNotes(true);
    try {
      const res = await api.get('/notes');
      setNotes(res.data);
      if (res.data.length > 0) {
        setSelectedNoteId(res.data[0]._id);
        fetchExistingQuestions(res.data[0]._id);
      }
    } catch (err) {
      console.error('Fetch notes failed:', err);
      setError('Failed to fetch notes repository.');
    } finally {
      setLoadingNotes(false);
    }
  };

  const fetchExistingQuestions = async (noteId) => {
    setFetchingExisting(true);
    setQuestions([]);
    setError('');
    try {
      const res = await api.get(`/questions/${noteId}`);
      setQuestions(res.data);
    } catch (err) {
      console.error('Fetch questions failed:', err);
    } finally {
      setFetchingExisting(false);
    }
  };

  const handleNoteChange = (e) => {
    const noteId = e.target.value;
    setSelectedNoteId(noteId);
    if (noteId) {
      fetchExistingQuestions(noteId);
    } else {
      setQuestions([]);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedNoteId) return;

    setGenerating(true);
    setError('');
    setQuestions([]);
    setRevealedAnswers({});

    try {
      const res = await api.post('/questions/generate', {
        noteId: selectedNoteId,
        difficulty,
        type
      });
      setQuestions(res.data);
    } catch (err) {
      console.error('Generate questions failed:', err);
      setError(err.response?.data?.message || 'Failed to generate questions using Gemini.');
    } finally {
      setGenerating(false);
    }
  };

  const toggleRevealAnswer = (idx) => {
    setRevealedAnswers((prev) => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Configuration Column (1/3) */}
      <div className="lg:col-span-1">
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900 sticky top-20">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/50 pb-4 mb-4">
            <div className="rounded-lg bg-blue-50 dark:bg-blue-950/50 p-1.5 text-blue-500">
              <Brain size={18} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">AI Generator Setup</h3>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3.5 text-xs text-red-600 dark:bg-red-950/30 dark:text-red-400 flex items-start gap-2 border border-red-200 dark:border-red-800/30">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Select Study Note
              </label>
              {loadingNotes ? (
                <div className="h-10 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse mt-1" />
              ) : (
                <select
                  required
                  value={selectedNoteId}
                  onChange={handleNoteChange}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-950 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-500"
                >
                  <option value="">-- Choose Note --</option>
                  {notes.map((note) => (
                    <option key={note._id} value={note._id}>
                      [{note.subject?.subjectCode}] {note.noteTitle}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Difficulty Level
              </label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {['easy', 'medium', 'hard'].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`rounded-lg py-2 text-xs font-bold capitalize transition-all border ${
                      difficulty === level
                        ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20'
                        : 'bg-slate-50 border-slate-200 text-slate-650 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Question Type
              </label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {[
                  { id: 'mcq', label: 'MCQ' },
                  { id: 'short', label: 'Short' },
                  { id: 'long', label: 'Long' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setType(item.id)}
                    className={`rounded-lg py-2 text-xs font-bold transition-all border ${
                      type === item.id
                        ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20'
                        : 'bg-slate-50 border-slate-200 text-slate-650 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={generating || !selectedNoteId}
              className="flex w-full justify-center items-center gap-2 rounded-lg bg-blue-600 py-2.5 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {generating ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  <span>Generating 5 Questions...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Generate Questions</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Questions List (2/3) */}
      <div className="lg:col-span-2 space-y-4">
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900 min-h-[400px]">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center justify-between">
            <span>Practice Questions</span>
            {questions.length > 0 && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300 font-normal">
                {questions.length} Questions Loaded
              </span>
            )}
          </h3>

          {generating || fetchingExisting ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-28 rounded-xl bg-slate-50 dark:bg-slate-800/40 animate-pulse border border-slate-100 dark:border-slate-800" />
              ))}
            </div>
          ) : questions.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center h-[300px]">
              <HelpCircle size={40} className="text-slate-300 dark:text-slate-700 mb-3" />
              <h4 className="font-bold text-slate-850 dark:text-slate-200">No questions generated yet</h4>
              <p className="text-sm text-slate-505 dark:text-slate-400 mt-1 max-w-xs">
                Select a note on the left and set your preferred difficulty level and type to generate practice questions.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {questions.map((q, idx) => (
                <div
                  key={q._id || idx}
                  className="rounded-xl border border-slate-150 p-5 bg-slate-50/20 dark:border-slate-800 dark:bg-slate-900/40 space-y-4 animate-fade-in"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                      {idx + 1}
                    </span>
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-850 dark:text-slate-100">{q.question}</p>
                      <div className="flex gap-2 text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                        <span className="text-blue-500">{q.difficulty}</span>
                        <span>•</span>
                        <span className="text-indigo-500">{q.type}</span>
                      </div>
                    </div>
                  </div>

                  {/* Options (if MCQ) */}
                  {q.options && q.options.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-9">
                      {q.options.map((option, oIdx) => (
                        <div
                          key={oIdx}
                          className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                        >
                          <span className="font-bold text-slate-450 mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                          {option}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Answer and Explanation Toggle */}
                  <div className="pl-9 border-t border-slate-100 dark:border-slate-800/60 pt-4">
                    <button
                      onClick={() => toggleRevealAnswer(idx)}
                      className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-500 dark:text-blue-400 transition-colors"
                    >
                      {revealedAnswers[idx] ? (
                        <>
                          Hide Answer <ChevronUp size={14} />
                        </>
                      ) : (
                        <>
                          Reveal Answer & Explanation <ChevronDown size={14} />
                        </>
                      )}
                    </button>

                    {revealedAnswers[idx] && (
                      <div className="mt-3 space-y-2 rounded-xl bg-blue-50/20 p-4 border border-blue-100/20 text-xs text-slate-700 dark:bg-blue-950/10 dark:text-slate-300 animate-fade-in">
                        <div>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">Correct Answer:</span>
                          <p className="mt-0.5 font-semibold">{q.answer}</p>
                        </div>
                        <div className="border-t border-slate-200/50 dark:border-slate-800 pt-2">
                          <span className="font-bold text-blue-600 dark:text-blue-400">Explanation:</span>
                          <p className="mt-0.5 leading-relaxed">{q.explanation}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuestionGenerator;
