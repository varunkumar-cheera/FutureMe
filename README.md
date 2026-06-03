# FutureMe — Meet the version of you who already made it.

FutureMe is an AI-powered personal reflection product built during a hack sprint under **Varun's Founder Labs**. Users fill in foundational details about their current goals, struggles, and timeline, and FutureMe projects a temporal bridge, generating an emotional, personal, intelligent, and highly actionable message from their future self. Once aligned, users can engage in a real-time temporal chat session with their future self to ask follow-up questions.

---

## Technical Architecture

- **Frontend**: Premium HTML5, CSS3 (Apple-inspired glassmorphic design), and Vanilla JavaScript.
- **Backend**: Node.js + Express.js.
- **AI**: Gemini API using the state-of-the-art `gemini-2.5-flash` model.
- **Integration**: Serving the frontend statically for simple single-process local demos.

---

## Getting Started

### 1. Prerequisites

- Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 2. Set Up the Project

Navigate to the backend directory and install the required dependencies:

```bash
cd backend
npm install
```

### 3. Add Your Gemini API Key

Create a `.env` file in the `backend/` folder (or copy `.env.example` to `.env`):

```bash
cp .env.example .env
```

Open `.env` and configure your API key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
PORT=5000
```

---

## Running the Application

Start the backend server in development mode (which serves the frontend automatically at the same port):

```bash
npm start
```
Or for hot-reloading in development:
```bash
npm run dev
```

Once running, open your web browser and navigate to:
👉 **[http://localhost:5000](http://localhost:5000)**

---

## API Documentation

### 1. `POST /api/generate-futureme`
Generates a structured reflection card from your future self.

- **Request Body**:
  ```json
  {
    "name": "Varun",
    "age": "23",
    "goal": "Build a successful AI startup",
    "struggle": "Lack of consistency",
    "oneYearVision": "Running a profitable AI company",
    "tone": "Brutally Honest"
  }
  ```

- **Response Body**:
  ```json
  {
    "success": true,
    "data": {
      "message": "Hey Varun, I stopped hiding behind research and did not quit...",
      "futureIdentity": "A ruthless execution architect...",
      "nextMoves": [
        "Allocate maximum 45 minutes to minor decisions...",
        "Deploy one raw prototype this week..."
      ],
      "habit": "Block the first 120 minutes of every working morning...",
      "warning": "Beware of endless theoretical refinement over shipping code...",
      "mantra": "Ship. Adapt. Repeat."
    }
  }
  ```

### 2. `POST /api/chat-futureme`
Engages in a temporal chat session utilizing previous context.

- **Request Body**:
  ```json
  {
    "userProfile": {
      "name": "Varun",
      "age": "23",
      "goal": "Build a successful AI startup",
      "struggle": "Lack of consistency",
      "oneYearVision": "Running a profitable AI company",
      "tone": "Brutally Honest"
    },
    "chatHistory": [
      {
        "role": "futureme",
        "message": "Hey Varun, I stopped hiding..."
      }
    ],
    "question": "What should I focus on this week?"
  }
  ```

- **Response Body**:
  ```json
  {
    "success": true,
    "reply": "Focus ruthlessly on shipping a single visible piece of progress this week..."
  }
  ```
