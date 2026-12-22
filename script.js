
const API = "http://localhost:5000";

const IMAGE_API =
  "https://fancy-haze-f676.abhinavpatelpatel32.workers.dev/";

const toolData = {
  chat: {
    title: "Let's think it through.",
    label: "What would you like to ask?",
    placeholder: "Ask anything...",
    hint: "AI WORLD Chat",
    button: "Ask AI"
  },
  image: {
    title: "Picture your idea.",
    label: "Describe your image",
    placeholder: "A beautiful futuristic 3D city...",
    hint: "AI Image Generator",
    button: "Generate Image"
  },
  video: {
    title: "Bring a story to motion.",
    label: "Describe your video",
    placeholder: "A cinematic city at night...",
    hint: "AI Video Planner",
    button: "Create Video Plan"
  },
  voice: {
    title: "Give your words a voice.",
    label: "Enter your voice text",
    placeholder: "Type something...",
    hint: "Text To Speech",
    button: "Speak"
  },
  writer: {
    title: "Find the right words.",
    label: "What should we write?",
    placeholder: "Write a YouTube description...",
    hint: "AI Writer",
    button: "Write with AI"
  }
};

let active = "chat";
let generatedImageURL = null;

const $ = id => document.getElementById(id);

function showText(text) {
  const result = $("result");
  result.replaceChildren();

  const output = document.createElement("pre");
  output.textContent = text;
  output.style.whiteSpace = "pre-wrap";
  output.style.overflowWrap = "anywhere";
  output.style.fontFamily = "inherit";

  result.appendChild(output);
  addActionButtons(text);
}

function addActionButtons(text) {
  const result = $("result");
  const actions = document.createElement("div");

  actions.style.display = "flex";
  actions.style.gap = "10px";
  actions.style.flexWrap = "wrap";
  actions.style.marginTop = "15px";

  const copy = document.createElement("button");
  copy.textContent = "📋 Copy";

  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      copy.textContent = "✓ Copied";
    } catch {
      copy.textContent = "Copy unavailable";
    }
  };

  const download = document.createElement("button");
  download.textContent = "⬇ Download";

  download.onclick = () => {
    const blob = new Blob([text], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "AI-WORLD-Result.txt";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  actions.append(copy, download);
  result.appendChild(actions);
}

function chooseTool(key) {
  if (!toolData[key]) return;

  active = key;
  const data = toolData[key];

  $("workspace-title").textContent = data.title;
  $("prompt-label").textContent = data.label;
  $("prompt").placeholder = data.placeholder;
  $("tool-hint").textContent = data.hint;
  $("run-btn").textContent = data.button + " →";

  showText("✧ Your creative result will appear here.");

  $("studio").scrollIntoView({
    behavior: "smooth"
  });
}

document.querySelectorAll(".tool-card").forEach(card => {
  card.addEventListener("click", () => {
    chooseTool(card.dataset.tool);
  });
});

async function callAI(endpoint, prompt) {
  const response = await fetch(API + endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ prompt })
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Backend returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(
      data.error || "Request failed. HTTP " + response.status
    );
  }

  return data;
}

async function createImage(prompt, result) {
  result.textContent =
    "✨ AI WORLD is creating your image. Please wait...";

  const response = await fetch(IMAGE_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ prompt })
  });

  if (!response.ok) {
    let message = "Image generation failed.";

    try {
      const error = await response.json();
      message = error.error || message;
    } catch {}

    throw new Error(message);
  }

  const blob = await response.blob();

  if (!blob.type.startsWith("image/")) {
    throw new Error("The API did not return an image.");
  }

  if (generatedImageURL) {
    URL.revokeObjectURL(generatedImageURL);
  }

  generatedImageURL = URL.createObjectURL(blob);

  result.replaceChildren();

  const image = document.createElement("img");
  image.src = generatedImageURL;
  image.alt = "AI WORLD Generated Image";
  image.style.width = "100%";
  image.style.maxWidth = "650px";
  image.style.borderRadius = "16px";
  image.style.display = "block";
  image.style.margin = "auto";

  const download = document.createElement("a");
  download.href = generatedImageURL;
  download.download = "AI-WORLD-Image.png";
  download.textContent = "⬇ Download Image";
  download.style.display = "inline-block";
  download.style.marginTop = "18px";
  download.style.color = "#62c5ff";
  download.style.fontWeight = "bold";

  result.append(image, download);
}

