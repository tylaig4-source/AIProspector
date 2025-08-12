import {
  users,
  searchTemplates,
  funnelStages,
  leads,
  oauthConfigs,
  type User,
  type UpsertUser,
  type SearchTemplate,
  type InsertSearchTemplate,
  type FunnelStage,
  type InsertFunnelStage,
  type Lead,
  type InsertLead,
  type LeadWithStage,
  type OauthConfig,
  type InsertOauthConfig,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Search template operations
  getSearchTemplates(userId: string): Promise<SearchTemplate[]>;
  createSearchTemplate(userId: string, template: InsertSearchTemplate): Promise<SearchTemplate>;
  deleteSearchTemplate(userId: string, templateId: string): Promise<void>;

  // Funnel stage operations
  getFunnelStages(userId: string): Promise<FunnelStage[]>;
  createFunnelStage(userId: string, stage: InsertFunnelStage): Promise<FunnelStage>;
  updateFunnelStage(userId: string, stageId: string, stage: Partial<InsertFunnelStage>): Promise<FunnelStage>;
  deleteFunnelStage(userId: string, stageId: string): Promise<void>;

  // Lead operations
  getLeads(userId: string, options?: { stageId?: string; limit?: number; offset?: number }): Promise<LeadWithStage[]>;
  createLead(userId: string, lead: InsertLead): Promise<Lead>;
  updateLead(userId: string, leadId: string, lead: Partial<InsertLead>): Promise<Lead>;
  deleteLead(userId: string, leadId: string): Promise<void>;
  getLeadByPlaceId(userId: string, placeId: string): Promise<Lead | undefined>;
  bulkCreateLeads(userId: string, leads: InsertLead[]): Promise<Lead[]>;

  // OAuth operations
  getOauthConfig(userId: string, provider: string): Promise<OauthConfig | undefined>;
  upsertOauthConfig(userId: string, config: InsertOauthConfig): Promise<OauthConfig>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Search template operations
  async getSearchTemplates(userId: string): Promise<SearchTemplate[]> {
    return await db
      .select()
      .from(searchTemplates)
      .where(eq(searchTemplates.userId, userId))
      .orderBy(desc(searchTemplates.createdAt));
  }

  async createSearchTemplate(userId: string, template: InsertSearchTemplate): Promise<SearchTemplate> {
    const [newTemplate] = await db
      .insert(searchTemplates)
      .values({ ...template, userId })
      .returning();
    return newTemplate;
  }

  async deleteSearchTemplate(userId: string, templateId: string): Promise<void> {
    await db
      .delete(searchTemplates)
      .where(and(eq(searchTemplates.id, templateId), eq(searchTemplates.userId, userId)));
  }

  // Funnel stage operations
  async getFunnelStages(userId: string): Promise<FunnelStage[]> {
    return await db
      .select()
      .from(funnelStages)
      .where(eq(funnelStages.userId, userId))
      .orderBy(funnelStages.position);
  }

  async createFunnelStage(userId: string, stage: InsertFunnelStage): Promise<FunnelStage> {
    // Get the next position
    const result = await db
      .select({ maxPosition: sql<number>`COALESCE(MAX(${funnelStages.position}), 0)` })
      .from(funnelStages)
      .where(eq(funnelStages.userId, userId));
    
    const nextPosition = (result[0]?.maxPosition || 0) + 1;

    const [newStage] = await db
      .insert(funnelStages)
      .values({ ...stage, userId, position: nextPosition })
      .returning();
    return newStage;
  }

  async updateFunnelStage(userId: string, stageId: string, stage: Partial<InsertFunnelStage>): Promise<FunnelStage> {
    const [updatedStage] = await db
      .update(funnelStages)
      .set(stage)
      .where(and(eq(funnelStages.id, stageId), eq(funnelStages.userId, userId)))
      .returning();
    return updatedStage;
  }

  async deleteFunnelStage(userId: string, stageId: string): Promise<void> {
    await db
      .delete(funnelStages)
      .where(and(eq(funnelStages.id, stageId), eq(funnelStages.userId, userId)));
  }

  // Lead operations
  async getLeads(userId: string, options: { stageId?: string; limit?: number; offset?: number } = {}): Promise<LeadWithStage[]> {
    let baseQuery = db
      .select({
        // Lead fields
        id: leads.id,
        userId: leads.userId,
        funnelStageId: leads.funnelStageId,
        name: leads.name,
        category: leads.category,
        address: leads.address,
        location: leads.location,
        rating: leads.rating,
        reviewCount: leads.reviewCount,
        googleMapsUrl: leads.googleMapsUrl,
        placeId: leads.placeId,
        phone: leads.phone,
        website: leads.website,
        email: leads.email,
        socialLinks: leads.socialLinks,
        enrichmentStatus: leads.enrichmentStatus,
        isActive: leads.isActive,
        createdAt: leads.createdAt,
        updatedAt: leads.updatedAt,
        // Funnel stage fields
        funnelStage: funnelStages,
      })
      .from(leads)
      .leftJoin(funnelStages, eq(leads.funnelStageId, funnelStages.id));

    // Apply where conditions
    let whereConditions = [eq(leads.userId, userId)];
    if (options.stageId) {
      whereConditions.push(eq(leads.funnelStageId, options.stageId));
    }

    let finalQuery = baseQuery.where(and(...whereConditions)).orderBy(desc(leads.createdAt));

    if (options.limit) {
      finalQuery = finalQuery.limit(options.limit);
    }

    if (options.offset) {
      finalQuery = finalQuery.offset(options.offset);
    }

    const result = await finalQuery;
    
    // Transform result to match LeadWithStage type
    return result.map((row: any) => ({
      id: row.id,
      userId: row.userId,
      funnelStageId: row.funnelStageId,
      name: row.name,
      category: row.category,
      address: row.address,
      location: row.location,
      rating: row.rating,
      reviewCount: row.reviewCount,
      googleMapsUrl: row.googleMapsUrl,
      placeId: row.placeId,
      phone: row.phone,
      website: row.website,
      email: row.email,
      socialLinks: row.socialLinks,
      enrichmentStatus: row.enrichmentStatus,
      isActive: row.isActive,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      funnelStage: row.funnelStage,
    }));
  }

  async createLead(userId: string, lead: InsertLead): Promise<Lead> {
    const [newLead] = await db
      .insert(leads)
      .values({ ...lead, userId })
      .returning();
    return newLead;
  }

  async updateLead(userId: string, leadId: string, lead: Partial<InsertLead>): Promise<Lead> {
    const [updatedLead] = await db
      .update(leads)
      .set({ ...lead, updatedAt: new Date() })
      .where(and(eq(leads.id, leadId), eq(leads.userId, userId)))
      .returning();
    return updatedLead;
  }

  async deleteLead(userId: string, leadId: string): Promise<void> {
    await db
      .delete(leads)
      .where(and(eq(leads.id, leadId), eq(leads.userId, userId)));
  }

  async getLeadByPlaceId(userId: string, placeId: string): Promise<Lead | undefined> {
    const [lead] = await db
      .select()
      .from(leads)
      .where(and(eq(leads.placeId, placeId), eq(leads.userId, userId)));
    return lead;
  }

  async bulkCreateLeads(userId: string, leadsData: InsertLead[]): Promise<Lead[]> {
    if (leadsData.length === 0) return [];
    
    const leadsWithUserId = leadsData.map(lead => ({ ...lead, userId }));
    return await db.insert(leads).values(leadsWithUserId).returning();
  }

  // OAuth operations
  async getOauthConfig(userId: string, provider: string): Promise<OauthConfig | undefined> {
    const [config] = await db
      .select()
      .from(oauthConfigs)
      .where(and(eq(oauthConfigs.userId, userId), eq(oauthConfigs.provider, provider)));
    return config;
  }

  async upsertOauthConfig(userId: string, config: InsertOauthConfig): Promise<OauthConfig> {
    const [upsertedConfig] = await db
      .insert(oauthConfigs)
      .values({ ...config, userId })
      .onConflictDoUpdate({
        target: [oauthConfigs.userId, oauthConfigs.provider],
        set: {
          ...config,
          updatedAt: new Date(),
        },
      })
      .returning();
    return upsertedConfig;
  }
}

export const storage = new DatabaseStorage();
