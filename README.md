# AI Smart Study Assistant

A premium full-stack web application powered by React, Node.js, Express, MongoDB, and Google Gemini API. It acts as an interactive AI-powered tutor that parses uploaded files (PDF, DOCX, TXT) and generates study guides, summaries, quiz practices, interactive flashcards, and an active doubt-solving chatbot.

---

## Features

1. **User Authentication**: Complete registration, password hashing (bcryptjs), login, and JWT-secured protected routes.
2. **Subject CRUD Board**: Create, edit, and delete subjects with course codes.
3. **Multi-Format Note Uploader**: Upload notes in PDF, DOCX, and TXT. Raw text content is extracted and fed into the AI engine.
4. **AI Notes Summarizer**: Automatically generate tl;dr short summaries, detailed structured breakdowns, key learning outcomes, core concepts, definition logs, and crucial exam points.
5. **Concepts/Topics Extractor**: Extract formulas, equations, definitions, keywords, and frequently tested concepts.
6. **AI Question Generator**: Formulate 5 custom questions per note, configured by difficulty (Easy, Medium, Hard) and type (MCQ, Short, Long).
7. **Interactive Quiz Arena**: Take auto-generated quizzes (10, 20, or 30 questions) with active countdown timers, score grading, and AI-assisted evaluations of text responses.
8. **Concepts Flashcards**: Review terms on interactive flip cards, track learned status, and review progress.
9. **AI Doubt Solver**: Chat with an AI assistant loaded with context from your subject notes.
10. **Study History**: Track historical learning milestones (notes uploaded, quizzes taken, scores) in a vertical timeline.
11. **Dashboard Analytics**: Visualize weekly/monthly progress trends, subject performance, and quiz scores using responsive Recharts diagrams.

---

## Folder Structure

```text
ai-study-assistant/
├── client/                      # React Frontend (Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/          # Navbar, Sidebar, ProtectedRoute, Layout
│   │   ├── context/             # AuthContext
│   │   ├── services/            # Axios API config
│   │   ├── pages/               # Dashboard, Login, Register, Subjects, Notes, etc.
│   │   ├── App.jsx              # React Router setup
│   │   ├── index.css            # Custom styles & Tailwind imports
│   │   └── main.jsx             # React DOM entry
│   ├── tailwind.config.js       # Tailwind CSS config
│   ├── postcss.config.js        # PostCSS config
│   └── package.json
└── server/                      # Node.js Express Backend
    ├── uploads/                 # Temporary local storage for uploaded notes
    ├── src/
    │   ├── config/              # MongoDB connection and Gemini API wrappers
    │   ├── controllers/         # Auth, Subject, Note, Quiz, AI, Chat, History
    │   ├── middleware/          # JWT protection, Multer upload filter
    │   ├── models/              # User, Subject, Note, Summary, Quiz, attempts, etc.
    │   ├── routes/              # Express API endpoint configurations
    │   ├── utils/               # Text extraction engine (pdf-parse, mammoth)
    │   └── index.js             # Express server entry point
    ├── .env                     # Environmental variables configuration
    └── package.json
```

---

## Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB Compass / Server](https://www.mongodb.com/try/download/community) running locally on port `27017`.

### 1. Backend Server Setup
Navigate into the `server/` directory and install dependencies:
```bash
cd server
npm install
```

Create a `.env` file in the root of the `server/` directory and input the following configurations:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ai_study_assistant
JWT_SECRET=ai_study_assistant_secret_key_2026
GEMINI_API_KEY=YOUR_GOOGLE_GEMINI_API_KEY
```
*(Replace `YOUR_GOOGLE_GEMINI_API_KEY` with your actual Google AI Studio API key).*

Start the Express development server (runs nodemon):
```bash
npm run dev
```
The server will boot and connect to MongoDB on `http://localhost:5000`.

### 2. Frontend Client Setup
Navigate into the `client/` directory and install packages:
```bash
cd ../client
npm install
```

Start the Vite development web app:
```bash
npm run dev
```
The application will boot and open in your default browser on `http://localhost:5173`.

---

## API Endpoints List

- **Auth Services**:
  - `POST /api/auth/register` - Register new student account
  - `POST /api/auth/login` - Authenticate and get JWT token
  - `GET /api/auth/profile` - Retrieve active session details (Protected)
- **Subject Services**:
  - `GET /api/subjects` - List user subjects (Protected)
  - `POST /api/subjects` - Create a subject (Protected)
  - `PUT /api/subjects/:id` - Edit a subject (Protected)
  - `DELETE /api/subjects/:id` - Delete a subject (Protected)
- **Note Services**:
  - `POST /api/notes/upload` - Upload note (accepts .pdf, .docx, .txt via multipart/form-data) (Protected)
  - `GET /api/notes` - List notes (Protected)
  - `DELETE /api/notes/:id` - Delete note and generations (Protected)
- **AI Services**:
  - `POST /api/summaries/generate` - Generate study summaries (Protected)
  - `GET /api/summaries/:noteId` - Retrieve summary (Protected)
  - `POST /api/topics/extract` - Extract formulas & key concepts (Protected)
  - `GET /api/topics/:noteId` - Retrieve topics (Protected)
  - `POST /api/questions/generate` - Formulate practice questions (Protected)
  - `GET /api/questions/:noteId` - Retrieve questions (Protected)
  - `POST /api/quizzes/generate` - Generate quizzes (10/20/30 Qs) (Protected)
  - `POST /api/quizzes/:id/attempt` - Submit answers and evaluate score (Protected)
  - `GET /api/quizzes/attempts/recent` - Get recent quiz performance log (Protected)
  - `POST /api/flashcards/generate` - Write flashcards (Protected)
  - `GET /api/flashcards/note/:noteId` - List note flashcards (Protected)
  - `PUT /api/flashcards/:id/learned` - Toggle learned state (Protected)
- **Doubt Solver Chatbot**:
  - `POST /api/chat/message` - Send message with note context (Protected)
  - `GET /api/chat/history` - Retrieve chat transcripts (Protected)
  - `DELETE /api/chat/history` - Wipe chat history (Protected)
- **Analytics & History**:
  - `GET /api/history` - Fetch timeline activity (Protected)
  - `GET /api/dashboard` - Fetch dashboard statistics & Recharts structures (Protected)
