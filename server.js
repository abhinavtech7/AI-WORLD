
const express = require("express");
const cors = require("cors");

const app = express();

const PORT = process.env.PORT || 5000;

// Ollama Configuration
const OLLAMA_URL = process.env.OLLAMA_URL;
const OLLAMA_SECRET = process.env.OLLAMA_SECRET;
const MODEL = process.env.OLLAMA_MODEL || "llama3.2:3b";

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

async function askOllama(prompt, system = SYSTEM_PROMPT) {
  if (!OLLAMA_URL) {
    throw new Error("OLLAMA_URL is not configured.");
  }

  if (!OLLAMA_SECRET) {
    throw new Error("OLLAMA_SECRET is not configured.");
  }

  const baseUrl = OLLAMA_URL.replace(/\/+$/, "");
  const apiUrl = baseUrl.endsWith("/api/chat")
    ? baseUrl
    : `${baseUrl}/api/chat`;

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OLLAMA_SECRET}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt }
        ],
        stream: false
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `Ollama API Error: ${response.status}`);
    }

    return data.message?.content || "AI did not return a response.";

  } catch (error) {
    console.error("OLLAMA ERROR:", error.message);
    throw error;
  }
}

app.get("/", (req, res) => {
  res.send("AI WORLD Backend is Running!");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "AI WORLD Backend Running",
    provider: "Ollama",
    model: MODEL,
    founder: "Abhinav",
    ollamaConfigured: Boolean(OLLAMA_URL),
    secretConfigured: Boolean(OLLAMA_SECRET)
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const prompt = req.body?.prompt;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        error: "Please enter a valid message."
      });
    }

    const result = await askOllama(prompt.trim());
    res.json({ result });

  } catch (error) {
    console.error("CHAT ERROR:", error.message);
    res.status(500).json({ error: error.message });
  }
});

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
    console.error("WRITER ERROR:", error.message);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("================================");
  console.log("AI WORLD BACKEND STARTED");
  console.log("Founder: Abhinav");
  console.log("Provider: Ollama");
  console.log("Model:", MODEL);
  console.log("Port:", PORT);
  console.log("Ollama Configured:", Boolean(OLLAMA_URL));
  console.log("Secret Configured:", Boolean(OLLAMA_SECRET));
  console.log("================================");
});
