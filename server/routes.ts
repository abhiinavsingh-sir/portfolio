import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
// Import the enhanced YouTube implementation
import { getFullVideoInfo } from "./youtube_enhanced";
import { generateSummary } from "./gemini";
import { z } from "zod";
import { insertSummarySchema } from "@shared/schema";
import PDFDocument from 'pdfkit';
import path from 'path';

// Middleware to check if user is authenticated
const isAuthenticated = (req: Request, res: Response, next: Function) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup auth routes
  setupAuth(app);

  // Get user's summaries
  app.get("/api/summaries", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user!.id;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      
      const summaries = await storage.getSummariesByUserId(userId, limit);
      res.json(summaries);
    } catch (error) {
      console.error("Error fetching summaries:", error);
      res.status(500).json({ message: "Failed to fetch summaries" });
    }
  });

  // Get a specific summary
  app.get("/api/summaries/:id", isAuthenticated, async (req, res) => {
    try {
      const summaryId = parseInt(req.params.id);
      const summary = await storage.getSummaryById(summaryId);
      
      if (!summary) {
        return res.status(404).json({ message: "Summary not found" });
      }
      
      // Check if summary belongs to the current user
      if (summary.userId !== req.user!.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(summary);
    } catch (error) {
      console.error("Error fetching summary:", error);
      res.status(500).json({ message: "Failed to fetch summary" });
    }
  });

  // Create a new summary from YouTube URL
  app.post("/api/summarize", isAuthenticated, async (req, res) => {
    try {
      // Validate request body
      const schema = z.object({
        youtubeUrl: z.string().url("Invalid YouTube URL"),
      });
      
      const { youtubeUrl } = schema.parse(req.body);
      const userId = req.user!.id;
      
      // Check daily limit (5 summaries per day)
      const dailyCount = await storage.getUserDailySummaryCount(userId);
      if (dailyCount >= 5) {
        return res.status(403).json({ 
          message: "Daily limit exceeded. You can create up to 5 summaries per day." 
        });
      }
      
      // Get video info and subtitles
      const videoInfo = await getFullVideoInfo(youtubeUrl);
      
      // Generate summary using Gemini
      const summaryResult = await generateSummary(videoInfo.subtitles);
      
      // Create summary record
      const summary = await storage.createSummary({
        userId,
        videoId: videoInfo.videoId,
        videoTitle: videoInfo.title,
        videoUrl: videoInfo.url,
        videoDuration: videoInfo.duration,
        channelName: videoInfo.channelName,
        thumbnailUrl: videoInfo.thumbnailUrl,
        summary: summaryResult.summary,
        subtitleLanguage: videoInfo.subtitleLanguage || 'Unknown',
      });
      
      // Update daily summary count
      await storage.updateDailySummaryCount(
        userId, 
        dailyCount + 1, 
        new Date()
      );
      
      res.status(201).json(summary);
    } catch (error) {
      console.error("Error creating summary:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to create summary" });
    }
  });

  // Get daily usage info
  app.get("/api/usage", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user!.id;
      const dailyCount = await storage.getUserDailySummaryCount(userId);
      
      res.json({
        used: dailyCount,
        limit: 5,
        remaining: 5 - dailyCount
      });
    } catch (error) {
      console.error("Error fetching usage info:", error);
      res.status(500).json({ message: "Failed to fetch usage information" });
    }
  });

  // Generate PDF report
  app.get("/api/summaries/:id/pdf", isAuthenticated, async (req, res) => {
    try {
      const summaryId = parseInt(req.params.id);
      const summary = await storage.getSummaryById(summaryId);
      
      if (!summary) {
        return res.status(404).json({ message: "Summary not found" });
      }
      
      // Check if summary belongs to the current user
      if (summary.userId !== req.user!.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Create PDF document
      const doc = new PDFDocument({ margin: 50 });
      
      // Set response headers
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=summary-${summaryId}.pdf`);
      
      // Pipe PDF to response
      doc.pipe(res);
      
      // Add content to PDF
      doc.fontSize(25).text('YouTube Video Summary Report', { align: 'center' });
      doc.moveDown();
      
      // Introduction
      doc.fontSize(16).text('Introduction', { underline: true });
      doc.fontSize(12).text('This report provides an AI-generated summary of a YouTube video using the Gemini API.');
      doc.moveDown();
      
      // Problem
      doc.fontSize(16).text('Problem', { underline: true });
      doc.fontSize(12).text('People often don\'t have time to watch lengthy YouTube videos but still want to extract the key information.');
      doc.moveDown();
      
      // Solution
      doc.fontSize(16).text('Solution', { underline: true });
      doc.fontSize(12).text('Our AI-powered summarization tool extracts video subtitles and processes them to generate concise summaries.');
      doc.moveDown();
      
      // Algorithm
      doc.fontSize(16).text('Algorithm Used', { underline: true });
      doc.fontSize(12).text('The system uses Google\'s Gemini API to process and understand video content, generating human-like summaries.');
      doc.moveDown();
      
      // Video Information
      doc.fontSize(16).text('Video Information', { underline: true });
      doc.fontSize(12).text(`Title: ${summary.videoTitle}`);
      doc.fontSize(12).text(`Channel: ${summary.channelName}`);
      doc.fontSize(12).text(`URL: ${summary.videoUrl}`);
      if (summary.videoDuration) doc.fontSize(12).text(`Duration: ${summary.videoDuration}`);
      if (summary.subtitleLanguage) doc.fontSize(12).text(`Subtitles: ${summary.subtitleLanguage}`);
      doc.moveDown();
      
      // Summary
      doc.fontSize(16).text('Video Summary', { underline: true });
      doc.fontSize(12).text(summary.summary);
      doc.moveDown();
      
      // Technology Stack
      doc.fontSize(16).text('Technology Stack', { underline: true });
      doc.fontSize(12).text('- Frontend: React with Asternity UI (Cyberpunk theme)');
      doc.fontSize(12).text('- Backend: Node.js with Express');
      doc.fontSize(12).text('- Database: PostgreSQL');
      doc.fontSize(12).text('- AI: Google Gemini API');
      doc.fontSize(12).text('- Subtitles: YouTube Transcript API');
      doc.moveDown();
      
      // Daily Limit
      doc.fontSize(16).text('Daily Limit', { underline: true });
      doc.fontSize(12).text('Users are limited to 5 summaries per day to ensure fair usage of resources.');
      doc.moveDown();
      
      // Developer Credit
      doc.fontSize(16).text('Developer Credit', { underline: true });
      doc.fontSize(12).text('Developed by Pawan Singh');
      doc.moveDown();
      
      // Finalize the PDF
      doc.end();
      
    } catch (error) {
      console.error("Error generating PDF:", error);
      res.status(500).json({ message: "Failed to generate PDF" });
    }
  });

  // Serve the cyberpunk presentation HTML file
  app.get("/presentation", (req, res) => {
    try {
      const presentationPath = path.resolve(process.cwd(), 'cyberpunk_presentation_new.html');
      res.sendFile(presentationPath);
    } catch (error) {
      console.error("Error serving presentation:", error);
      res.status(500).send("Failed to load presentation");
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
