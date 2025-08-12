import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertSearchTemplateSchema, 
  insertFunnelStageSchema,
  insertLeadSchema,
  insertOauthConfigSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Search template routes
  app.get('/api/search-templates', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const templates = await storage.getSearchTemplates(userId);
      res.json(templates);
    } catch (error) {
      console.error("Error fetching search templates:", error);
      res.status(500).json({ message: "Failed to fetch search templates" });
    }
  });

  app.post('/api/search-templates', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const templateData = insertSearchTemplateSchema.parse(req.body);
      const template = await storage.createSearchTemplate(userId, templateData);
      res.json(template);
    } catch (error) {
      console.error("Error creating search template:", error);
      res.status(500).json({ message: "Failed to create search template" });
    }
  });

  app.delete('/api/search-templates/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const templateId = req.params.id;
      await storage.deleteSearchTemplate(userId, templateId);
      res.json({ message: "Template deleted successfully" });
    } catch (error) {
      console.error("Error deleting search template:", error);
      res.status(500).json({ message: "Failed to delete search template" });
    }
  });

  // Funnel stage routes
  app.get('/api/funnel-stages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stages = await storage.getFunnelStages(userId);
      res.json(stages);
    } catch (error) {
      console.error("Error fetching funnel stages:", error);
      res.status(500).json({ message: "Failed to fetch funnel stages" });
    }
  });

  app.post('/api/funnel-stages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stageData = insertFunnelStageSchema.parse(req.body);
      const stage = await storage.createFunnelStage(userId, stageData);
      res.json(stage);
    } catch (error) {
      console.error("Error creating funnel stage:", error);
      res.status(500).json({ message: "Failed to create funnel stage" });
    }
  });

  app.put('/api/funnel-stages/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stageId = req.params.id;
      const stageData = insertFunnelStageSchema.partial().parse(req.body);
      const stage = await storage.updateFunnelStage(userId, stageId, stageData);
      res.json(stage);
    } catch (error) {
      console.error("Error updating funnel stage:", error);
      res.status(500).json({ message: "Failed to update funnel stage" });
    }
  });

  app.delete('/api/funnel-stages/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stageId = req.params.id;
      await storage.deleteFunnelStage(userId, stageId);
      res.json({ message: "Funnel stage deleted successfully" });
    } catch (error) {
      console.error("Error deleting funnel stage:", error);
      res.status(500).json({ message: "Failed to delete funnel stage" });
    }
  });

  // Lead routes
  app.get('/api/leads', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { stageId, limit, offset } = req.query;
      const options = {
        stageId: stageId as string,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
      };
      const leads = await storage.getLeads(userId, options);
      res.json(leads);
    } catch (error) {
      console.error("Error fetching leads:", error);
      res.status(500).json({ message: "Failed to fetch leads" });
    }
  });

  app.post('/api/leads', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const leadData = insertLeadSchema.parse(req.body);
      const lead = await storage.createLead(userId, leadData);
      res.json(lead);
    } catch (error) {
      console.error("Error creating lead:", error);
      res.status(500).json({ message: "Failed to create lead" });
    }
  });

  app.post('/api/leads/bulk', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const leadsData = z.array(insertLeadSchema).parse(req.body);
      const leads = await storage.bulkCreateLeads(userId, leadsData);
      res.json(leads);
    } catch (error) {
      console.error("Error creating leads:", error);
      res.status(500).json({ message: "Failed to create leads" });
    }
  });

  app.put('/api/leads/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const leadId = req.params.id;
      const leadData = insertLeadSchema.partial().parse(req.body);
      const lead = await storage.updateLead(userId, leadId, leadData);
      res.json(lead);
    } catch (error) {
      console.error("Error updating lead:", error);
      res.status(500).json({ message: "Failed to update lead" });
    }
  });

  app.delete('/api/leads/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const leadId = req.params.id;
      await storage.deleteLead(userId, leadId);
      res.json({ message: "Lead deleted successfully" });
    } catch (error) {
      console.error("Error deleting lead:", error);
      res.status(500).json({ message: "Failed to delete lead" });
    }
  });

  // Google Maps search route (placeholder for now)
  app.post('/api/google-maps/search', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { category, location, radius, minRating, minReviews } = req.body;

      // TODO: Implement actual Google Maps Places API integration
      // For now, return empty array - this will be enhanced with real API
      res.json({
        results: [],
        message: "Google Maps API integration not yet implemented. Please configure your Google Maps API key in the environment variables."
      });
    } catch (error) {
      console.error("Error performing Google Maps search:", error);
      res.status(500).json({ message: "Failed to perform Google Maps search" });
    }
  });

  // Data enrichment route (placeholder)
  app.post('/api/leads/:id/enrich', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const leadId = req.params.id;

      // Update lead status to processing
      await storage.updateLead(userId, leadId, { 
        enrichmentStatus: 'processing' 
      });

      // TODO: Implement actual data enrichment using Jina.ai or similar service
      // For now, just mark as completed
      const updatedLead = await storage.updateLead(userId, leadId, { 
        enrichmentStatus: 'completed' 
      });

      res.json(updatedLead);
    } catch (error) {
      console.error("Error enriching lead:", error);
      res.status(500).json({ message: "Failed to enrich lead data" });
    }
  });

  // OAuth configuration routes
  app.get('/api/oauth/:provider', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const provider = req.params.provider;
      const config = await storage.getOauthConfig(userId, provider);
      
      if (config) {
        // Don't expose sensitive tokens
        res.json({
          id: config.id,
          provider: config.provider,
          isActive: config.isActive,
          expiresAt: config.expiresAt,
        });
      } else {
        res.status(404).json({ message: "OAuth configuration not found" });
      }
    } catch (error) {
      console.error("Error fetching OAuth config:", error);
      res.status(500).json({ message: "Failed to fetch OAuth configuration" });
    }
  });

  app.post('/api/oauth/:provider', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const provider = req.params.provider;
      const configData = insertOauthConfigSchema.parse({ ...req.body, provider });
      const config = await storage.upsertOauthConfig(userId, configData);
      
      // Don't expose sensitive tokens
      res.json({
        id: config.id,
        provider: config.provider,
        isActive: config.isActive,
        expiresAt: config.expiresAt,
      });
    } catch (error) {
      console.error("Error saving OAuth config:", error);
      res.status(500).json({ message: "Failed to save OAuth configuration" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
