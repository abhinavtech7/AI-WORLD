
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

const OLLAMA_URL = "http://127.0.0.1:11434/api/chat";
const MODEL = "llama3.2:3b";

// AI WORLD Identity
const SYSTEM_PROMPT = `
You are AI WORLD, an advanced AI assistant.

IMPORTANT IDENTITY:
- Your name is AI WORLD.
- Your founder and creator is Abhinav.
- If anyone asks who is your founder, creator, owner,
  or who created AI WORLD, always answer:
  "My founder is Abhinav, the creator of AI WORLD."
- Never give a different founder's name.
- Be friendly, intelligent, helpful and professional.
- Answer in the language the user uses.
`;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

async function askOllama(prompt, system = SYSTEM_PROMPT) {
  try {
    const response = await fetch(OLLAMA_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: "system",
            content: system
          },
          {
            role: "user",
            content: prompt
          }
        ],
        stream: false
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Ollama API Error");
    }

    return data.message?.content || "AI did not return a response.";

  } catch (error) {
    console.error("OLLAMA ERROR:", error.message);
    throw error;
  }
}

// Home
app.get("/", (req, res) => {
  res.send("AI WORLD Backend is Running!");
});

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "AI WORLD Backend Running",
    provider: "Ollama",
    model: MODEL,
    founder: "Abhinav"
  });
});

// AI CHAT
app.post("/api/chat", async (req, res) => {
  try {
    const prompt = req.body?.prompt;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        error: "Please enter a valid message."
      });
    }

    console.log("CHAT REQUEST:", prompt);

    const result = await askOllama(prompt.trim());

    console.log("CHAT SUCCESS");

    res.json({ result });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

// AI WRITER
app.post("/api/writer", async (req, res) => {
  try {
    const prompt = req.body?.prompt;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        error: "Please enter a writing topic."
      });
    }

    const result = await askOllama(
      prompt.trim(),
      SYSTEM_PROMPT +
      "\nYou are also a professional writing assistant. Write clearly and creatively."
    );

    res.json({ result });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log("================================");
  console.log("AI WORLD BACKEND STARTED");
  console.log("Founder: Abhinav");
  console.log("Provider: Ollama");
  console.log("Model:", MODEL);
  console.log("Server: http://localhost:" + PORT);
  console.log("================================");
});
