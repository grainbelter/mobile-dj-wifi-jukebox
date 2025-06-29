const express = require('express');
const { createServer } = require('http');
const path = require('path');

const app = express();
const port = 3000;

// Serve static files from the dist/public directory
app.use(express.static(path.join(__dirname, 'dist', 'public')));

// Simple API endpoints for testing
app.get('/api/music', (req, res) => {
  res.json([
    { title: "Test Song 1", artist: "Test Artist 1", filePath: "/test1.mp3", fileName: "test1.mp3" },
    { title: "Test Song 2", artist: "Test Artist 2", filePath: "/test2.mp3", fileName: "test2.mp3" },
    { title: "Test Song 3", artist: "Test Artist 3", filePath: "/test3.mp3", fileName: "test3.mp3" }
  ]);
});

app.post('/api/rooms', (req, res) => {
  const roomCode = Math.floor(1000 + Math.random() * 9000).toString();
  res.json({ 
    id: 1, 
    code: roomCode, 
    hostId: 'test-host',
    createdAt: new Date().toISOString()
  });
});

app.get('/api/rooms/:code', (req, res) => {
  res.json({ 
    id: 1, 
    code: req.params.code, 
    hostId: 'test-host',
    createdAt: new Date().toISOString()
  });
});

app.get('/api/queue/:roomId', (req, res) => {
  res.json([]);
});

// Serve index.html for all other routes (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'public', 'index.html'));
});

const server = createServer(app);

server.listen(port, () => {
  console.log(`\n🎵 Mobile DJ Server running!`);
  console.log(`  Local:   http://localhost:${port}`);
  console.log(`  Network: http://192.168.254.122:${port}`);
  console.log(`\n📱 Test from your phone using the Network URL`);
  console.log(`   To stop the server, press Ctrl+C\n`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`Port ${port} is busy. Trying port ${port + 1}...`);
    server.listen(port + 1);
  } else {
    console.error('Server error:', err);
  }
});