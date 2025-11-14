import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { detectSponsorsRequestSchema, type DetectionResult, videoMetadataSchema } from "@shared/schema";
import { getVideoMetadata, getVideoCaptions } from "./services/youtube";
import { analyzeSponsors, transcribeAudio } from "./services/openai";

export async function registerRoutes(app: Express): Promise<Server> {
  // CORS middleware for extension
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // Main sponsor detection endpoint
  app.post("/api/detect-sponsors", async (req, res) => {
    try {
      const validation = detectSponsorsRequestSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          error: "Invalid request", 
          details: validation.error.errors 
        });
      }

      const { videoId } = validation.data;
      
      // Check cache first
      const cached = await storage.getCachedDetection(videoId);
      if (cached) {
        console.log(`Returning cached result for video ${videoId}`);
        return res.json(cached);
      }

      console.log(`Analyzing video ${videoId}...`);

      // Step 1: Fetch video metadata
      const metadata = await getVideoMetadata(videoId);
      console.log(`Fetched metadata for: ${metadata.title}`);

      // Step 2: Try to get captions, fallback to Whisper if unavailable
      let transcript = await getVideoCaptions(videoId);
      
      if (!transcript) {
        console.log('Captions not available, would use Whisper for transcription');
        // In a real implementation, we would download audio and transcribe
        // For MVP, we'll create a mock transcript based on description
        transcript = [{
          start: 0,
          text: `Video title: ${metadata.title}. Description: ${metadata.description}`
        }];
      }

      // Step 3: Analyze with GPT
      const analysis = await analyzeSponsors({
        transcript,
        metadata: {
          title: metadata.title,
          description: metadata.description,
          paidPromotion: metadata.paidPromotion,
          tags: metadata.tags,
        },
      });

      // Step 4: Build result
      const result: DetectionResult = {
        videoId,
        segments: analysis.segments,
        sponsorDisclosure: analysis.sponsorDisclosure,
        confidence: analysis.confidence,
        detectedAt: new Date().toISOString(),
      };

      // Cache the result
      await storage.cacheDetection(videoId, result);
      await storage.recordAnalysis(result);

      console.log(`Analysis complete. Found ${result.segments.length} sponsor segments`);
      return res.json(result);

    } catch (error) {
      console.error('Error in detect-sponsors endpoint:', error);
      return res.status(500).json({ 
        error: "Failed to detect sponsors", 
        message: (error as Error).message 
      });
    }
  });

  // Get dashboard statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      return res.json(stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
      return res.status(500).json({ 
        error: "Failed to fetch statistics" 
      });
    }
  });

  // Get video metadata (returns typed VideoMetadata schema)
  app.get("/api/video/:videoId", async (req, res) => {
    try {
      const { videoId } = req.params;
      const metadata = await getVideoMetadata(videoId);
      
      // Validate response matches schema
      const validated = videoMetadataSchema.parse(metadata);
      return res.json(validated);
    } catch (error) {
      console.error('Error fetching video metadata:', error);
      return res.status(500).json({ 
        error: "Failed to fetch video metadata",
        message: (error as Error).message
      });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      services: {
        openai: !!process.env.OPENAI_API_KEY,
        youtube: !!process.env.YOUTUBE_API_KEY,
      }
    });
  });

  const httpServer = createServer(app);

  return httpServer;
}
