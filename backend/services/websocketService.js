class WebSocketService {
  constructor(wss) {
    this.wss = wss;
    this.clients = new Set();
  }

  initialize() {
    this.wss.on('connection', (ws) => {
      console.log('New WebSocket client connected');
      this.clients.add(ws);

      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message);
          this.handleMessage(ws, data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      });

      ws.on('close', () => {
        console.log('WebSocket client disconnected');
        this.clients.delete(ws);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.clients.delete(ws);
      });

      // Send welcome message
      ws.send(JSON.stringify({
        type: 'CONNECTED',
        data: { message: 'Connected to Canary Deployment System' }
      }));
    });
  }

  handleMessage(ws, data) {
    console.log('Received WebSocket message:', data);

    // Handle ping/pong
    if (data.type === 'PING') {
      ws.send(JSON.stringify({ type: 'PONG', timestamp: new Date() }));
    }
  }

  broadcast(message) {
    const payload = JSON.stringify(message);

    this.clients.forEach((client) => {
      if (client.readyState === 1) { // WebSocket.OPEN
        try {
          client.send(payload);
        } catch (error) {
          console.error('Error broadcasting to client:', error);
        }
      }
    });
  }

  send(ws, message) {
    if (ws.readyState === 1) {
      try {
        ws.send(JSON.stringify(message));
      } catch (error) {
        console.error('Error sending to client:', error);
      }
    }
  }

  getClientCount() {
    return this.clients.size;
  }
}

module.exports = WebSocketService;
