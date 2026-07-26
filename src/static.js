export const HTML_CONTENT = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Global Chat</title>
  <style>\${CSS_CONTENT}</style>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
</head>
<body>
  <div class="chat-container">
    <header class="chat-header">
      <h1>Global Chat</h1>
      <span class="status" id="connection-status">Conectando...</span>
    </header>
    
    <div class="chat-messages" id="chat-messages">
      <!-- Los mensajes aparecerán aquí -->
    </div>
    
    <form class="chat-input-form" id="chat-form">
      <input 
        type="text" 
        id="message-input" 
        placeholder="Escribe un mensaje..." 
        autocomplete="off" 
        required 
      />
      <button type="submit">
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <line x1="22" y1="2" x2="11" y2="13"></line>
          <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
        </svg>
      </button>
    </form>
  </div>

  <script>\${JS_CONTENT}</script>
</body>
</html>`;

export const CSS_CONTENT = `:root {
  --bg-color: #f0f2f5;
  --chat-bg: #ffffff;
  --text-primary: #1c1e21;
  --text-secondary: #65676b;
  --accent-color: #0084ff;
  --message-bg: #e4e6eb;
  --message-own-bg: #0084ff;
  --message-own-text: #ffffff;
  --border-color: #ced0d4;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg-color: #18191a;
    --chat-bg: #242526;
    --text-primary: #e4e6eb;
    --text-secondary: #b0b3b8;
    --accent-color: #2e89ff;
    --message-bg: #3a3b3c;
    --message-own-bg: #2e89ff;
    --message-own-text: #ffffff;
    --border-color: #3e4042;
  }
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: 'Inter', sans-serif;
  background-color: var(--bg-color);
  color: var(--text-primary);
  display: flex; justify-content: center; align-items: center;
  height: 100vh; margin: 0;
}
.chat-container {
  width: 100%; max-width: 600px; height: 100vh;
  background-color: var(--chat-bg);
  display: flex; flex-direction: column;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}
@media (min-width: 600px) {
  .chat-container { height: 90vh; border-radius: 12px; overflow: hidden; }
}
.chat-header {
  padding: 16px 20px; border-bottom: 1px solid var(--border-color);
  display: flex; justify-content: space-between; align-items: center;
  background-color: var(--chat-bg); z-index: 10;
}
.chat-header h1 { font-size: 1.2rem; font-weight: 600; }
.status { font-size: 0.85rem; color: var(--text-secondary); display: flex; align-items: center; gap: 6px; }
.status::before { content: ''; display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: #ffaa00; }
.status.connected::before { background-color: #31a24c; }
.status.disconnected::before { background-color: #fa383e; }
.chat-messages { flex: 1; padding: 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
.message { max-width: 80%; padding: 10px 14px; border-radius: 18px; font-size: 0.95rem; line-height: 1.4; word-wrap: break-word; animation: fadeIn 0.2s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.message.others { background-color: var(--message-bg); color: var(--text-primary); align-self: flex-start; border-bottom-left-radius: 4px; }
.message.own { background-color: var(--message-own-bg); color: var(--message-own-text); align-self: flex-end; border-bottom-right-radius: 4px; }
.chat-input-form { padding: 16px 20px; border-top: 1px solid var(--border-color); display: flex; gap: 10px; background-color: var(--chat-bg); }
#message-input { flex: 1; padding: 12px 16px; border: 1px solid var(--border-color); border-radius: 24px; background-color: var(--bg-color); color: var(--text-primary); font-size: 0.95rem; outline: none; transition: border-color 0.2s; }
#message-input:focus { border-color: var(--accent-color); }
button[type="submit"] { background-color: var(--accent-color); color: white; border: none; border-radius: 50%; width: 44px; height: 44px; display: flex; justify-content: center; align-items: center; cursor: pointer; transition: opacity 0.2s; }
button[type="submit"]:hover { opacity: 0.9; }
button[type="submit"]:active { transform: scale(0.95); }`;

export const JS_CONTENT = `const sessionId = Math.random().toString(36).substring(2, 15);
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const messageInput = document.getElementById('message-input');
const statusElement = document.getElementById('connection-status');

// Construir la URL del WebSocket basada en la ruta actual
const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
const wsUrl = \`\${protocol}//\${window.location.host}/websocket\`;

let ws;

function connect() {
  ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    statusElement.textContent = 'Conectado';
    statusElement.className = 'status connected';
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      addMessageToDOM(data.text, data.senderId === sessionId);
    } catch (e) {
      console.error('Error procesando mensaje:', e);
    }
  };

  ws.onclose = () => {
    statusElement.textContent = 'Desconectado - Reconectando...';
    statusElement.className = 'status disconnected';
    setTimeout(connect, 1000);
  };

  ws.onerror = (error) => {
    console.error('Error de WebSocket:', error);
    ws.close();
  };
}

function addMessageToDOM(text, isOwn) {
  const messageDiv = document.createElement('div');
  messageDiv.className = \`message \${isOwn ? 'own' : 'others'}\`;
  messageDiv.textContent = text;
  
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = messageInput.value.trim();
  if (!text || !ws || ws.readyState !== WebSocket.OPEN) return;

  const message = {
    senderId: sessionId,
    text: text,
    timestamp: new Date().getTime()
  };

  ws.send(JSON.stringify(message));
  messageInput.value = '';
  messageInput.focus();
});

connect();`;

// Reemplazar los placeholders con el contenido real
export const FINAL_HTML = HTML_CONTENT.replace('${CSS_CONTENT}', CSS_CONTENT).replace('${JS_CONTENT}', JS_CONTENT);
