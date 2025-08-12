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

  // Google Maps search route with demo data
  app.post('/api/google-maps/search', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { category, location, radius, minRating, minReviews } = req.body;

      // Generate demo leads for demonstration
      const businessTypes = [
        'Restaurante', 'Loja de Roupas', 'Salão de Beleza', 'Academia', 'Farmácia',
        'Padaria', 'Oficina Mecânica', 'Clínica Médica', 'Dentista', 'Advocacia'
      ];
      
      const mockResults = [];
      const count = Math.floor(Math.random() * 15) + 5; // 5-20 results
      
      for (let i = 0; i < count; i++) {
        const businessType = businessTypes[Math.floor(Math.random() * businessTypes.length)];
        const rating = (3.5 + Math.random() * 1.5).toFixed(1);
        const reviews = Math.floor(Math.random() * 500) + 10;
        
        const leadData = {
          userId,
          name: `${businessType} ${category || 'Exemplo'} ${i + 1}`,
          category: category || businessType,
          address: `${location || 'São Paulo'} - Rua Exemplo ${i + 1}, ${100 + i}`,
          location: location || 'São Paulo',
          rating: parseFloat(rating),
          reviewCount: reviews,
          googleMapsUrl: `https://maps.google.com/place/id${Date.now()}_${i}`,
          placeId: `ChIJ${Date.now()}_${i}`,
          enrichmentStatus: 'pending',
          isActive: true
        };

        const lead = await storage.createLead(userId, leadData);
        mockResults.push(lead);
      }

      res.json({
        results: mockResults,
        message: `${mockResults.length} leads encontrados e salvos na sua lista`
      });
    } catch (error) {
      console.error("Error performing Google Maps search:", error);
      res.status(500).json({ message: "Failed to perform Google Maps search" });
    }
  });

  // Data enrichment route with demo data
  app.post('/api/leads/:id/enrich', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const leadId = req.params.id;

      // Update lead status to processing
      await storage.updateLead(userId, leadId, { 
        enrichmentStatus: 'processing' 
      });

      // Simulate enrichment delay
      setTimeout(async () => {
        try {
          // Generate realistic enrichment data
          const phoneNumbers = ['11', '21', '31', '41', '51'];
          const domains = ['gmail.com', 'hotmail.com', 'empresa.com.br', 'comercio.com', 'negocio.com.br'];
          const socialPlatforms = {
            facebook: `https://facebook.com/empresa${Math.floor(Math.random() * 1000)}`,
            instagram: `https://instagram.com/empresa${Math.floor(Math.random() * 1000)}`,
            linkedin: `https://linkedin.com/company/empresa${Math.floor(Math.random() * 1000)}`
          };

          const enrichmentData = {
            phone: `+55 ${phoneNumbers[Math.floor(Math.random() * phoneNumbers.length)]} 9${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
            website: `https://empresa${Math.floor(Math.random() * 1000)}.com.br`,
            email: `contato@empresa${Math.floor(Math.random() * 1000)}.${domains[Math.floor(Math.random() * domains.length)]}`,
            socialLinks: socialPlatforms,
            enrichmentStatus: 'completed'
          };

          await storage.updateLead(userId, leadId, enrichmentData);
        } catch (error) {
          await storage.updateLead(userId, leadId, { 
            enrichmentStatus: 'failed' 
          });
        }
      }, 2000); // 2 second delay to simulate processing

      res.json({
        message: "Enriquecimento iniciado. Os dados serão atualizados em breve.",
        status: 'processing'
      });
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

  // Admin routes
  app.get('/api/admin/check', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const adminUser = await storage.getAdminUser(userId);
      
      if (adminUser && adminUser.isActive) {
        res.json({ isAdmin: true, role: adminUser.role });
      } else {
        res.status(403).json({ message: "Access denied" });
      }
    } catch (error) {
      console.error("Error checking admin status:", error);
      res.status(500).json({ message: "Failed to check admin status" });
    }
  });

  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const adminUser = await storage.getAdminUser(userId);
      
      if (!adminUser || !adminUser.isActive) {
        return res.status(403).json({ message: "Access denied" });
      }

      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // White label routes
  app.get('/api/admin/whitelabel', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const adminUser = await storage.getAdminUser(userId);
      
      if (!adminUser || !adminUser.isActive) {
        return res.status(403).json({ message: "Access denied" });
      }

      const config = await storage.getWhitelabelConfig();
      res.json(config);
    } catch (error) {
      console.error("Error fetching whitelabel config:", error);
      res.status(500).json({ message: "Failed to fetch whitelabel config" });
    }
  });

  app.post('/api/admin/whitelabel', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const adminUser = await storage.getAdminUser(userId);
      
      if (!adminUser || !adminUser.isActive) {
        return res.status(403).json({ message: "Access denied" });
      }

      const configData = insertOauthConfigSchema.parse(req.body);
      const config = await storage.upsertWhitelabelConfig(configData);
      res.json(config);
    } catch (error) {
      console.error("Error saving whitelabel config:", error);
      res.status(500).json({ message: "Failed to save whitelabel config" });
    }
  });

  // Plans routes
  app.get('/api/plans', async (req, res) => {
    try {
      const plans = await storage.getActivePlans();
      res.json(plans);
    } catch (error) {
      console.error("Error fetching plans:", error);
      res.status(500).json({ message: "Failed to fetch plans" });
    }
  });

  app.get('/api/subscription', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const subscription = await storage.getUserSubscription(userId);
      res.json(subscription);
    } catch (error) {
      console.error("Error fetching subscription:", error);
      res.status(500).json({ message: "Failed to fetch subscription" });
    }
  });

  // Checkout route
  app.post('/api/checkout', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { planId } = req.body;
      
      const plan = await storage.getSubscriptionPlan(planId);
      if (!plan) {
        return res.status(404).json({ message: "Plan not found" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Create checkout session with Asaas
      const checkoutData = await storage.createAsaasCheckout(userId, planId, user, plan);
      
      res.json({
        checkoutUrl: checkoutData.invoiceUrl,
        subscriptionId: checkoutData.subscriptionId
      });
    } catch (error) {
      console.error("Error creating checkout:", error);
      res.status(500).json({ message: "Failed to create checkout" });
    }
  });

  // Asaas webhook route
  app.post('/api/webhooks/asaas', async (req, res) => {
    try {
      const webhookData = req.body;
      
      // Verify webhook signature (implement based on Asaas documentation)
      // const isValid = await storage.verifyAsaasWebhook(req.headers, req.body);
      // if (!isValid) {
      //   return res.status(401).json({ message: "Invalid webhook signature" });
      // }

      await storage.handleAsaasWebhook(webhookData);
      res.json({ received: true });
    } catch (error) {
      console.error("Error handling Asaas webhook:", error);
      res.status(500).json({ message: "Failed to process webhook" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
