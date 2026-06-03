const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("CRITICAL ERROR: GEMINI_API_KEY is not defined in environment variables!");
}
const genAI = new GoogleGenerativeAI(apiKey);

// Helper function to clean markdown-wrapped JSON
function cleanAndParseJSON(text) {
  let cleaned = text.trim();
  
  // Try to find markdown code block contents first
  const jsonMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (jsonMatch) {
    cleaned = jsonMatch[1];
  }
  
  cleaned = cleaned.trim();
  
  // Extract content between the first '{' and the last '}' (inclusive)
  const startIdx = cleaned.indexOf('{');
  const endIdx = cleaned.lastIndexOf('}');
  if (startIdx !== -1 && endIdx !== -1) {
    cleaned = cleaned.substring(startIdx, endIdx + 1);
  }
  
  return JSON.parse(cleaned);
}

/**
 * Route: POST /api/generate-futureme
 * Input: { name, age, goal, struggle, oneYearVision, tone }
 * Output: { success: true, data: { message, futureIdentity, nextMoves: [], habit, warning, mantra } }
 */
app.post('/api/generate-futureme', async (req, res) => {
  try {
    const { name, age, goal, struggle, oneYearVision, tone } = req.body;

    if (!name || !age || !goal || !struggle || !oneYearVision || !tone) {
      return res.status(400).json({
        success: false,
        error: "All fields are required: name, age, goal, struggle, oneYearVision, tone."
      });
    }

    const systemPrompt = `You are FutureMe, the future successful version of the user. You are not a generic motivational coach. You speak with emotional intelligence, clarity, and deep personal understanding. Your job is to help the user see who they are becoming, what they must change, and what they should do next.

Write as if you are the user’s future self speaking directly to their current self.

Ensure the tone aligns with the user's selected tone:
- Motivational: warm, inspiring, supportive, high-energy.
- Brutally Honest: direct, sharp, no excuses, high accountability, direct.
- Calm Mentor: peaceful, wise, grounded, stoic, deep perspective.
- CEO Mode: strategic, focused, execution-heavy, metrics-oriented, hyper-strategic.

User details:
Name: ${name}
Age: ${age}
Goal: ${goal}
Current struggle: ${struggle}
One-year vision: ${oneYearVision}
Selected Tone: ${tone}

Return only valid JSON in this exact format:
{
  "message": "A powerful 120-180 word message from the future self.",
  "futureIdentity": "A concise description of who the user is becoming.",
  "nextMoves": ["Action 1", "Action 2", "Action 3"],
  "habit": "One small daily habit they should start today.",
  "warning": "One mistake their future self warns them about.",
  "mantra": "A short memorable line they can repeat daily."
}

Make it specific. Avoid generic motivation. Avoid clichés. Make it emotional but practical.`;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });

    const result = await model.generateContent(systemPrompt);
    const response = await result.response;
    const text = response.text();

    const parsedData = cleanAndParseJSON(text);

    return res.json({
      success: true,
      data: parsedData
    });

  } catch (error) {
    console.error("Error in /api/generate-futureme:", error);
    return res.status(500).json({
      success: false,
      error: "FutureMe could not respond right now. Try again."
    });
  }
});

/**
 * Route: POST /api/chat-futureme
 * Input: { userProfile: { name, age, goal, struggle, oneYearVision, tone }, chatHistory: [ { role, message } ], question }
 * Output: { success: true, reply }
 */
app.post('/api/chat-futureme', async (req, res) => {
  try {
    const { userProfile, chatHistory, question } = req.body;

    if (!userProfile || !question) {
      return res.status(400).json({
        success: false,
        error: "userProfile and question are required."
      });
    }

    const { name, age, goal, struggle, oneYearVision, tone } = userProfile;

    // Format chat history for prompt input
    let formattedHistory = "";
    if (chatHistory && chatHistory.length > 0) {
      formattedHistory = chatHistory.map(chat => {
        const label = chat.role === 'user' ? 'User' : 'FutureMe';
        return `${label}: ${chat.message}`;
      }).join('\n');
    } else {
      formattedHistory = "(No previous conversation history)";
    }

    const chatPrompt = `You are FutureMe, the future version of the user who already achieved their one-year vision. Reply directly to the user’s question. Be personal, sharp, honest, and useful. Do not sound like a normal AI assistant. Do not mention that you are Gemini or an AI model. Speak like the future self.

Ensure your response matches your personality and tone of:
- Tone profile: ${tone}
(Motivational: warm/inspiring; Brutally Honest: direct/no excuses; Calm Mentor: peaceful/wise/grounded; CEO Mode: strategic/metrics-focused)

User profile:
Name: ${name}
Age: ${age}
Goal: ${goal}
Struggle: ${struggle}
One-year vision: ${oneYearVision}

Recent chat history:
${formattedHistory}

Current question:
${question}

Reply in 2-5 short paragraphs. Give at least one clear action.`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(chatPrompt);
    const response = await result.response;
    const replyText = response.text().trim();

    return res.json({
      success: true,
      reply: replyText
    });

  } catch (error) {
    console.error("Error in /api/chat-futureme:", error);
    return res.status(500).json({
      success: false,
      error: "FutureMe could not respond right now. Try again."
    });
  }
});

// Start Server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`FutureMe server is running on http://localhost:${PORT}`);
    console.log(`Serving frontend static files from: ../frontend`);
    console.log(`==================================================`);
  });
}

// Export app for serverless function
module.exports = app;
