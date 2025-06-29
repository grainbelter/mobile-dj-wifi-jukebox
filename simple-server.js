const express = require('express');
const { createServer } = require('http');
const { WebSocketServer } = require('ws');
const path = require('path');

const app = express();
const port = 3000;

// Serve static files from the dist/public directory
app.use(express.static(path.join(__dirname, 'dist', 'public')));

// Simple API endpoints
app.get('/api/music', (req, res) => {
  res.json([
    { title: "Sample Song 1", artist: "Sample Artist 1", filePath: "/sample1.mp3" },
    { title: "Sample Song 2", artist: "Sample Artist 2", filePath: "/sample2.mp3" },
    { title: "Sample Song 3", artist: "Sample Artist 3", filePath: "/sample3.mp3" }
  ]);
});

// Serve index.html for all other routes (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'public', 'index.html'));
});

const server = createServer(app);

// Simple WebSocket server
const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws) => {
  console.log('Client connected');
  
  ws.on('message', (message) => {
    console.log('Received:', message.toString());
    // Echo back for testing
    ws.send(JSON.stringify({ type: 'echo', data: message.toString() }));
  });
  
  ws.on('close', () => {
    console.log('Client disconnected');
  });
});

server.listen(port, 'localhost', () => {
  console.log(`Mobile DJ Server running on:`);
  console.log(`  Local:   http://localhost:${port}`);
  console.log(`  Network: http://192.168.254.122:${port}`);
  console.log('\nTo stop the server, press Ctrl+C');
});