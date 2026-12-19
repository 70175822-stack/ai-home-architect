# AI Home Architect

An AI-powered architectural design assistance platform that generates conceptual 2D home floor plans from plot dimensions, room requirements, and architectural styles.

## Tech Stack
- **Frontend:** React.js, TypeScript, Tailwind CSS, Lucide React, jsPDF, SVG
- **Backend:** Python FastAPI, Pydantic, Google Gemini API (`google-genai`), SQLite

## Quick Start

### 1. Backend Setup
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure Gemini API Key (Optional)
Copy `.env.example` to `.env` and add your key from [Google AI Studio](https://aistudio.google.com/):
```bash
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_actual_key
```
> If `GEMINI_API_KEY` is omitted or unavailable, the backend automatically uses its built-in **Local Architect Engine** so the app works 100% offline.

### 3. Run the Backend
```bash
uvicorn main:app --reload --port 8000
```

### 4. Frontend Setup & Run
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
