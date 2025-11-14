import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Sponsor segment detected in a video
export const sponsorSegmentSchema = z.object({
  start: z.number().min(0),
  end: z.number().min(0),
  sponsor: z.string(),
  confidence: z.number().min(0).max(1),
});

export type SponsorSegment = z.infer<typeof sponsorSegmentSchema>;

// Complete detection result for a video
export const detectionResultSchema = z.object({
  videoId: z.string(),
  segments: z.array(sponsorSegmentSchema),
  sponsorDisclosure: z.boolean(),
  confidence: z.number().min(0).max(1),
  detectedAt: z.string().optional(),
});

export type DetectionResult = z.infer<typeof detectionResultSchema>;

// Request to detect sponsors
export const detectSponsorsRequestSchema = z.object({
  videoId: z.string().min(1),
});

export type DetectSponsorsRequest = z.infer<typeof detectSponsorsRequestSchema>;

// YouTube video metadata
export const videoMetadataSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  channelTitle: z.string().optional(),
  duration: z.string().optional(),
  paidPromotion: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
});

export type VideoMetadata = z.infer<typeof videoMetadataSchema>;

// Transcript entry with timestamp
export const transcriptEntrySchema = z.object({
  start: z.number(),
  text: z.string(),
});

export type TranscriptEntry = z.infer<typeof transcriptEntrySchema>;

// Settings for the extension
export const extensionSettingsSchema = z.object({
  autoSkip: z.boolean().default(false),
  showTimeline: z.boolean().default(true),
  showSkipButton: z.boolean().default(true),
  sensitivity: z.enum(['low', 'medium', 'high']).default('medium'),
});

export type ExtensionSettings = z.infer<typeof extensionSettingsSchema>;

// User table (keeping existing structure for auth if needed)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
