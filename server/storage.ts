import { type User, type InsertUser, type DetectionResult } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Detection cache
  getCachedDetection(videoId: string): Promise<DetectionResult | undefined>;
  cacheDetection(videoId: string, result: DetectionResult): Promise<void>;
  
  // Statistics
  getStats(): Promise<{
    videosAnalyzed: number;
    sponsorsDetected: number;
    timeSaved: string;
    avgConfidence: number;
  }>;
  recordAnalysis(result: DetectionResult): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private detectionCache: Map<string, DetectionResult>;
  private analysisHistory: DetectionResult[];

  constructor() {
    this.users = new Map();
    this.detectionCache = new Map();
    this.analysisHistory = [];
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getCachedDetection(videoId: string): Promise<DetectionResult | undefined> {
    return this.detectionCache.get(videoId);
  }

  async cacheDetection(videoId: string, result: DetectionResult): Promise<void> {
    this.detectionCache.set(videoId, result);
  }

  async recordAnalysis(result: DetectionResult): Promise<void> {
    this.analysisHistory.push(result);
  }

  async getStats(): Promise<{
    videosAnalyzed: number;
    sponsorsDetected: number;
    timeSaved: string;
    avgConfidence: number;
  }> {
    const videosAnalyzed = this.analysisHistory.length;
    const sponsorsDetected = this.analysisHistory.reduce(
      (sum, result) => sum + result.segments.length,
      0
    );
    
    const totalTimeSavedSeconds = this.analysisHistory.reduce(
      (sum, result) => {
        const segmentTime = result.segments.reduce(
          (segSum, seg) => segSum + (seg.end - seg.start),
          0
        );
        return sum + segmentTime;
      },
      0
    );
    
    const timeSavedMinutes = Math.floor(totalTimeSavedSeconds / 60);
    const timeSaved = timeSavedMinutes > 0 ? `${timeSavedMinutes}m` : '0m';
    
    const totalConfidence = this.analysisHistory.reduce(
      (sum, result) => sum + result.confidence,
      0
    );
    const avgConfidence = videosAnalyzed > 0 ? totalConfidence / videosAnalyzed : 0;

    return {
      videosAnalyzed,
      sponsorsDetected,
      timeSaved,
      avgConfidence,
    };
  }
}

export const storage = new MemStorage();
