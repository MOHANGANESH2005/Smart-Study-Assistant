import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { FileQuestion, AlertCircle, Clock, CheckCircle, XCircle, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';

const QuizGenerator = () => {
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState('');
  const [loadingNotes, setLoadingNotes] = useState(true);
  
  // Configuration
  const [quizType, setQuizType] = useState('mcq');
  const [numQuestions, setNumQuestions] = useState(10);
  
  // State machine
  const [gameState, setGameState] = useState('config'); // config, loading, playing, result
  const [quiz, setQuiz] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState({}); // { questionIndex: text }
  const [timeLeft, setTimeLeft] = useState(0);
  
  // Results
  const [result, setResult] = useState(null);
  const [submittingAttempt, setSubmittingAttempt] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNotes();
  }, []);

  // Timer countdown
  useEffect(() => {
    if (gameState !== 'playing' || timeLeft <= 0) {
      if (gameState === 'playing' && timeLeft === 0) {
        handleAutoSubmit();
      }
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, gameState]);

  const fetchNotes = async () => {
    setLoadingNotes(true);
    try {
      const res = await api.get('/notes');
      setNotes(res.data);
      if (res.data.length > 0) {
        setSelectedNoteId(res.data[0]._id);
      }
    } catch (err) {
      console.error('Fetch notes failed:', err);
      setError('Failed to fetch notes repository.');
    } finally {
      setLoadingNotes(false);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedNoteId) return;

    setGameState('loading');
    setError('');
    
    try {
      const res = await api.post('/quizzes/generate', {
        noteId: selectedNoteId,
        type: quizType,
        numQuestions
      });
      
      setQuiz(res.data);
      setCurrentIdx(0);
      setUserAnswers({});
      setTimeLeft(res.data.duration);
      setGameState('playing');
    } catch (err) {
      console.error('Generate quiz failed:', err);
      setError(err.response?.data?.message || 'Failed to generate quiz with Gemini.');
      setGameState('config');
    }
  };

  const handleAnswerSelect = (answerText) => {
    setUserAnswers((prev) => ({
      ...prev,
      [currentIdx]: answerText
    }));
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleAutoSubmit = () => {
    alert('Time has expired! Submitting your answers.');
    submitQuiz();
  };

  const submitQuiz = async () => {
    if (submittingAttempt) return;
    
    setSubmittingAttempt(true);
    setGameState('submitting');
    setError('');

    // Format answers: [{ questionIndex, userAnswer }]
    const answersPayload = quiz.questions.map((q, idx) => ({
      questionIndex: idx,
      userAnswer: userAnswers[idx] || ''
    }));

    try {
      const res = await api.post(`/quizzes/${quiz._id}/attempt`, {
        answers: answersPayload
      });
      setResult(res.data);
      setGameState('result');
    } catch (err) {
      console.error('Submit attempt failed:', err);
      setError(err.response?.data?.message || 'Failed to evaluate quiz.');
      setGameState('playing'); // Let user try submitting again
    } finally {
      setSubmittingAttempt(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* 1. Configuration Screen */}
      {gameState === 'config' && (
        <div className="rounded-2xl bg-white p-8 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900 animate-fade-in space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="rounded-lg bg-blue-50 dark:bg-blue-950/50 p-2 text-blue-500">
              <FileQuestion size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 font-sans">AI Quiz Practice Arena</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Generate customized practice quizzes from note materials.</p>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400 border border-red-200 dark:border-red-800/30 flex items-start gap-2">
              <AlertCircle className="shrink-0 mt-0.5" size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleGenerate} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Choose Source Note
              </label>
              {loadingNotes ? (
                <div className="h-10 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse mt-1" />
              ) : (
                <select
                  required
                  value={selectedNoteId}
                  onChange={(e) => setSelectedNoteId(e.target.value)}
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Quiz Format
                </label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {['mcq', 'mixed'].map((format) => (
                    <button
                      key={format}
                      type="button"
                      onClick={() => setQuizType(format)}
                      className={`rounded-lg py-2.5 text-xs font-bold capitalize transition-all border ${
                        quizType === format
                          ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20'
                          : 'bg-slate-50 border-slate-200 text-slate-650 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {format === 'mcq' ? 'MCQ Only' : 'Mixed (MCQ/Short/Long)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Number of Questions
                </label>
                <div className="grid grid-cols-3 gap-2 mt-1">
                  {[10, 20, 30].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setNumQuestions(num)}
                      className={`rounded-lg py-2.5 text-xs font-bold transition-all border ${
                        numQuestions === num
                          ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20'
                          : 'bg-slate-50 border-slate-200 text-slate-650 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {num} Qs
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loadingNotes || !selectedNoteId}
              className="flex w-full justify-center items-center gap-2 rounded-lg bg-blue-600 py-3 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              <Sparkles size={16} />
              <span>Generate Practice Quiz</span>
            </button>
          </form>
        </div>
      )}

      {/* 2. Loading State Screen */}
      {gameState === 'loading' && (
        <div className="rounded-2xl bg-white p-12 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900 text-center flex flex-col items-center justify-center min-h-[350px]">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent mb-4"></div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 animate-pulse">Creating AI Practice Material...</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-sm">
            Gemini is evaluating your notes, writing questions, and formatting grading templates. This might take 10-15 seconds.
          </p>
        </div>
      )}

      {/* 3. Submitting State Screen */}
      {gameState === 'submitting' && (
        <div className="rounded-2xl bg-white p-12 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900 text-center flex flex-col items-center justify-center min-h-[350px]">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent mb-4"></div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 animate-pulse">Grading Quiz Submission...</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-sm">
            Our AI engine is evaluating short/long text responses against model solutions for semantic correctness. Please wait.
          </p>
        </div>
      )}

      {/* 4. Active Quiz Practice Screen */}
      {gameState === 'playing' && quiz && (
        <div className="space-y-6 animate-fade-in">
          {/* Header Panel */}
          <div className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <span className="text-xs font-bold text-blue-500 uppercase tracking-wide">
                {quiz.subject?.subjectCode || 'Quiz Practice'}
              </span>
              <h4 className="font-bold text-slate-800 dark:text-slate-100 line-clamp-1">{quiz.title}</h4>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-950/20 px-3 py-1.5 text-sm font-bold text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30">
              <Clock size={16} />
              <span>{formatTime(timeLeft)}</span>
            </div>
          </div>

          {/* Question Display Card */}
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900 min-h-[300px] flex flex-col justify-between">
            <div>
              {/* Question Number Tracker */}
              <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800/80 pb-3 mb-6">
                <span className="text-xs font-semibold text-slate-400">
                  Question {currentIdx + 1} of {quiz.questions.length}
                </span>
                <span className="rounded bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  {quiz.questions[currentIdx].type}
                </span>
              </div>

              {/* Question Text */}
              <p className="font-bold text-slate-850 dark:text-slate-100 text-lg leading-relaxed">
                {quiz.questions[currentIdx].question}
              </p>

              {/* Answer input options */}
              <div className="mt-6">
                {quiz.questions[currentIdx].type === 'mcq' ? (
                  /* MCQ Options Grid */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {quiz.questions[currentIdx].options?.map((option, oIdx) => {
                      const isSelected = userAnswers[currentIdx] === option;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => handleAnswerSelect(option)}
                          className={`flex items-start text-left rounded-xl p-4 border text-sm font-semibold transition-all ${
                            isSelected
                              ? 'bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-500'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-850'
                          }`}
                        >
                          <span className="mr-2 font-bold text-blue-500">
                            {String.fromCharCode(65 + oIdx)}.
                          </span>
                          {option}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  /* Short/Long Text Input */
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase">Your Answer</label>
                    <textarea
                      rows={6}
                      value={userAnswers[currentIdx] || ''}
                      onChange={(e) => handleAnswerSelect(e.target.value)}
                      className="block w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-3 text-sm text-slate-950 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-500"
                      placeholder="Type your explanation or answer in details..."
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between border-t border-slate-50 dark:border-slate-800 pt-6 mt-8">
              <button
                type="button"
                onClick={() => setCurrentIdx(currentIdx - 1)}
                disabled={currentIdx === 0}
                className="flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-650 hover:bg-slate-55 border border-slate-200 disabled:opacity-30 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              {currentIdx === quiz.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={submitQuiz}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-colors"
                >
                  Submit Quiz
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCurrentIdx(currentIdx + 1)}
                  className="flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-650 hover:bg-slate-55 border border-slate-200 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. Results Screen */}
      {gameState === 'result' && result && (
        <div className="space-y-8 animate-fade-in">
          {/* Scoring Header */}
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900 text-center space-y-4">
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Quiz Completed!</h3>
            
            {/* Score Ring */}
            <div className="inline-flex flex-col items-center justify-center relative">
              <div className="h-28 w-28 rounded-full border-8 border-slate-100 flex items-center justify-center dark:border-slate-800">
                <div className="text-center">
                  <span className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">{result.correctCount}</span>
                  <span className="text-slate-400">/{result.totalQuestions}</span>
                </div>
              </div>
              <div className="mt-3 text-lg font-bold text-slate-700 dark:text-slate-350">{result.percentage}% Score</div>
            </div>

            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {result.percentage >= 80 
                ? 'Fantastic work! You have shown a strong command over the study material.' 
                : result.percentage >= 50 
                ? 'Good effort! Review the incorrect answers below to consolidate your learning.' 
                : 'Keep practicing! Review the concepts and notes, then try again.'}
            </p>

            <button
              onClick={() => setGameState('config')}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors shadow-md shadow-blue-500/20"
            >
              Take Another Quiz
            </button>
          </div>

          {/* Correct Answers Review Accordion */}
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900 space-y-6">
            <h4 className="font-bold text-slate-850 dark:text-slate-100 text-lg border-b border-slate-50 dark:border-slate-800 pb-3">
              Review Correct Answers
            </h4>

            <div className="space-y-6">
              {quiz.questions.map((q, idx) => {
                const evalItem = result.evaluationDetails.find((d) => d.questionIndex === idx);
                const isCorrect = evalItem ? evalItem.isCorrect : false;
                const submitted = evalItem ? evalItem.userAnswer : 'No answer submitted';

                return (
                  <div
                    key={idx}
                    className={`rounded-xl border p-5 space-y-3 ${
                      isCorrect 
                        ? 'bg-emerald-50/10 border-emerald-100 dark:bg-emerald-950/5 dark:border-emerald-900/30' 
                        : 'bg-red-50/10 border-red-100 dark:bg-red-950/5 dark:border-red-900/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-650 dark:bg-slate-800 dark:text-slate-300">
                          {idx + 1}
                        </span>
                        <p className="font-bold text-slate-800 dark:text-slate-200 text-sm leading-relaxed">{q.question}</p>
                      </div>

                      {isCorrect ? (
                        <CheckCircle className="text-emerald-500 shrink-0" size={20} />
                      ) : (
                        <XCircle className="text-red-550 shrink-0" size={20} />
                      )}
                    </div>

                    <div className="pl-8 space-y-2 text-xs">
                      <div>
                        <span className="font-semibold text-slate-400">Your Response:</span>
                        <p className={`font-semibold mt-0.5 ${isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-650 dark:text-red-400'}`}>
                          {submitted || <span className="italic font-normal">None</span>}
                        </p>
                      </div>

                      {!isCorrect && (
                        <div>
                          <span className="font-semibold text-slate-400">Model Correct Solution:</span>
                          <p className="font-semibold text-slate-700 dark:text-slate-300 mt-0.5">{q.answer}</p>
                        </div>
                      )}

                      <div className="border-t border-slate-150 dark:border-slate-800 pt-2 text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-400">Explanation:</span>
                        <p className="mt-0.5 leading-relaxed">{q.explanation}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizGenerator;
