import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { MessageSquare, Send, Sparkles, Trash2, AlertCircle, RefreshCw } from 'lucide-react';

const AIChatbot = () => {
  const [messages, setMessages] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchSubjects();
    fetchChatHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchSubjects = async () => {
    try {
      const res = await api.get('/subjects');
      setSubjects(res.data);
    } catch (err) {
      console.error('Fetch subjects error:', err);
    }
  };

  const fetchChatHistory = async (subjectId = '') => {
    setLoadingHistory(true);
    setError('');
    try {
      const url = subjectId ? `/chat/history?subjectId=${subjectId}` : '/chat/history';
      const res = await api.get(url);
      
      // Map API array to local format: [{ id, text, isAi, timestamp }]
      const mapped = [];
      res.data.forEach((chat) => {
        mapped.push({
          id: chat._id + '-user',
          text: chat.message,
          isAi: false,
          timestamp: chat.timestamp
        });
        mapped.push({
          id: chat._id + '-ai',
          text: chat.response,
          isAi: true,
          timestamp: chat.timestamp
        });
      });
      setMessages(mapped);
    } catch (err) {
      console.error('Fetch chat history failed:', err);
      setError('Failed to restore chat transcripts.');
    } finally {
      setLoadingHistory(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubjectChange = (e) => {
    const subId = e.target.value;
    setSelectedSubjectId(subId);
    fetchChatHistory(subId);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || loading) return;

    const userMessageText = inputValue.trim();
    setInputValue('');
    setError('');

    // Append user message locally
    const tempId = Date.now().toString();
    const userMsgObj = {
      id: tempId + '-user',
      text: userMessageText,
      isAi: false,
      timestamp: new Date().toISOString()
    };
    
    setMessages((prev) => [...prev, userMsgObj]);
    setLoading(true);

    try {
      const res = await api.post('/chat/message', {
        message: userMessageText,
        subjectId: selectedSubjectId || undefined
      });

      const aiMsgObj = {
        id: res.data._id + '-ai',
        text: res.data.response,
        isAi: true,
        timestamp: res.data.timestamp
      };

      setMessages((prev) => [...prev, aiMsgObj]);
    } catch (err) {
      console.error('Chat API failed:', err);
      setError(err.response?.data?.message || 'Chatbot connection error.');
      // Remove temporary user message if failed? No, keep it but show error
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (window.confirm('Are you sure you want to delete your entire chat transcript? This action is irreversible.')) {
      try {
        await api.delete('/chat/history');
        setMessages([]);
      } catch (err) {
        console.error('Clear chat error:', err);
        alert('Failed to clear chat history.');
      }
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] rounded-2xl bg-white shadow-sm border border-slate-150 overflow-hidden dark:border-slate-800 dark:bg-slate-900 transition-all">
      {/* Chat Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 border-b border-slate-100 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/50 gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 dark:bg-blue-950/50 p-2 text-blue-500">
            <MessageSquare size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-850 dark:text-slate-100 flex items-center gap-1">
              AI Doubt-Solving Chatbot
              <span className="flex items-center gap-0.5 rounded-full bg-blue-100 px-1.5 py-0.5 text-[9px] font-bold text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 uppercase">
                Active
              </span>
            </h3>
            <p className="text-xs text-slate-400">Contextual answers drawn from your uploaded notes.</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <select
            value={selectedSubjectId}
            onChange={handleSubjectChange}
            className="rounded-lg border border-slate-250 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <option value="">-- General Tutor --</option>
            {subjects.map((sub) => (
              <option key={sub._id} value={sub._id}>
                Subject: {sub.subjectCode}
              </option>
            ))}
          </select>

          {messages.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-650 dark:hover:bg-red-950/20 dark:hover:text-red-400 transition-colors"
              title="Clear Transcript"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Messages Board */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/20 dark:bg-slate-950/5">
        {error && (
          <div className="rounded-lg bg-red-55/10 p-3 text-xs text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/30 flex items-center gap-1.5">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        {loadingHistory ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-slate-400">
            <RefreshCw size={24} className="animate-spin text-blue-500" />
            <span className="text-xs font-semibold">Restoring chat transcripts...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center max-w-sm mx-auto space-y-4">
            <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 dark:bg-blue-950/50">
              <Sparkles size={24} className="animate-pulse" />
            </div>
            <h4 className="font-bold text-slate-800 dark:text-slate-200">Hello, learner!</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              I am your AI study assistant. Select a subject code above to lock my focus on notes in that course, or start a general Q&A about any study concept!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${msg.isAi ? 'self-start' : 'ml-auto flex-row-reverse'}`}
              >
                {/* Profile Circle */}
                <div
                  className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center font-bold text-xs ${
                    msg.isAi
                      ? 'bg-blue-600 text-white shadow shadow-blue-500/20'
                      : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400'
                  }`}
                >
                  {msg.isAi ? 'AI' : 'U'}
                </div>

                {/* Message Bubble */}
                <div
                  className={`rounded-2xl p-4 text-sm leading-relaxed ${
                    msg.isAi
                      ? 'bg-white text-slate-800 border border-slate-100 dark:bg-slate-800 dark:border-slate-800 dark:text-slate-150 rounded-tl-none'
                      : 'bg-blue-600 text-white rounded-tr-none shadow shadow-blue-500/10'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                  <span
                    className={`block text-[9px] mt-1.5 ${
                      msg.isAi ? 'text-slate-400' : 'text-blue-200/80'
                    } text-right`}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            
            {/* Writing indicator */}
            {loading && (
              <div className="flex gap-3 max-w-[80%] self-start animate-pulse">
                <div className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  AI
                </div>
                <div className="rounded-2xl rounded-tl-none bg-white p-4 border border-slate-105 dark:bg-slate-805 dark:border-slate-800 flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="h-2 w-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="h-2 w-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Tray */}
      <form
        onSubmit={handleSendMessage}
        className="flex items-center gap-3 p-4 border-t border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900 shrink-0"
      >
        <input
          type="text"
          value={inputValue}
          disabled={loading || loadingHistory}
          onChange={(e) => setInputValue(e.target.value)}
          className="flex-1 rounded-xl border border-slate-300 bg-slate-50 py-2.5 px-4 text-sm text-slate-950 focus:border-blue-500 focus:bg-white focus:outline-none disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-500"
          placeholder={
            selectedSubjectId 
              ? `Ask a doubt about subject notes...`
              : "Ask me to explain any concept, query definitions..."
          }
        />
        <button
          type="submit"
          disabled={!inputValue.trim() || loading || loadingHistory}
          className="rounded-xl bg-blue-600 p-2.5 text-white hover:bg-blue-700 transition-colors disabled:opacity-40 shadow-md shadow-blue-500/20"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};

export default AIChatbot;
