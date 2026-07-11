import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Layers, Sparkles, Check, ChevronLeft, ChevronRight, AlertCircle, RefreshCw } from 'lucide-react';

const Flashcards = () => {
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState('');
  const [loadingNotes, setLoadingNotes] = useState(true);
  
  const [cards, setCards] = useState([]);
  const [loadingCards, setLoadingCards] = useState(false);
  const [generating, setGenerating] = useState(false);
  
  // Active states
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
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
        fetchFlashcards(res.data[0]._id);
      }
    } catch (err) {
      console.error('Fetch notes failed:', err);
      setError('Failed to fetch study notes.');
    } finally {
      setLoadingNotes(false);
    }
  };

  const fetchFlashcards = async (noteId) => {
    setLoadingCards(true);
    setCards([]);
    setError('');
    setCurrentIdx(0);
    setFlipped(false);
    try {
      const res = await api.get(`/flashcards/note/${noteId}`);
      setCards(res.data);
    } catch (err) {
      console.error('Fetch flashcards failed:', err);
    } finally {
      setLoadingCards(false);
    }
  };

  const handleNoteChange = (e) => {
    const noteId = e.target.value;
    setSelectedNoteId(noteId);
    if (noteId) {
      fetchFlashcards(noteId);
    } else {
      setCards([]);
    }
  };

  const handleGenerate = async () => {
    if (!selectedNoteId) return;

    setGenerating(true);
    setError('');
    
    try {
      const res = await api.post('/flashcards/generate', { noteId: selectedNoteId });
      setCards(res.data);
      setCurrentIdx(0);
      setFlipped(false);
    } catch (err) {
      console.error('Generate flashcards failed:', err);
      setError(err.response?.data?.message || 'Failed to generate flashcards.');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleLearned = async () => {
    if (cards.length === 0) return;
    const card = cards[currentIdx];
    const originalLearned = card.learned;
    
    try {
      // Optimistic update
      const updatedCards = [...cards];
      updatedCards[currentIdx] = { ...card, learned: !originalLearned };
      setCards(updatedCards);

      await api.put(`/flashcards/${card._id}/learned`, {
        learned: !originalLearned
      });
    } catch (err) {
      console.error('Mark learned failed:', err);
      // Rollback
      const updatedCards = [...cards];
      updatedCards[currentIdx] = { ...card, learned: originalLearned };
      setCards(updatedCards);
    }
  };

  const handleNext = () => {
    if (currentIdx < cards.length - 1) {
      setFlipped(false);
      // Wait for flip back transition before moving
      setTimeout(() => {
        setCurrentIdx(currentIdx + 1);
      }, 150);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setFlipped(false);
      setTimeout(() => {
        setCurrentIdx(currentIdx - 1);
      }, 150);
    }
  };

  // Compute learned stats
  const learnedCount = cards.filter((c) => c.learned).length;
  const progressPercent = cards.length > 0 ? Math.round((learnedCount / cards.length) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 max-w-5xl mx-auto">
      {/* Sidebar (1/4) */}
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
                  onClick={() => {
                    handleNoteChange({ target: { value: note._id } });
                  }}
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

      {/* Main Flashcard Arena (3/4) */}
      <div className="lg:col-span-3 space-y-6">
        {selectedNoteId ? (
          <div className="min-h-[500px] flex flex-col justify-between">
            {loadingCards ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-slate-100 dark:border-slate-800 dark:bg-slate-900 p-6">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
                <p className="text-sm text-slate-505 dark:text-slate-400 font-medium font-sans">Loading flashcards...</p>
              </div>
            ) : cards.length > 0 ? (
              <div className="space-y-6 flex-1 flex flex-col justify-between">
                {/* Stats Panel */}
                <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span>Card {currentIdx + 1} of {cards.length}</span>
                    <span>Learned: {learnedCount} ({progressPercent}%)</span>
                  </div>
                  {/* Progress Bar */}
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-blue-500 transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Flip Card Section */}
                <div className="flex-1 flex items-center justify-center py-4">
                  <div
                    onClick={() => setFlipped(!flipped)}
                    className={`flip-card w-full max-w-lg aspect-[5/3] cursor-pointer ${flipped ? 'flipped' : ''}`}
                  >
                    <div className="flip-card-inner relative w-full h-full duration-500">
                      {/* FRONT CARD SIDE */}
                      <div className="flip-card-front absolute inset-0 w-full h-full rounded-2xl bg-white p-8 border border-slate-200 shadow-md dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between items-center text-center">
                        <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded dark:bg-blue-950/40">
                          {cards[currentIdx].front.concept}
                        </span>
                        
                        <p className="text-xl font-bold text-slate-850 dark:text-slate-100 max-w-sm px-4">
                          {cards[currentIdx].front.question}
                        </p>

                        <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                          <RefreshCw size={12} className="animate-spin-slow" />
                          Click to Flip
                        </div>
                      </div>

                      {/* BACK CARD SIDE */}
                      <div className="flip-card-back absolute inset-0 w-full h-full rounded-2xl bg-slate-950 p-8 border border-slate-800 shadow-md flex flex-col justify-between items-center text-center text-white">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest bg-emerald-950/40 px-2 py-0.5 rounded">
                          Answer Key
                        </span>

                        <div className="space-y-3 max-w-sm px-4">
                          <p className="text-lg font-bold text-slate-100">{cards[currentIdx].back.answer}</p>
                          <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{cards[currentIdx].back.explanation}</p>
                        </div>

                        <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                          <RefreshCw size={12} />
                          Click to Flip Back
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Controller Action buttons */}
                <div className="flex items-center justify-between border-t border-slate-150 dark:border-slate-850 pt-4 bg-white p-4 rounded-xl border dark:bg-slate-900 dark:border-slate-800">
                  <button
                    onClick={handlePrev}
                    disabled={currentIdx === 0}
                    className="flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-650 hover:bg-slate-55 border border-slate-200 disabled:opacity-30 dark:text-slate-350 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <ChevronLeft size={16} />
                    Prev
                  </button>

                  <button
                    onClick={handleToggleLearned}
                    className={`flex items-center gap-1.5 rounded-lg px-5 py-2 text-sm font-semibold transition-all ${
                      cards[currentIdx].learned
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/10'
                        : 'border border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Check size={16} />
                    {cards[currentIdx].learned ? 'Learned' : 'Mark as Learned'}
                  </button>

                  <button
                    onClick={handleNext}
                    disabled={currentIdx === cards.length - 1}
                    className="flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-650 hover:bg-slate-55 border border-slate-200 disabled:opacity-30 dark:text-slate-350 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center text-center p-8 bg-white rounded-2xl border border-slate-100 dark:border-slate-800 dark:bg-slate-900 min-h-[400px]">
                <Layers size={48} className="text-slate-350 dark:text-slate-700 mb-4 animate-bounce" />
                <h3 className="text-lg font-bold text-slate-850 dark:text-slate-200">No Flashcards Found</h3>
                <p className="text-sm text-slate-505 dark:text-slate-400 mt-1 max-w-sm">
                  Run our AI flashcard writer on this note to construct interactive Q&A concepts cards.
                </p>
                {error && (
                  <div className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-600 dark:bg-red-950/30 dark:text-red-400">
                    {error}
                  </div>
                )}
                <button
                  onClick={handleGenerate}
                  disabled={generating}
                  className="mt-6 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-lg shadow-blue-500/20"
                >
                  {generating ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                      <span>Constructing cards...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      <span>Write AI Flashcards</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900 min-h-[400px] flex flex-col justify-center items-center">
            <Layers size={40} className="text-slate-300 dark:text-slate-700 mb-4" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No note selected</h3>
            <p className="text-sm text-slate-505 dark:text-slate-400 mt-1">
              Select or upload a note to begin generating flashcards.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Flashcards;
