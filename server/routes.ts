import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { wsMessageSchema, type WSMessage } from "@shared/schema";
import { musicLibrary } from "./music";
import path from "path";

interface ConnectedClient {
  ws: WebSocket;
  roomCode?: string;
  userName?: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  const clients = new Map<WebSocket, ConnectedClient>();

  // Generate a random 4-digit room code
  function generateRoomCode(): string {
    return Math.floor(1000 + Math.random() * 9000).toString();
  }

  // Broadcast message to all clients in a room
  function broadcastToRoom(roomCode: string, message: WSMessage) {
    for (const [ws, client] of clients.entries()) {
      if (client.roomCode === roomCode && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
      }
    }
  }

  // Get user count for a room
  function getRoomUserCount(roomCode: string): number {
    return Array.from(clients.values()).filter(client => client.roomCode === roomCode).length;
  }

  // API Routes
  app.post("/api/rooms", async (req, res) => {
    console.log('🏠 POST /api/rooms - Room creation request received');
    try {
      let roomCode: string;
      let existingRoom;
      
      console.log('🎲 Generating room code...');
      // Generate unique room code
      do {
        roomCode = generateRoomCode();
        console.log(`🎲 Generated code: ${roomCode}`);
        existingRoom = await storage.getRoomByCode(roomCode);
      } while (existingRoom);

      console.log('💾 Creating room in storage...');
      const room = await storage.createRoom({
        code: roomCode,
        hostId: req.sessionID || "anonymous",
      });

      console.log('✅ Room created successfully:', room);
      res.json(room);
    } catch (error) {
      console.error('❌ Error creating room:', error);
      console.error('❌ Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to create room" });
    }
  });

  app.get("/api/rooms/:code", async (req, res) => {
    try {
      const room = await storage.getRoomByCode(req.params.code);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      res.json(room);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch room" });
    }
  });

  app.get("/api/rooms/:code/queue", async (req, res) => {
    try {
      const room = await storage.getRoomByCode(req.params.code);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      
      const queue = await storage.getQueueByRoomId(room.id);
      res.json(queue);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch queue" });
    }
  });

  // Music library routes
  app.post("/api/music/scan", async (req, res) => {
    try {
      await musicLibrary.addSampleFiles(); // Add sample files if directory is empty
      const library = await musicLibrary.scanMusicDirectory();
      res.json({ message: "Music library scanned successfully", count: library.length, library });
    } catch (error) {
      res.status(500).json({ message: "Failed to scan music library" });
    }
  });

  app.get("/api/music/library", async (req, res) => {
    try {
      const { search, grouped } = req.query;
      
      if (search && typeof search === 'string') {
        const results = musicLibrary.searchLibrary(search);
        res.json(results);
      } else if (grouped === 'true') {
        const groupedLibrary = musicLibrary.getGroupedLibrary();
        res.json(groupedLibrary);
      } else {
        const library = musicLibrary.getLibrary();
        res.json(library);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch music library" });
    }
  });

  // Browse folders endpoint
  app.get("/api/browse-folders", async (req, res) => {
    try {
      const fs = await import('fs');
      const folderPath = req.query.path as string || './';
      
      console.log(`📁 Browsing folder: ${folderPath}`);
      
      // Normalize the path
      const normalizedPath = path.resolve(folderPath);
      
      const items = await fs.promises.readdir(normalizedPath, { withFileTypes: true });
      const folders = items
        .filter(item => item.isDirectory() && !item.name.startsWith('.'))
        .map(item => ({
          name: item.name,
          path: path.join(folderPath, item.name),
          isDirectory: true
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
      
      console.log(`✅ Found ${folders.length} folders in ${folderPath}`);
      res.json(folders);
    } catch (error) {
      console.error('Error browsing folders:', error);
      res.status(500).json({ 
        message: "Failed to browse folders", 
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Audio streaming endpoint
  app.get("/api/stream/:filePath(*)", async (req, res) => {
    try {
      const fs = await import('fs');
      const filePath = decodeURIComponent(req.params.filePath);
      const fullPath = path.resolve(filePath);
      
      console.log(`🎵 Streaming audio: ${fullPath}`);
      
      // Check if file exists
      if (!await fs.promises.access(fullPath).then(() => true).catch(() => false)) {
        return res.status(404).json({ message: "Audio file not found" });
      }
      
      const stat = await fs.promises.stat(fullPath);
      const fileSize = stat.size;
      const range = req.headers.range;
      
      if (range) {
        // Support range requests for audio seeking
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        const chunksize = (end - start) + 1;
        
        const stream = fs.createReadStream(fullPath, { start, end });
        
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunksize,
          'Content-Type': 'audio/mpeg',
        });
        
        stream.pipe(res);
      } else {
        // Full file
        res.writeHead(200, {
          'Content-Length': fileSize,
          'Content-Type': 'audio/mpeg',
          'Accept-Ranges': 'bytes',
        });
        
        fs.createReadStream(fullPath).pipe(res);
      }
    } catch (error) {
      console.error('Error streaming audio:', error);
      res.status(500).json({ message: "Failed to stream audio" });
    }
  });

  // Album art endpoint
  app.get("/api/album-art/:artist/:song", async (req, res) => {
    try {
      const artist = decodeURIComponent(req.params.artist);
      const song = decodeURIComponent(req.params.song);
      
      // Check if we have album art in our music library
      const musicFile = musicLibrary.getLibrary().find(file => 
        file.artist.toLowerCase() === artist.toLowerCase() && 
        file.title.toLowerCase() === song.toLowerCase()
      );
      
      if (musicFile?.albumArt) {
        // Serve existing album art
        const fs = await import('fs');
        const artPath = path.resolve(musicFile.albumArt);
        
        if (await fs.promises.access(artPath).then(() => true).catch(() => false)) {
          const artData = await fs.promises.readFile(artPath);
          res.set('Content-Type', 'image/jpeg');
          res.send(artData);
          return;
        }
      }
      
      // Generate a colorful placeholder
      res.status(404).json({ message: "Album art not found" });
    } catch (error) {
      console.error('Error serving album art:', error);
      res.status(500).json({ message: "Failed to serve album art" });
    }
  });

  // Scan specific folder endpoint
  app.post("/api/scan-folder", async (req, res) => {
    try {
      const { folderPath } = req.body;
      console.log(`🔍 Scanning folder: ${folderPath}`);
      
      if (!folderPath) {
        return res.status(400).json({ message: "Folder path is required" });
      }

      // Update the music library's directory and scan
      musicLibrary.setMusicDirectory(folderPath);
      const library = await musicLibrary.scanMusicDirectory();
      
      console.log(`✅ Found ${library.length} songs in ${folderPath}`);
      res.json(library);
    } catch (error) {
      console.error('Error scanning folder:', error);
      res.status(500).json({ message: "Failed to scan folder" });
    }
  });

  // Serve music files
  app.get("/api/music/file/:filename", (req, res) => {
    try {
      const filename = req.params.filename;
      const filePath = path.join("./songs", filename);
      
      // Simple security check
      if (filename.includes("..") || filename.includes("/")) {
        return res.status(400).json({ message: "Invalid filename" });
      }
      
      res.sendFile(path.resolve(filePath));
    } catch (error) {
      res.status(500).json({ message: "Failed to serve music file" });
    }
  });

  // Serve album art thumbnails
  app.get("/thumbnails/:filename", (req, res) => {
    try {
      const filename = req.params.filename;
      const thumbnailPath = path.join("./thumbnails", filename);
      
      // Simple security check
      if (filename.includes("..") || filename.includes("/")) {
        return res.status(400).json({ message: "Invalid filename" });
      }
      
      res.sendFile(path.resolve(thumbnailPath));
    } catch (error) {
      res.status(404).json({ message: "Thumbnail not found" });
    }
  });

  // WebSocket handling
  wss.on('connection', (ws) => {
    clients.set(ws, { ws });

    ws.on('message', async (data) => {
      try {
        const message = wsMessageSchema.parse(JSON.parse(data.toString()));
        const client = clients.get(ws);
        
        if (!client) return;

        switch (message.type) {
          case 'join_room': {
            const room = await storage.getRoomByCode(message.roomCode);
            if (!room) {
              ws.send(JSON.stringify({
                type: 'error',
                message: 'Room not found'
              } as WSMessage));
              return;
            }

            client.roomCode = message.roomCode;
            client.userName = message.userName || 'Anonymous';

            // Send current queue to the new user
            const queue = await storage.getQueueByRoomId(room.id);
            ws.send(JSON.stringify({
              type: 'queue_updated',
              roomCode: message.roomCode,
              queue: queue.map(item => ({
                id: item.id,
                songTitle: item.songTitle,
                songArtist: item.songArtist,
                songAlbum: item.songAlbum || undefined,
                filePath: item.filePath,
                duration: item.duration || undefined,
                requestedBy: item.requestedBy,
                position: item.position,
              }))
            } as WSMessage));

            // Broadcast updated user count
            const userCount = getRoomUserCount(message.roomCode);
            broadcastToRoom(message.roomCode, {
              type: 'user_count_updated',
              roomCode: message.roomCode,
              count: userCount
            });
            break;
          }

          case 'add_to_queue': {
            const room = await storage.getRoomByCode(message.roomCode);
            if (!room) {
              ws.send(JSON.stringify({
                type: 'error',
                message: 'Room not found'
              } as WSMessage));
              return;
            }

            const currentQueue = await storage.getQueueByRoomId(room.id);
            const nextPosition = currentQueue.length + 1;

            await storage.addToQueue({
              roomId: room.id,
              songTitle: message.songTitle,
              songArtist: message.songArtist,
              songAlbum: message.songAlbum,
              filePath: message.filePath,
              duration: message.duration,
              requestedBy: message.requestedBy,
              position: nextPosition,
            });

            // Get updated queue and broadcast to all clients in the room
            const updatedQueue = await storage.getQueueByRoomId(room.id);
            broadcastToRoom(message.roomCode, {
              type: 'queue_updated',
              roomCode: message.roomCode,
              queue: updatedQueue.map(item => ({
                id: item.id,
                songTitle: item.songTitle,
                songArtist: item.songArtist,
                songAlbum: item.songAlbum || undefined,
                filePath: item.filePath,
                duration: item.duration || undefined,
                requestedBy: item.requestedBy,
                position: item.position,
              }))
            });
            break;
          }
        }
      } catch (error) {
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Invalid message format'
        } as WSMessage));
      }
    });

    ws.on('close', () => {
      const client = clients.get(ws);
      if (client?.roomCode) {
        // Broadcast updated user count
        const userCount = getRoomUserCount(client.roomCode) - 1; // -1 because this client is disconnecting
        broadcastToRoom(client.roomCode, {
          type: 'user_count_updated',
          roomCode: client.roomCode,
          count: userCount
        });
      }
      clients.delete(ws);
    });
  });

  // Health check endpoint for network discovery
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'ok',
      name: 'Mobile DJ - WiFi Jukebox',
      version: '1.0.0',
      service: 'jukebox',
      connectedClients: clients.size
    });
  });

  return httpServer;
}
