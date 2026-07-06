import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User model
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  dailySummaryCount: integer("daily_summary_count").default(0).notNull(),
  lastSummaryDate: timestamp("last_summary_date"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
});

// Video summary model
export const summaries = pgTable("summaries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  videoId: text("video_id").notNull(),
  videoTitle: text("video_title").notNull(),
  videoUrl: text("video_url").notNull(),
  videoDuration: text("video_duration"),
  channelName: text("channel_name"),
  thumbnailUrl: text("thumbnail_url"),
  summary: text("summary").notNull(),
  subtitleLanguage: text("subtitle_language").default("English"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSummarySchema = createInsertSchema(summaries).pick({
  userId: true,
  videoId: true,
  videoTitle: true,
  videoUrl: true,
  videoDuration: true,
  channelName: true,
  thumbnailUrl: true,
  summary: true,
  subtitleLanguage: true,
});

// Type definitions
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Summary = typeof summaries.$inferSelect;
export type InsertSummary = z.infer<typeof insertSummarySchema>;

// YouTube video extraction response structure
export type YouTubeVideoInfo = {
  videoId: string;
  title: string;
  url: string;
  duration: string;
  channelName: string;
  thumbnailUrl: string;
  subtitles: string;
  subtitleLanguage?: string;
};

// Gemini API response structure
export type GeminiSummaryResponse = {
  summary: string;
};
