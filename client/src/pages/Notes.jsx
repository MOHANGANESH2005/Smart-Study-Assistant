import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Upload, Trash2, FileText, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Upload form states
  const [noteTitle, setNoteTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [notesRes, subjectsRes] = await Promise.all([
        api.get('/notes'),
        api.get('/subjects')
      ]);
      setNotes(notesRes.data);
      setSubjects(subjectsRes.data);
      setError('');
    } catch (err) {
      console.error('Fetch data failed:', err);
      setError('Failed to fetch resources.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError('');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setError('');
    setUploadSuccess(false);

    if (!noteTitle || !subjectId || !file) {
      setError('Please provide a Title, select a Subject, and choose a file.');
      return;
    }

    // Verify file size (10 MB limit)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size exceeds 10 MB limit.');
      return;
    }

    const formData = new FormData();
    formData.append('noteTitle', noteTitle);
    formData.append('subject', subjectId);
    formData.append('file', file);

    setUploading(true);

    try {
      await api.post('/notes/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setNoteTitle('');
      setSubjectId('');
      setFile(null);
      
      // Clear file input manually
      const fileInput = document.getElementById('note-file');
      if (fileInput) fileInput.value = '';

      setUploadSuccess(true);
      
      // Refresh list
      const notesRes = await api.get('/notes');
      setNotes(notesRes.data);
      
      // Clear success notification after 3 seconds
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (err) {
      console.error('Upload failed:', err);
      setError(err.response?.data?.message || 'File upload failed. Please ensure the file is not corrupted.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete note "${title}"? This will remove all AI summaries, quizzes, and flashcards generated for it.`)) {
      try {
        await api.delete(`/notes/${id}`);
        setNotes(notes.filter((n) => n._id !== id));
      } catch (err) {
        console.error('Delete note failed:', err);
        alert(err.response?.data?.message || 'Failed to delete note.');
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Upload Column (1/3) */}
      <div className="lg:col-span-1">
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900 sticky top-20">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/50 pb-4 mb-4">
            <div className="rounded-lg bg-blue-50 dark:bg-blue-950/50 p-1.5 text-blue-500">
              <Upload size={18} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Upload Study Notes</h3>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3.5 text-xs text-red-600 dark:bg-red-950/30 dark:text-red-400 flex items-start gap-2 border border-red-200 dark:border-red-800/30">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {uploadSuccess && (
            <div className="mb-4 rounded-lg bg-emerald-50 p-3.5 text-xs text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 flex items-start gap-2 border border-emerald-200 dark:border-emerald-850/30">
              <CheckCircle size={16} className="shrink-0 mt-0.5" />
              <span>Notes uploaded and processed by AI successfully!</span>
            </div>
          )}

          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Note Title
              </label>
              <input
                type="text"
                required
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-950 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-500"
                placeholder="Lecture 1 - Data Structures Intro"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Subject
              </label>
              <select
                required
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-950 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-500"
              >
                <option value="">-- Select Subject --</option>
                {subjects.map((sub) => (
                  <option key={sub._id} value={sub._id}>
                    [{sub.subjectCode}] {sub.subjectName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                File Attachment (.pdf, .docx, .txt)
              </label>
              <div className="mt-1 flex justify-center rounded-lg border border-dashed border-slate-300 px-6 py-6 dark:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                <div className="space-y-1 text-center">
                  <FileText className="mx-auto h-10 w-10 text-slate-400" />
                  <div className="flex text-sm text-slate-600 dark:text-slate-400">
                    <label
                      htmlFor="note-file"
                      className="relative cursor-pointer rounded-md font-semibold text-blue-600 focus-within:outline-none hover:text-blue-500 dark:text-blue-400"
                    >
                      <span>Upload a file</span>
                      <input
                        id="note-file"
                        name="note-file"
                        type="file"
                        accept=".pdf,.docx,.txt"
                        className="sr-only"
                        onChange={handleFileChange}
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {file ? file.name : 'PDF, Word, or Text up to 10MB'}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="flex w-full justify-center items-center gap-2 rounded-lg bg-blue-600 py-2.5 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {uploading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  <span>Extracting Text & Processing...</span>
                </>
              ) : (
                <>
                  <Upload size={16} />
                  <span>Upload & Analyze</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* List Column (2/3) */}
      <div className="lg:col-span-2 space-y-4">
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-6">Uploaded Notes Repository</h3>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-16 rounded-xl bg-slate-50 dark:bg-slate-800/50 animate-pulse" />
              ))}
            </div>
          ) : notes.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <FileText size={40} className="text-slate-300 dark:text-slate-700 mb-3" />
              <h4 className="font-bold text-slate-800 dark:text-slate-200">No notes uploaded yet</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
                Upload your class handouts, research papers, or syllabus documents using the form on the left.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {notes.map((note) => (
                <div
                  key={note._id}
                  className="flex items-center justify-between rounded-xl bg-slate-50/50 p-4 border border-slate-100 hover:border-slate-200 dark:bg-slate-800/20 dark:border-slate-800 dark:hover:border-slate-700 transition-all group"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-500 font-bold text-xs uppercase">
                      {note.fileType}
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="font-semibold text-slate-800 dark:text-slate-200 truncate">{note.noteTitle}</h4>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="rounded bg-slate-200/60 dark:bg-slate-800 px-1.5 py-0.5 text-slate-600 dark:text-slate-300 font-semibold tracking-wide uppercase">
                          {note.subject?.subjectCode || 'N/A'}
                        </span>
                        <span>•</span>
                        <span>{new Date(note.uploadDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Visual prompt showing AI is available */}
                    <div className="hidden sm:flex items-center gap-1 text-[11px] font-bold text-blue-500 bg-blue-50 dark:bg-blue-950/50 px-2 py-1 rounded-full border border-blue-100 dark:border-blue-900/30">
                      <Sparkles size={10} className="animate-spin" />
                      AI Ready
                    </div>
                    <button
                      onClick={() => handleDelete(note._id, note.noteTitle)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/20 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete Note"
                    >
                      <Trash2 size={16} />
                    </button>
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

export default Notes;
