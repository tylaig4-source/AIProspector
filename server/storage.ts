import {
  users,
  searchTemplates,
  funnelStages,
  leads,
  oauthConfigs,
  whitelabelConfigs,
  adminUsers,
  subscriptionPlans,
  userSubscriptions,
  paymentHistory,
  type User,
  type UpsertUser,
  type SearchTemplate,
  type InsertSearchTemplate,
  type FunnelStage,
  type InsertFunnelStage,
  type Lead,
  type InsertLead,
  type OauthConfig,
  type InsertOauthConfig,
  type WhitelabelConfig,
  type InsertWhitelabelConfig,
  type AdminUser,
  type InsertAdminUser,
  type SubscriptionPlan,
  type InsertSubscriptionPlan,
  type UserSubscription,
  type InsertUserSubscription,
  type PaymentHistory,
  type InsertPaymentHistory,
  type LeadWithStage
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

  // WhiteLabel operations
  getWhitelabelConfig(userId: string): Promise<WhitelabelConfig | undefined>;
  upsertWhitelabelConfig(userId: string, config: InsertWhitelabelConfig): Promise<WhitelabelConfig>;

  // Admin User operations
  getAdminUser(id: string): Promise<AdminUser | undefined>;
  upsertAdminUser(user: InsertAdminUser): Promise<AdminUser>;

  // Subscription Plan operations
  getSubscriptionPlans(): Promise<SubscriptionPlan[]>;
  createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan>;
  updateSubscriptionPlan(planId: string, plan: Partial<InsertSubscriptionPlan>): Promise<SubscriptionPlan>;
  deleteSubscriptionPlan(planId: string): Promise<void>;

  // User Subscription operations
  getUserSubscription(userId: string): Promise<UserSubscription | undefined>;
  upsertUserSubscription(subscription: InsertUserSubscription): Promise<UserSubscription>;

  // Payment History operations
  getPaymentHistory(userId: string): Promise<PaymentHistory[]>;
  createPaymentHistory(payment: InsertPaymentHistory): Promise<PaymentHistory>;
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

  // WhiteLabel operations
  async getWhitelabelConfig(): Promise<WhitelabelConfig | undefined> {
    const [config] = await db
      .select()
      .from(whitelabelConfigs)
      .where(eq(whitelabelConfigs.isActive, true))
      .limit(1);
    return config;
  }

  async upsertWhitelabelConfig(config: InsertWhitelabelConfig): Promise<WhitelabelConfig> {
    const [upsertedConfig] = await db
      .insert(whitelabelConfigs)
      .values(config)
      .onConflictDoUpdate({
        target: whitelabelConfigs.id,
        set: {
          ...config,
          updatedAt: new Date(),
        },
      })
      .returning();
    return upsertedConfig;
  }

  // Admin User operations
  async getAdminUser(userId: string): Promise<AdminUser | undefined> {
    const [user] = await db.select().from(adminUsers).where(eq(adminUsers.userId, userId));
    return user;
  }

  async upsertAdminUser(user: InsertAdminUser): Promise<AdminUser> {
    const [upsertedUser] = await db
      .insert(adminUsers)
      .values(user)
      .onConflictDoUpdate({
        target: adminUsers.id,
        set: {
          ...user,
          updatedAt: new Date(),
        },
      })
      .returning();
    return upsertedUser;
  }

  // Subscription Plan operations
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    return await db.select().from(subscriptionPlans);
  }

  async createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan> {
    const [newPlan] = await db.insert(subscriptionPlans).values(plan).returning();
    return newPlan;
  }

  async updateSubscriptionPlan(planId: string, plan: Partial<InsertSubscriptionPlan>): Promise<SubscriptionPlan> {
    const [updatedPlan] = await db
      .update(subscriptionPlans)
      .set(plan)
      .where(eq(subscriptionPlans.id, planId))
      .returning();
    return updatedPlan;
  }

  async deleteSubscriptionPlan(planId: string): Promise<void> {
    await db.delete(subscriptionPlans).where(eq(subscriptionPlans.id, planId));
  }

  // User Subscription operations
  async getUserSubscription(userId: string): Promise<UserSubscription | undefined> {
    const [subscription] = await db
      .select()
      .from(userSubscriptions)
      .where(eq(userSubscriptions.userId, userId));
    return subscription;
  }

  async upsertUserSubscription(subscription: InsertUserSubscription): Promise<UserSubscription> {
    const [upsertedSubscription] = await db
      .insert(userSubscriptions)
      .values(subscription)
      .onConflictDoUpdate({
        target: userSubscriptions.userId,
        set: {
          ...subscription,
          updatedAt: new Date(),
        },
      })
      .returning();
    return upsertedSubscription;
  }

  // Payment History operations
  async getPaymentHistory(userId: string): Promise<PaymentHistory[]> {
    return await db
      .select()
      .from(paymentHistory)
      .where(eq(paymentHistory.userId, userId))
      .orderBy(desc(paymentHistory.createdAt));
  }

  async createPaymentHistory(payment: InsertPaymentHistory): Promise<PaymentHistory> {
    const [newPayment] = await db.insert(paymentHistory).values(payment).returning();
    return newPayment;
  }

  // Additional methods for admin functionality
  async getActivePlans(): Promise<SubscriptionPlan[]> {
    return await db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.isActive, true))
      .orderBy(subscriptionPlans.position);
  }

  async getSubscriptionPlan(planId: string): Promise<SubscriptionPlan | undefined> {
    const [plan] = await db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.id, planId));
    return plan;
  }

  async getAdminStats(): Promise<any> {
    // Mock stats for now
    return {
      totalUsers: 0,
      activeSubscriptions: 0,
      monthlyRevenue: 0,
      totalRevenue: 0,
    };
  }

  async createAsaasCheckout(userId: string, planId: string, user: any, plan: any): Promise<any> {
    // Mock Asaas integration - implement real integration later
    return {
      invoiceUrl: 'https://sandbox.asaas.com/invoice/mock',
      subscriptionId: 'mock_subscription_id'
    };
  }

  async handleAsaasWebhook(webhookData: any): Promise<void> {
    // Handle Asaas webhooks - implement later
    console.log('Received Asaas webhook:', webhookData);
  }
}

export const storage = new DatabaseStorage();