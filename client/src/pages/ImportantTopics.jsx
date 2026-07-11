import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Sparkles, FileText, AlertCircle, Bookmark, Compass, Key, HelpCircle, Code } from 'lucide-react';

const ImportantTopics = () => {
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState('');
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [topics, setTopics] = useState(null);
  const [loadingTopics, setLoadingTopics] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState('');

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
        fetchTopics(res.data[0]._id);
      }
    } catch (err) {
      console.error('Fetch notes failed:', err);
      setError('Failed to fetch notes repository.');
    } finally {
      setLoadingNotes(false);
    }
  };

  const fetchTopics = async (noteId) => {
    setLoadingTopics(true);
    setTopics(null);
    setError('');
    try {
      const res = await api.get(`/topics/${noteId}`);
      setTopics(res.data);
    } catch (err) {
      if (err.response?.status !== 404) {
        console.error('Fetch topics failed:', err);
        setError('Error retrieving extracted topics.');
      }
    } finally {
      setLoadingTopics(false);
    }
  };

  const handleNoteSelect = (noteId) => {
    setSelectedNoteId(noteId);
    fetchTopics(noteId);
  };

  const handleExtract = async () => {
    if (!selectedNoteId) return;
    setExtracting(true);
    setError('');
    try {
      const res = await api.post('/topics/extract', { noteId: selectedNoteId });
      setTopics(res.data);
    } catch (err) {
      console.error('Extract topics failed:', err);
      setError(err.response?.data?.message || 'Failed to extract topics with Gemini.');
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Sidebar Selector (1/4) */}
      <div className="lg:col-span-1">
        <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900">
          <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-3 px-2">Select Study Note</h4>
          {loadingNotes ? (
            <div className="space-y-2">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-10 rounded-lg bg-slate-50 dark:bg-slate-800/50 animate-pulse" />
              ))}
            </div>
          ) : notes.length === 0 ? (
            <p className="text-sm text-slate-505 p-2">Please upload notes first.</p>
          ) : (
            <div className="space-y-1">
              {notes.map((note) => (
                <button
                  key={note._id}
                  onClick={() => handleNoteSelect(note._id)}
                  className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-all ${
                    selectedNoteId === note._id
                      ? 'bg-blue-50 text-blue-600 font-semibold dark:bg-blue-500/10 dark:text-blue-400'
                      : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <span className="shrink-0 rounded bg-slate-200/60 dark:bg-slate-850 px-1 text-[10px] uppercase font-bold text-slate-600 dark:text-slate-300">
                    {note.fileType}
                  </span>
                  <span className="truncate">{note.noteTitle}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Board (3/4) */}
      <div className="lg:col-span-3">
        {selectedNoteId ? (
          <div className="min-h-[500px] flex flex-col">
            {loadingTopics ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-slate-100 dark:border-slate-800 dark:bg-slate-900 p-6">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
                <p className="text-sm text-slate-505 dark:text-slate-400 font-medium">Extracting key concepts...</p>
              </div>
            ) : topics ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Important Topics Card */}
                <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-3 mb-4">
                    <Compass className="text-blue-500" size={20} />
                    <h4 className="font-bold text-slate-850 dark:text-slate-100">Important Topics</h4>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {topics.importantTopics?.map((topic, i) => (
                      <span
                        key={i}
                        className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-100/20"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Keywords Card */}
                <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-3 mb-4">
                    <Key className="text-amber-500" size={20} />
                    <h4 className="font-bold text-slate-850 dark:text-slate-100">Keywords</h4>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {topics.keywords?.map((word, i) => (
                      <span
                        key={i}
                        className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-100/20"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Formulas / Equations Card */}
                <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-3 mb-4">
                    <Code className="text-emerald-500" size={20} />
                    <h4 className="font-bold text-slate-850 dark:text-slate-100">Formulas & Rules</h4>
                  </div>
                  {topics.formulas?.length === 0 ? (
                    <p className="text-sm text-slate-500 italic">No formulas detected in this material.</p>
                  ) : (
                    <div className="space-y-2">
                      {topics.formulas?.map((formula, i) => (
                        <div
                          key={i}
                          className="rounded-lg bg-slate-50/50 p-2.5 font-mono text-xs text-slate-800 dark:bg-slate-800/40 dark:text-slate-200 border border-slate-100 dark:border-slate-800"
                        >
                          {formula}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Frequently Asked Concepts */}
                <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-3 mb-4">
                    <HelpCircle className="text-indigo-500" size={20} />
                    <h4 className="font-bold text-slate-850 dark:text-slate-100">Exam Concepts</h4>
                  </div>
                  <ul className="space-y-2">
                    {topics.frequentlyAskedConcepts?.map((concept, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500"></span>
                        <span>{concept}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Definitions (Full Width card) */}
                <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900 md:col-span-2">
                  <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-3 mb-4">
                    <FileText className="text-purple-500" size={20} />
                    <h4 className="font-bold text-slate-850 dark:text-slate-100">Key Definitions</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {topics.definitions?.length === 0 ? (
                      <p className="text-sm text-slate-500 italic col-span-2">No key definitions found.</p>
                    ) : (
                      topics.definitions.map((def, i) => (
                        <div key={i} className="p-3 bg-slate-50/50 dark:bg-slate-800/20 rounded-xl border border-slate-100 dark:border-slate-800">
                          <span className="font-bold text-sm text-purple-600 dark:text-purple-400">{def.term}</span>
                          <p className="text-xs text-slate-600 dark:text-slate-350 mt-1">{def.definition}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center text-center p-8 bg-white rounded-2xl border border-slate-100 dark:border-slate-800 dark:bg-slate-900 min-h-[400px]">
                <Sparkles size={48} className="text-slate-350 dark:text-slate-700 mb-4" />
                <h3 className="text-lg font-bold text-slate-850 dark:text-slate-200">Extract Important Concepts</h3>
                <p className="text-sm text-slate-505 dark:text-slate-400 mt-1 max-w-sm">
                  Run our AI parsing engine on your notes to extract key terms, formulas, topics, and definitions.
                </p>
                {error && (
                  <div className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-600 dark:bg-red-950/30 dark:text-red-400">
                    {error}
                  </div>
                )}
                <button
                  onClick={handleExtract}
                  disabled={extracting}
                  className="mt-6 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-lg shadow-blue-500/20"
                >
                  {extracting ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                      <span>Extracting topics...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      <span>Extract Topics & Keywords</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900 min-h-[400px] flex flex-col justify-center items-center">
            <Sparkles size={40} className="text-slate-300 dark:text-slate-700 mb-4 animate-pulse" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No note selected</h3>
            <p className="text-sm text-slate-505 dark:text-slate-400 mt-1">
              Select or upload a note to begin key concepts extraction.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImportantTopics;
