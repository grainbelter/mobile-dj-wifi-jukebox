import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  hostId: text("host_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const queueItems = pgTable("queue_items", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").references(() => rooms.id).notNull(),
  songTitle: text("song_title").notNull(),
  songArtist: text("song_artist").notNull(),
  songAlbum: text("song_album"),
  filePath: text("file_path").notNull(),
  duration: integer("duration"), // in seconds
  trackNumber: integer("track_number"),
  genre: text("genre"),
  year: integer("year"),
  albumArt: text("album_art"),
  requestedBy: text("requested_by").notNull(),
  position: integer("position").notNull(),
  votes: integer("votes").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertRoomSchema = createInsertSchema(rooms).omit({
  id: true,
  createdAt: true,
});

export const insertQueueItemSchema = createInsertSchema(queueItems).omit({
  id: true,
  createdAt: true,
});

export type Room = typeof rooms.$inferSelect;
export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type QueueItem = typeof queueItems.$inferSelect;
export type InsertQueueItem = z.infer<typeof insertQueueItemSchema>;

// WebSocket message types
export const wsMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("join_room"),
    roomCode: z.string().length(4),
    userName: z.string().optional(),
  }),
  z.object({
    type: z.literal("add_to_queue"),
    roomCode: z.string().length(4),
    songTitle: z.string(),
    songArtist: z.string(),
    songAlbum: z.string().optional(),
    filePath: z.string(),
    duration: z.number().optional(),
    requestedBy: z.string(),
  }),
  z.object({
    type: z.literal("queue_updated"),
    roomCode: z.string(),
    queue: z.array(z.object({
      id: z.number(),
      songTitle: z.string(),
      songArtist: z.string(),
      songAlbum: z.string().optional(),
      filePath: z.string(),
      duration: z.number().optional(),
      requestedBy: z.string(),
      position: z.number(),
    })),
  }),
  z.object({
    type: z.literal("user_count_updated"),
    roomCode: z.string(),
    count: z.number(),
  }),
  z.object({
    type: z.literal("error"),
    message: z.string(),
  }),
]);

export type WSMessage = z.infer<typeof wsMessageSchema>;
