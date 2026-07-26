import { FINAL_HTML } from './static.js';

// ==========================================
// 1. Worker Principal (Enrutador)
// ==========================================
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Servir la interfaz del chat
    if (url.pathname === '/') {
      return new Response(FINAL_HTML, {
        headers: { 'Content-Type': 'text/html;charset=UTF-8' },
      });
    }

    // Manejar la conexión de WebSockets redirigiéndola al Durable Object
    if (url.pathname === '/websocket') {
      // Validar que sea un request de actualización a WebSocket
      if (request.headers.get('Upgrade') !== 'websocket') {
        return new Response('Esperado un WebSocket', { status: 426 });
      }

      // Obtener el ID del Durable Object (usaremos una sala única global)
      const id = env.CHAT_ROOM.idFromName('global-room');
      const obj = env.CHAT_ROOM.get(id);

      // Pasar el request al Durable Object
      return obj.fetch(request);
    }

    return new Response('No encontrado', { status: 404 });
  }
};

// ==========================================
// 2. Durable Object (Sala de Chat)
// ==========================================
export class ChatRoom {
  constructor(state, env) {
    this.state = state;
    // Lista para mantener todas las sesiones (conexiones WebSocket) activas
    this.sessions = [];
  }

  async fetch(request) {
    // Aceptar la conexión WebSocket
    const webSocketPair = new WebSocketPair();
    const [client, server] = Object.values(webSocketPair);

    // Aceptar el websocket del lado del servidor
    server.accept();
    this.sessions.push(server);

    // Escuchar mensajes entrantes
    server.addEventListener('message', async (event) => {
      try {
        const message = event.data; // El JSON enviado por el cliente
        
        // Retransmitir a todas las sesiones (broadcast)
        this.broadcast(message);
      } catch (err) {
        console.error('Error procesando mensaje:', err);
      }
    });

    // Limpiar sesiones cuando el cliente se desconecta
    server.addEventListener('close', () => {
      this.sessions = this.sessions.filter((ws) => ws !== server);
    });

    server.addEventListener('error', () => {
      this.sessions = this.sessions.filter((ws) => ws !== server);
    });

    // Devolver el WebSocket al cliente que intentó conectarse
    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  // Método auxiliar para enviar mensajes a todos
  broadcast(message) {
    // Eliminar conexiones muertas e iterar sobre las activas
    this.sessions = this.sessions.filter((session) => {
      try {
        session.send(message);
        return true;
      } catch (err) {
        return false;
      }
    });
  }
}
