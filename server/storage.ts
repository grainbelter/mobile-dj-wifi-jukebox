import { rooms, queueItems, type Room, type InsertRoom, type QueueItem, type InsertQueueItem } from "@shared/schema";
import { promises as fs } from 'fs';
import path from 'path';

export interface IStorage {
  // Room operations
  createRoom(room: InsertRoom): Promise<Room>;
  getRoomByCode(code: string): Promise<Room | undefined>;
  deleteRoom(id: number): Promise<void>;

  // Queue operations
  addToQueue(item: InsertQueueItem): Promise<QueueItem>;
  getQueueByRoomId(roomId: number): Promise<QueueItem[]>;
  clearQueue(roomId: number): Promise<void>;
  
  // Persistence
  saveData(): Promise<void>;
  loadData(): Promise<void>;
}

export class MemStorage implements IStorage {
  private rooms: Map<number, Room>;
  private queueItems: Map<number, QueueItem>;
  private currentRoomId: number;
  private currentQueueItemId: number;
  private dataDir = './data';
  private roomsFile = path.join(this.dataDir, 'rooms.json');
  private queueFile = path.join(this.dataDir, 'queue.json');

  constructor() {
    this.rooms = new Map();
    this.queueItems = new Map();
    this.currentRoomId = 1;
    this.currentQueueItemId = 1;
  }

  async createRoom(insertRoom: InsertRoom): Promise<Room> {
    const id = this.currentRoomId++;
    const room: Room = {
      ...insertRoom,
      id,
      createdAt: new Date(),
    };
    this.rooms.set(id, room);
    await this.saveData();
    return room;
  }

  async getRoomByCode(code: string): Promise<Room | undefined> {
    return Array.from(this.rooms.values()).find(room => room.code === code);
  }

  async deleteRoom(id: number): Promise<void> {
    this.rooms.delete(id);
    // Also delete associated queue items
    for (const [itemId, item] of this.queueItems.entries()) {
      if (item.roomId === id) {
        this.queueItems.delete(itemId);
      }
    }
    await this.saveData();
  }

  async addToQueue(insertItem: InsertQueueItem): Promise<QueueItem> {
    const id = this.currentQueueItemId++;
    const item: QueueItem = {
      id,
      roomId: insertItem.roomId,
      songTitle: insertItem.songTitle,
      songArtist: insertItem.songArtist,
      songAlbum: insertItem.songAlbum ?? null,
      filePath: insertItem.filePath,
      duration: insertItem.duration ?? null,
      trackNumber: insertItem.trackNumber ?? null,
      genre: insertItem.genre ?? null,
      year: insertItem.year ?? null,
      albumArt: insertItem.albumArt ?? null,
      requestedBy: insertItem.requestedBy,
      position: insertItem.position,
      votes: insertItem.votes ?? 0,
      createdAt: new Date(),
    };
    this.queueItems.set(id, item);
    await this.saveData();
    return item;
  }

  async getQueueByRoomId(roomId: number): Promise<QueueItem[]> {
    return Array.from(this.queueItems.values())
      .filter(item => item.roomId === roomId)
      .sort((a, b) => a.position - b.position);
  }

  async clearQueue(roomId: number): Promise<void> {
    for (const [itemId, item] of this.queueItems.entries()) {
      if (item.roomId === roomId) {
        this.queueItems.delete(itemId);
      }
    }
    await this.saveData();
  }

  async saveData(): Promise<void> {
    try {
      await fs.mkdir(this.dataDir, { recursive: true });
      
      const roomsData = {
        rooms: Array.from(this.rooms.entries()),
        currentRoomId: this.currentRoomId
      };
      
      const queueData = {
        queueItems: Array.from(this.queueItems.entries()),
        currentQueueItemId: this.currentQueueItemId
      };
      
      await Promise.all([
        fs.writeFile(this.roomsFile, JSON.stringify(roomsData, null, 2)),
        fs.writeFile(this.queueFile, JSON.stringify(queueData, null, 2))
      ]);
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }

  async loadData(): Promise<void> {
    try {
      const [roomsData, queueData] = await Promise.all([
        this.loadJsonFile(this.roomsFile),
        this.loadJsonFile(this.queueFile)
      ]);
      
      if (roomsData) {
        this.rooms = new Map(roomsData.rooms || []);
        this.currentRoomId = roomsData.currentRoomId || 1;
      }
      
      if (queueData) {
        this.queueItems = new Map(queueData.queueItems || []);
        this.currentQueueItemId = queueData.currentQueueItemId || 1;
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  private async loadJsonFile(filePath: string): Promise<any> {
    try {
      const data = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      return null;
    }
  }
}

export const storage = new MemStorage();
