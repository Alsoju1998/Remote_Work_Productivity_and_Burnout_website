const AGENT_API_BASE = "https://YOUR-REMOTEWELL-AGENT-API.onrender.com";
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");
const chatStatus = document.getElementById("chatStatus");
const sendButton = document.getElementById("sendButton");
const chatHistory = [];

function addMessage(role, text) {
  const item = document.createElement("div");
  item.className = `chat-message ${role}`;
  const label = document.createElement("span");
  label.className = "chat-message-label";
  label.textContent = role === "assistant" ? "RemoteWell Companion" : "You";
  const body = document.createElement("p");
  body.textContent = text;
  item.append(label, body);
  chatMessages.appendChild(item);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return item;
}

async function checkAgent() {
  try {
    const response = await fetch(`${AGENT_API_BASE}/health`);
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (!data.openai_configured) throw new Error("The agent's OpenAI key is not configured.");
    chatStatus.textContent = "Connected · ready to chat";
    chatStatus.className = "chat-status online";
  } catch (error) {
    chatStatus.textContent = error.message || "Agent unavailable · check service configuration";
    chatStatus.className = "chat-status offline";
  }
}

async function sendMessage(message) {
  addMessage("user", message);
  chatHistory.push({ role: "user", content: message });
  chatInput.value = "";
  sendButton.disabled = true;
  sendButton.textContent = "Thinking…";
  const waiting = addMessage("assistant", "Let me think about that…");
  try {
    const response = await fetch(`${AGENT_API_BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history: chatHistory.slice(0, -1) })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "The agent could not respond.");
    waiting.querySelector("p").textContent = data.reply;
    chatHistory.push({ role: "assistant", content: data.reply });
    if (chatHistory.length > 12) chatHistory.splice(0, chatHistory.length - 12);
  } catch (error) {
    waiting.querySelector("p").textContent = `${error.message} Please try again in a moment.`;
    waiting.classList.add("error");
    chatHistory.pop();
  } finally {
    sendButton.disabled = false;
    sendButton.textContent = "Send";
    chatInput.focus();
  }
}

chatForm.addEventListener("submit", event => {
  event.preventDefault();
  const message = chatInput.value.trim();
  if (message) sendMessage(message);
});
document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt));
});
addMessage("assistant", "Hi! I'm your RemoteWell companion. I can help you understand your wellbeing assessment, explore your work habits, and think through practical ways to support a healthier workday. What would you like to explore?");
checkAgent();