async function runTool() {
  const prompt = $("prompt").value.trim();

  if (!prompt) {
    showText("Please enter something first.");
    return;
  }

  const button = $("run-btn");

  button.disabled = true;
  button.textContent = "Processing...";

  try {
    if (active === "chat") {
      const data = await callAI("/api/chat", prompt);
      showText(data.result || "No response received.");
    }

    else if (active === "writer") {
      const data = await callAI("/api/writer", prompt);
      showText(data.result || "No writing received.");
    }

    else if (active === "image") {
      await createImage(prompt, $("result"));
    }

    else if (active === "video") {
      const data = await callAI(
        "/api/chat",
        "Create a detailed video storyboard for this idea: " + prompt
      );

      showText(
        "VIDEO STORYBOARD\n\n" +
        data.result +
        "\n\nThis is a storyboard, not a rendered video."
      );
    }

    else if (active === "voice") {
      if (!window.speechSynthesis) {
        throw new Error("Speech is not supported in this browser.");
      }

      speechSynthesis.cancel();

      const speech = new SpeechSynthesisUtterance(prompt);
      speech.lang = "hi-IN";
      speech.rate = 1;

      speechSynthesis.speak(speech);
      showText("🔊 Speaking:\n\n" + prompt);
    }

  } catch (error) {
    showText("ERROR:\n" + error.message);
    console.error("AI WORLD ERROR:", error);
  }

  finally {
    button.disabled = false;
    button.textContent = toolData[active].button + " →";
  }
}

// Separate Image Generator section
async function generateAIImage() {
  const prompt = $("imagePrompt")?.value.trim();
  const result = $("imageResult");

  if (!prompt || !result) {
    if (result) result.textContent = "Please enter an image description!";
    return;
  }

  try {
    await createImage(prompt, result);
  } catch (error) {
    result.textContent = "ERROR: " + error.message;
    console.error(error);
  }
}

$("run-btn").addEventListener("click", runTool);

$("year").textContent = new Date().getFullYear();

const menu = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-wrap");

if (menu && nav) {
  menu.addEventListener("click", () => {
    nav.classList.toggle("menu-open");
  });
}

document.querySelectorAll(".nav-wrap nav a").forEach(link => {
  link.addEventListener("click", () => {
    nav?.classList.remove("menu-open");
  });
});

$("prompt").addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    runTool();
  }
});

console.log("AI WORLD frontend loaded successfully.");

async function generateVideoPlan() {
  const prompt = document.getElementById("videoPrompt").value.trim();
  const style = document.getElementById("videoStyle").value;
  const ratio = document.getElementById("videoRatio").value;
  const result = document.getElementById("videoResult");

  if (!prompt) {
    result.textContent = "Please describe your video first!";
    return;
  }

  result.textContent = "✨ AI WORLD is creating your storyboard...";

  try {
    const instruction = `
Create a detailed video storyboard.

Video Idea: ${prompt}
Video Style: ${style}
Aspect Ratio: ${ratio}

Include:
1. Video Title
2. Scene-by-scene descriptions
3. Camera movements
4. Lighting and visual effects
5. Background music suggestions
6. Voiceover and dialogues

Make it detailed and creative.
Remember: Create a storyboard, not an actual MP4 video.
`;

    const data = await callAI("/api/chat", instruction);

    result.textContent = data.result || "No storyboard received.";
    result.style.whiteSpace = "pre-wrap";

  } catch (error) {
    result.textContent = "ERROR: " + error.message;
  }
}
