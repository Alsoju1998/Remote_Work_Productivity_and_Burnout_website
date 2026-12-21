// The agent and assessment use the same unified FastAPI service.
// If your Render API service has a different URL, change this one value.
const AGENT_API_BASE = "https://remote-work-productivity-and-burnout-api.onrender.com";

const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");
const sendButton = document.getElementById("sendButton");
const agentStatus = document.getElementById("agentStatus");
const statusDot = document.getElementById("statusDot");
const chatError = document.getElementById("chatError");
const conversationHistory = [];

function addBubble(text, role) {
  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${role}`;
  bubble.textContent = text;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function checkAgent() {
  try {
    const response = await fetch(`${AGENT_API_BASE}/agent/health`);
    if (!response.ok) throw new Error(`API returned HTTP ${response.status}`);
    const data = await response.json();
    if (!data.groq_configured) throw new Error("The API is running, but GROQ_API_KEY is not configured in Render.");
    agentStatus.textContent = `Assistant online · ${data.model || "Groq"}`;
    statusDot.classList.add("online");
  } catch (error) {
    agentStatus.textContent = "Assistant connection unavailable";
    chatError.textContent = `${error.message}. Check the API URL and Render deployment settings.`;
    chatError.style.display = "block";
  }
}

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = chatInput.value.trim();
  if (!message || sendButton.disabled) return;
  chatError.style.display = "none";
  addBubble(message, "user");
  conversationHistory.push({ role: "user", content: message });
  chatInput.value = "";
  sendButton.disabled = true;
  sendButton.textContent = "…";
  try {
    const response = await fetch(`${AGENT_API_BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history: conversationHistory.slice(-12) })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || `Request failed (HTTP ${response.status})`);
    if (!data.reply) throw new Error("The API returned no assistant reply.");
    addBubble(data.reply, "bot");
    conversationHistory.push({ role: "assistant", content: data.reply });
  } catch (error) {
    chatError.textContent = `I couldn't send your message: ${error.message}`;
    chatError.style.display = "block";
  } finally {
    sendButton.disabled = false;
    sendButton.textContent = "Send";
    chatInput.focus();
  }
});

checkAgent();
