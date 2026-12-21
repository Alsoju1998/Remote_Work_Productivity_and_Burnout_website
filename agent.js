// RemoteWell chat UI — connects to the existing unified FastAPI + Groq service.
const AGENT_API_BASE = "https://remote-work-productivity-and-burnout-api.onrender.com";
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");
const sendButton = document.getElementById("sendButton");
const agentStatus = document.getElementById("agentStatus");
const statusDot = document.getElementById("statusDot");
const chatError = document.getElementById("chatError");
const chatSuggestions = document.getElementById("chatSuggestions");
const suggestionButtons = [...document.querySelectorAll(".chat-suggestion")];
const conversationHistory = [];

function appendInlineMarkdown(parent, text) {
  // Render only bold markers; all content is inserted as text nodes (no HTML injection).
  for (const part of text.split(/(\*\*[^*]+\*\*)/g)) {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      const strong = document.createElement("strong"); strong.textContent = part.slice(2, -2); parent.appendChild(strong);
    } else parent.appendChild(document.createTextNode(part));
  }
}
function renderAssistantText(container, text) {
  const lines = String(text || "").trim().split(/\r?\n/); let paragraph = []; let list = null;
  const flushParagraph = () => { if (!paragraph.length) return; const p=document.createElement("p"); appendInlineMarkdown(p,paragraph.join(" ")); container.appendChild(p); paragraph=[]; };
  const closeList = () => { if(list){container.appendChild(list);list=null;} };
  for(const rawLine of lines){ const line=rawLine.trim(); if(!line){flushParagraph();closeList();continue;}
    const bullet=line.match(/^(?:[-*•]|\d+[.)])\s+(.+)$/);
    if(bullet){flushParagraph();if(!list)list=document.createElement("ul");const li=document.createElement("li");appendInlineMarkdown(li,bullet[1]);list.appendChild(li);continue;}
    closeList(); if(/^#{1,3}\s+/.test(line)){flushParagraph();const h=document.createElement("h3");appendInlineMarkdown(h,line.replace(/^#{1,3}\s+/,""));container.appendChild(h);} else paragraph.push(line);
  }
  flushParagraph();closeList();
}
function addBubble(text, role) {
  const bubble=document.createElement("div"); bubble.className=`chat-bubble ${role}`;
  if(role==="bot")renderAssistantText(bubble,text);else bubble.textContent=text;
  chatMessages.appendChild(bubble);chatMessages.scrollTop=chatMessages.scrollHeight;return bubble;
}
async function checkAgent(){
  try{const response=await fetch(`${AGENT_API_BASE}/agent/health`);if(!response.ok)throw new Error(`API returned HTTP ${response.status}`);
    const data=await response.json();if(!data.groq_configured)throw new Error("The API is running, but GROQ_API_KEY is not configured in Render.");
    agentStatus.textContent=`Assistant online · ${data.model||"Groq"}`;statusDot.classList.add("online");
  }catch(error){agentStatus.textContent="Assistant connection unavailable";chatError.textContent=`${error.message}. Check the API URL and Render deployment settings.`;chatError.style.display="block";}
}
async function sendMessage(message){
  if(!message||sendButton.disabled)return;chatError.style.display="none";addBubble(message,"user");
  const previousHistory=conversationHistory.slice(-12);conversationHistory.push({role:"user",content:message});
  chatInput.value="";sendButton.disabled=true;sendButton.textContent="Thinking…";suggestionButtons.forEach(b=>b.disabled=true);if(chatSuggestions)chatSuggestions.style.display="none";
  const waiting=addBubble("Let me think about the most useful way to help…","bot");
  try{const response=await fetch(`${AGENT_API_BASE}/chat`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message,history:previousHistory})});
    const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.detail||`Request failed (HTTP ${response.status})`);if(!data.reply)throw new Error("The API returned no assistant reply.");
    waiting.replaceChildren();renderAssistantText(waiting,data.reply);conversationHistory.push({role:"assistant",content:data.reply});if(conversationHistory.length>16)conversationHistory.splice(0,conversationHistory.length-16);
  }catch(error){waiting.textContent=`I couldn't send your message: ${error.message}`;waiting.classList.add("error");conversationHistory.pop();chatError.textContent="Please check your connection and try again.";chatError.style.display="block";
  }finally{sendButton.disabled=false;sendButton.textContent="Send";suggestionButtons.forEach(b=>b.disabled=false);chatInput.focus();}
}
chatForm.addEventListener("submit",event=>{event.preventDefault();sendMessage(chatInput.value.trim());});
suggestionButtons.forEach(button=>button.addEventListener("click",()=>sendMessage(button.dataset.prompt||"")));
checkAgent();
