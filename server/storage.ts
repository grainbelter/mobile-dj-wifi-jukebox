import { rooms, queueItems, type Room, type InsertRoom, type QueueItem, type InsertQueueItem } from "@shared/schema";

export interface IStorage {
  // Room operations
  createRoom(room: InsertRoom): Promise<Room>;
  getRoomByCode(code: string): Promise<Room | undefined>;
  deleteRoom(id: number): Promise<void>;

  // Queue operations
  addToQueue(item: InsertQueueItem): Promise<QueueItem>;
  getQueueByRoomId(roomId: number): Promise<QueueItem[]>;
  clearQueue(roomId: number): Promise<void>;
}

export class MemStorage implements IStorage {
  private rooms: Map<number, Room>;
  private queueItems: Map<number, QueueItem>;
  private currentRoomId: number;
  private currentQueueItemId: number;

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
  }

  async addToQueue(insertItem: InsertQueueItem): Promise<QueueItem> {
    const id = this.currentQueueItemId++;
    const item: QueueItem = {
      ...insertItem,
      id,
      createdAt: new Date(),
    };
    this.queueItems.set(id, item);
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
  }
}

export const storage = new MemStorage();
