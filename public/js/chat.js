const chatToggle = document.getElementById("chat-toggle");
const chatClose = document.getElementById("chat-close");
const chatBox = document.getElementById("chat-box");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");

chatToggle.addEventListener("click", () => chatBox.classList.toggle("chat-hidden"));
chatClose.addEventListener("click", () => chatBox.classList.add("chat-hidden"));

function formatBotMessage(text) {
  const safe = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return safe
    .replace(
      /\[([^\]]+)\]\((\/listings\/[a-zA-Z0-9]+)\)/g,
      '<a href="$2" class="chat-listing-link">$1</a>'
    )
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/^\* /gm, "• ")
    .replace(/\n/g, "<br>");
}

function addMessage(text, sender) {
  const div = document.createElement("div");
  div.className = `msg ${sender}`;

  if (sender === "bot") {
    div.innerHTML = formatBotMessage(text);
  } else {
    div.textContent = text;
  }

  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = chatInput.value.trim();
  if (!message) return;

  addMessage(message, "user");
  chatInput.value = "";
  const loadingMsg = addMessage("Thinking...", "bot");

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    const data = await res.json();
    loadingMsg.innerHTML = formatBotMessage(data.reply || data.error || "No response.");
  } catch (err) {
    loadingMsg.textContent = "Network error. Please try again.";
  }
});