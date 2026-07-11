import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Bookmark, Sparkles, FileText, CheckCircle, Brain, Target, BookOpen, AlertCircle } from 'lucide-react';

const Summaries = () => {
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState('');
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [summary, setSummary] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  
  // Tab control
  const [activeTab, setActiveTab] = useState('summary');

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
        fetchSummary(res.data[0]._id);
      }
    } catch (err) {
      console.error('Fetch notes failed:', err);
      setError('Failed to fetch study notes.');
    } finally {
      setLoadingNotes(false);
    }
  };

  const fetchSummary = async (noteId) => {
    setLoadingSummary(true);
    setSummary(null);
    setError('');
    try {
      const res = await api.get(`/summaries/${noteId}`);
      setSummary(res.data);
    } catch (err) {
      // 404 is normal if summary hasn't been generated yet
      if (err.response?.status !== 404) {
        console.error('Fetch summary failed:', err);
        setError('Error retrieving summary details.');
      }
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleNoteSelect = (noteId) => {
    setSelectedNoteId(noteId);
    fetchSummary(noteId);
  };

  const handleGenerate = async () => {
    if (!selectedNoteId) return;
    setGenerating(true);
    setError('');
    try {
      const res = await api.post('/summaries/generate', { noteId: selectedNoteId });
      setSummary(res.data);
    } catch (err) {
      console.error('Generate summary failed:', err);
      setError(err.response?.data?.message || 'Gemini summary generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const tabs = [
    { id: 'summary', label: 'Summary', icon: Bookmark },
    { id: 'detailed', label: 'Detailed', icon: FileText },
    { id: 'outcomes', label: 'Outcomes', icon: Target },
    { id: 'concepts', label: 'Concepts', icon: Brain },
    { id: 'definitions', label: 'Definitions', icon: BookOpen },
    { id: 'exampoints', label: 'Exam Points', icon: CheckCircle }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Sidebar List (1/4) */}
      <div className="lg:col-span-1 space-y-4">
        <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900">
          <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-3 px-2">Select Study Note</h4>
          {loadingNotes ? (
            <div className="space-y-2">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-10 rounded-lg bg-slate-50 dark:bg-slate-800/50 animate-pulse" />
              ))}
            </div>
          ) : notes.length === 0 ? (
            <p className="text-sm text-slate-500 p-2">Please upload notes first.</p>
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

      {/* Main Content Area (3/4) */}
      <div className="lg:col-span-3">
        {selectedNoteId ? (
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900 min-h-[500px] flex flex-col justify-between">
            {loadingSummary ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Fetching summary details...</p>
              </div>
            ) : summary ? (
              <div className="flex flex-col flex-1">
                {/* Tabs Header */}
                <div className="flex flex-wrap gap-1 border-b border-slate-100 dark:border-slate-800 pb-3 mb-6">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                          activeTab === tab.id
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                            : 'text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Icon size={16} />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Tab content */}
                <div className="flex-1 text-slate-700 dark:text-slate-300">
                  {error && (
                    <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
                      {error}
                    </div>
                  )}

                  {activeTab === 'summary' && (
                    <div className="space-y-6">
                      <div className="border-l-4 border-blue-500 pl-4 bg-blue-50/30 dark:bg-blue-950/10 p-4 rounded-r-xl">
                        <h4 className="font-bold text-slate-950 dark:text-slate-50 mb-1">TL;DR Short Summary</h4>
                        <p className="text-sm italic font-medium">{summary.shortSummary}</p>
                      </div>
                      <div className="prose dark:prose-invert max-w-none">
                        <h4 className="font-bold text-slate-900 dark:text-slate-100 text-base mb-2">Overview</h4>
                        <p className="leading-relaxed whitespace-pre-line">{summary.summary}</p>
                      </div>
                    </div>
                  )}

                  {activeTab === 'detailed' && (
                    <div className="prose dark:prose-invert max-w-none leading-relaxed whitespace-pre-line">
                      {summary.detailedSummary}
                    </div>
                  )}

                  {activeTab === 'outcomes' && (
                    <div className="space-y-3">
                      <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-2">Expected Learning Outcomes</h4>
                      {summary.learningOutcomes?.map((outcome, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-sm">
                          <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                            {idx + 1}
                          </span>
                          <span>{outcome}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'concepts' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {summary.keyConcepts?.map((concept, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl border border-slate-100 bg-slate-50/30 dark:border-slate-800 dark:bg-slate-900/40"
                        >
                          <span className="text-xs text-blue-500 font-bold tracking-wide uppercase">Concept {idx + 1}</span>
                          <h5 className="font-bold text-slate-850 dark:text-slate-200 mt-1">{concept}</h5>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'definitions' && (
                    <div className="space-y-4">
                      {summary.importantDefinitions?.length === 0 ? (
                        <p className="text-sm text-slate-500 italic">No specific definitions extracted.</p>
                      ) : (
                        summary.importantDefinitions.map((def, idx) => (
                          <div key={idx} className="border-b border-slate-100 dark:border-slate-800/60 pb-3">
                            <span className="font-bold text-blue-600 dark:text-blue-400">{def.term}</span>
                            <p className="text-sm mt-1">{def.definition}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {activeTab === 'exampoints' && (
                    <div className="space-y-3">
                      <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-2">Key Topics for Exam Preparation</h4>
                      {summary.examPoints?.map((point, idx) => (
                        <div key={idx} className="flex items-start gap-3 bg-indigo-50/20 dark:bg-slate-800/30 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                          <CheckCircle size={16} className="text-indigo-500 mt-0.5 shrink-0" />
                          <span className="text-sm font-medium">{point}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center text-center p-8">
                <Brain size={48} className="text-slate-350 dark:text-slate-700 mb-4" />
                <h3 className="text-lg font-bold text-slate-850 dark:text-slate-200">No Summary Generated Yet</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
                  Let Gemini analyze your note content to extract summaries, concepts, outcomes, and definitions.
                </p>
                <button
                  onClick={handleGenerate}
                  disabled={generating}
                  className="mt-6 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-lg shadow-blue-500/20"
                >
                  {generating ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                      <span>Analyzing note content...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      <span>Generate AI Summary</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900 min-h-[400px] flex flex-col justify-center items-center">
            <Bookmark size={40} className="text-slate-300 dark:text-slate-700 mb-4" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No note selected</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Select or upload a note to begin generating structured summaries.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Summaries;
