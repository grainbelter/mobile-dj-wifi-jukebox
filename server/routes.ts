import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { wsMessageSchema, type WSMessage } from "@shared/schema";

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
    try {
      let roomCode: string;
      let existingRoom;
      
      // Generate unique room code
      do {
        roomCode = generateRoomCode();
        existingRoom = await storage.getRoomByCode(roomCode);
      } while (existingRoom);

      const room = await storage.createRoom({
        code: roomCode,
        hostId: req.sessionID || "anonymous",
      });

      res.json(room);
    } catch (error) {
      res.status(500).json({ message: "Failed to create room" });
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

  return httpServer;
}
