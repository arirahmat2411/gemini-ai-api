const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
let conversationHistory = [];

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const message = userInput.value.trim();
  if (!message) return;

  // Render user message
  appendMessage('user', message);
  conversationHistory.push({ role: 'user', text: message });
  userInput.value = '';

  // Placeholder bot message (Typing indicator)
  const thinkingId = 'thinking-' + Date.now();
  appendMessage('model', '...', thinkingId);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation: conversationHistory })
    });

    const data = await response.json();
    if (response.ok) {
      document.getElementById(thinkingId).innerText = data.result;
      conversationHistory.push({ role: 'model', text: data.result });
    }
  } catch (error) {
    document.getElementById(thinkingId).innerText = "Error: " + error.message;
  }
});

function appendMessage(role, text, id = null) {
  const msgDiv = document.createElement('div');
  msgDiv.className = `message ${role}`;
  if (id) msgDiv.id = id;
  msgDiv.innerText = text;
  chatBox.appendChild(msgDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
}