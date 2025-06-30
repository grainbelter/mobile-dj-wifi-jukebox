const express = require('express');
const { createServer } = require('http');
const { WebSocketServer } = require('ws');
const path = require('path');

const app = express();
const server = createServer(app);

// WebSocket server
const wss = new WebSocketServer({ server, path: '/ws' });

// In-memory storage
const rooms = new Map();
const queues = new Map();

// Generate room code
function generateRoomCode() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

// Sample music library
const sampleMusic = [
  { title: "Bohemian Rhapsody", artist: "Queen", album: "A Night at the Opera", filePath: "/music/queen-bohemian.mp3", fileName: "queen-bohemian.mp3" },
  { title: "Hotel California", artist: "Eagles", album: "Hotel California", filePath: "/music/eagles-hotel.mp3", fileName: "eagles-hotel.mp3" },
  { title: "Stairway to Heaven", artist: "Led Zeppelin", album: "Led Zeppelin IV", filePath: "/music/led-stairway.mp3", fileName: "led-stairway.mp3" },
  { title: "Sweet Child O' Mine", artist: "Guns N' Roses", album: "Appetite for Destruction", filePath: "/music/gnr-sweet.mp3", fileName: "gnr-sweet.mp3" },
  { title: "Imagine", artist: "John Lennon", album: "Imagine", filePath: "/music/lennon-imagine.mp3", fileName: "lennon-imagine.mp3" }
];

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'dist', 'public')));

// API Routes
app.get('/api/music', (req, res) => {
  res.json(sampleMusic);
});

app.post('/api/rooms', (req, res) => {
  const roomCode = generateRoomCode();
  const room = {
    id: rooms.size + 1,
    code: roomCode,
    hostId: 'host-' + Date.now(),
    createdAt: new Date().toISOString()
  };
  rooms.set(roomCode, room);
  queues.set(room.id, []);
  res.json(room);
});

app.get('/api/rooms/:code', (req, res) => {
  const room = rooms.get(req.params.code);
  if (room) {
    res.json(room);
  } else {
    res.status(404).json({ error: 'Room not found' });
  }
});

app.get('/api/queue/:roomId', (req, res) => {
  const roomId = parseInt(req.params.roomId);
  const queue = queues.get(roomId) || [];
  res.json(queue);
});

app.post('/api/queue/:roomId', (req, res) => {
  const roomId = parseInt(req.params.roomId);
  const queue = queues.get(roomId) || [];
  const queueItem = {
    id: Date.now(),
    ...req.body,
    position: queue.length,
    requestedBy: req.body.requestedBy || 'Guest'
  };
  queue.push(queueItem);
  queues.set(roomId, queue);
  
  // Broadcast to WebSocket clients
  wss.clients.forEach(client => {
    if (client.readyState === 1) { // WebSocket.OPEN
      client.send(JSON.stringify({
        type: 'queue_updated',
        data: { roomId, queue }
      }));
    }
  });
  
  res.json(queueItem);
});

// WebSocket handling
wss.on('connection', (ws) => {
  console.log('WebSocket client connected');
  
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());
      console.log('WebSocket message:', data);
      
      // Echo back for now
      ws.send(JSON.stringify({
        type: 'message_received',
        data: data
      }));
    } catch (error) {
      console.error('WebSocket message error:', error);
    }
  });
  
  ws.on('close', () => {
    console.log('WebSocket client disconnected');
  });
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'public', 'index.html'));
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🎵 Mobile DJ Server running on port ${PORT}`);
  console.log(`🌐 Ready for deployment!`);
});