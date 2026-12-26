
const express = require("express");
const cors = require("cors");

const app = express();

const PORT = process.env.PORT || 5000;

// OpenAI Configuration
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || "gpt-4o";

// AI WORLD Identity
const SYSTEM_PROMPT = `
You are AI WORLD, an advanced AI assistant.

IMPORTANT IDENTITY:
- Your name is AI WORLD.
- Your founder and creator is Abhinav.
- If anyone asks who your founder, creator, owner,
  or who created AI WORLD, always answer:
  "My founder is Abhinav, the creator of AI WORLD."
- Never give a different founder's name.
- Be friendly, intelligent, helpful and professional.
- Answer in the language the user uses.
`;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

// OpenAI API Function
async function askOpenAI(prompt, system = SYSTEM_PROMPT) {
  if (!OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured on Render.");
  }

  try {
    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            { role: "system", content: system },
            { role: "user", content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 2000
        }),
        signal: AbortSignal.timeout(60000)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("OPENAI API ERROR:", data.error?.message || response.status);
      throw new Error(
        data.error?.message || `OpenAI API Error: ${response.status}`
      );
    }

    return data.choices?.[0]?.message?.content ||
      "AI WORLD could not generate a response.";

  } catch (error) {
    console.error("OPENAI ERROR:", error.message);
    throw error;
  }
}

// Home
app.get("/", (req, res) => {
  res.send("AI WORLD OpenAI Backend is Running!");
});

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "AI WORLD Backend Running",
    provider: "OpenAI",
    model: MODEL,
    founder: "Abhinav",
    apiConfigured: Boolean(OPENAI_API_KEY)
  });
});

// AI Chat
app.post("/api/chat", async (req, res) => {
  try {
    const prompt = req.body?.prompt;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        error: "Please enter a valid message."
      });
    }

    const result = await askOpenAI(prompt.trim());

    res.json({ result });

  } catch (error) {
    console.error("CHAT ERROR:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// AI Writer
app.post("/api/writer", async (req, res) => {
  try {
    const prompt = req.body?.prompt;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        error: "Please enter a writing topic."
      });
    }

    const result = await askOpenAI(
      prompt.trim(),
      SYSTEM_PROMPT +
      "\nYou are also a professional writing assistant. Write clearly and creatively."
    );

    res.json({ result });

  } catch (error) {
    console.error("WRITER ERROR:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// Start Server
app.listen(PORT, "0.0.0.0", () => {
  console.log("================================");
  console.log("AI WORLD BACKEND STARTED");
  console.log("Founder: Abhinav");
  console.log("Provider: OpenAI");
  console.log("Model:", MODEL);
  console.log("Port:", PORT);
  console.log("API Configured:", Boolean(OPENAI_API_KEY));
  console.log("================================");
});
