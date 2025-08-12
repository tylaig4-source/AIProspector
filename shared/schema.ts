import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default('user'), // 'admin', 'user', 'agent'
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Search templates for saved search configurations
export const searchTemplates = pgTable("search_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar("name").notNull(),
  category: varchar("category"),
  location: varchar("location"),
  radius: integer("radius"),
  minRating: decimal("min_rating", { precision: 2, scale: 1 }),
  minReviews: integer("min_reviews"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Funnel stages
export const funnelStages = pgTable("funnel_stages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar("name").notNull(),
  position: integer("position").notNull(),
  color: varchar("color").default('#3B82F6'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Leads table
export const leads = pgTable("leads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  funnelStageId: varchar("funnel_stage_id").references(() => funnelStages.id),
  
  // Basic Google Maps data
  name: varchar("name").notNull(),
  category: varchar("category"),
  address: text("address"),
  location: varchar("location"),
  rating: decimal("rating", { precision: 2, scale: 1 }),
  reviewCount: integer("review_count"),
  googleMapsUrl: text("google_maps_url"),
  placeId: varchar("place_id").unique(),
  
  // Enriched data
  phone: varchar("phone"),
  website: text("website"),
  email: varchar("email"),
  socialLinks: jsonb("social_links"), // {facebook, instagram, linkedin, etc}
  enrichmentStatus: varchar("enrichment_status").default('pending'), // pending, processing, completed, failed
  
  // Status and metadata
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// OAuth configurations for Google Maps
export const oauthConfigs = pgTable("oauth_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  provider: varchar("provider").notNull(), // 'google_maps'
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  searchTemplates: many(searchTemplates),
  funnelStages: many(funnelStages),
  leads: many(leads),
  oauthConfigs: many(oauthConfigs),
}));

export const searchTemplatesRelations = relations(searchTemplates, ({ one }) => ({
  user: one(users, {
    fields: [searchTemplates.userId],
    references: [users.id],
  }),
}));

export const funnelStagesRelations = relations(funnelStages, ({ one, many }) => ({
  user: one(users, {
    fields: [funnelStages.userId],
    references: [users.id],
  }),
  leads: many(leads),
}));

export const leadsRelations = relations(leads, ({ one }) => ({
  user: one(users, {
    fields: [leads.userId],
    references: [users.id],
  }),
  funnelStage: one(funnelStages, {
    fields: [leads.funnelStageId],
    references: [funnelStages.id],
  }),
}));

export const oauthConfigsRelations = relations(oauthConfigs, ({ one }) => ({
  user: one(users, {
    fields: [oauthConfigs.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertSearchTemplateSchema = createInsertSchema(searchTemplates).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFunnelStageSchema = createInsertSchema(funnelStages).omit({
  id: true,
  userId: true,
  position: true,
  createdAt: true,
});

export const insertLeadSchema = createInsertSchema(leads).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOauthConfigSchema = createInsertSchema(oauthConfigs).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type SearchTemplate = typeof searchTemplates.$inferSelect;
export type InsertSearchTemplate = z.infer<typeof insertSearchTemplateSchema>;
export type FunnelStage = typeof funnelStages.$inferSelect;
export type InsertFunnelStage = z.infer<typeof insertFunnelStageSchema>;
export type Lead = typeof leads.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type OauthConfig = typeof oauthConfigs.$inferSelect;
export type InsertOauthConfig = z.infer<typeof insertOauthConfigSchema>;

// White label configurations
export const whitelabelConfigs = pgTable("whitelabel_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyName: varchar("company_name").notNull().default('LeadPro'),
  logoUrl: text("logo_url"),
  primaryColor: varchar("primary_color").default('#3B82F6'),
  secondaryColor: varchar("secondary_color").default('#1E40AF'),
  accentColor: varchar("accent_color").default('#10B981'),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Admin users
export const adminUsers = pgTable("admin_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  role: varchar("role").notNull().default('admin'), // admin, super_admin
  permissions: jsonb("permissions").default('{}'), // {users: true, plans: true, whitelabel: true}
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Subscription plans
export const subscriptionPlans = pgTable("subscription_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  billingInterval: varchar("billing_interval").notNull().default('monthly'), // monthly, yearly
  
  // Limits
  maxLeads: integer("max_leads").default(-1), // -1 = unlimited
  maxSearches: integer("max_searches").default(-1),
  maxEnrichments: integer("max_enrichments").default(-1),
  maxAutomations: integer("max_automations").default(-1),
  maxWebhooks: integer("max_webhooks").default(-1),
  
  // Features
  hasGoogleMapsIntegration: boolean("has_google_maps_integration").default(true),
  hasWhatsappIntegration: boolean("has_whatsapp_integration").default(false),
  hasAiFeatures: boolean("has_ai_features").default(false),
  hasApiAccess: boolean("has_api_access").default(false),
  hasCustomBranding: boolean("has_custom_branding").default(false),
  
  isActive: boolean("is_active").default(true),
  position: integer("position").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User subscriptions
export const userSubscriptions = pgTable("user_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  planId: varchar("plan_id").notNull().references(() => subscriptionPlans.id),
  
  // Asaas integration
  asaasCustomerId: varchar("asaas_customer_id"),
  asaasSubscriptionId: varchar("asaas_subscription_id"),
  
  status: varchar("status").notNull().default('active'), // active, canceled, past_due, trialing
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false),
  trialStart: timestamp("trial_start"),
  trialEnd: timestamp("trial_end"),
  
  // Usage tracking
  leadsUsed: integer("leads_used").default(0),
  searchesUsed: integer("searches_used").default(0),
  enrichmentsUsed: integer("enrichments_used").default(0),
  automationsUsed: integer("automations_used").default(0),
  webhooksUsed: integer("webhooks_used").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Payment history
export const paymentHistory = pgTable("payment_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  subscriptionId: varchar("subscription_id").references(() => userSubscriptions.id),
  
  asaasPaymentId: varchar("asaas_payment_id"),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status").notNull(), // paid, pending, overdue, canceled
  dueDate: timestamp("due_date"),
  paidDate: timestamp("paid_date"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations for new tables
export const adminUsersRelations = relations(adminUsers, ({ one }) => ({
  user: one(users, {
    fields: [adminUsers.userId],
    references: [users.id],
  }),
}));

export const subscriptionPlansRelations = relations(subscriptionPlans, ({ many }) => ({
  subscriptions: many(userSubscriptions),
}));

export const userSubscriptionsRelations = relations(userSubscriptions, ({ one, many }) => ({
  user: one(users, {
    fields: [userSubscriptions.userId],
    references: [users.id],
  }),
  plan: one(subscriptionPlans, {
    fields: [userSubscriptions.planId],
    references: [subscriptionPlans.id],
  }),
  payments: many(paymentHistory),
}));

export const paymentHistoryRelations = relations(paymentHistory, ({ one }) => ({
  user: one(users, {
    fields: [paymentHistory.userId],
    references: [users.id],
  }),
  subscription: one(userSubscriptions, {
    fields: [paymentHistory.subscriptionId],
    references: [userSubscriptions.id],
  }),
}));

// Insert schemas for new tables
export const insertWhitelabelConfigSchema = createInsertSchema(whitelabelConfigs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({
  id: true,
  createdAt: true,
});

export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserSubscriptionSchema = createInsertSchema(userSubscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPaymentHistorySchema = createInsertSchema(paymentHistory).omit({
  id: true,
  createdAt: true,
});

// Types for new tables
export type WhitelabelConfig = typeof whitelabelConfigs.$inferSelect;
export type InsertWhitelabelConfig = z.infer<typeof insertWhitelabelConfigSchema>;

export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;

export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;

export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type InsertUserSubscription = z.infer<typeof insertUserSubscriptionSchema>;

export type PaymentHistory = typeof paymentHistory.$inferSelect;
export type InsertPaymentHistory = z.infer<typeof insertPaymentHistorySchema>;

// Extended types with relations
export type LeadWithStage = Lead & {
  funnelStage: FunnelStage | null;
};

export type UserWithSubscription = User & {
  subscription: UserSubscription & {
    plan: SubscriptionPlan;
  } | null;
};

export type SubscriptionWithPlan = UserSubscription & {
  plan: SubscriptionPlan;
  payments: PaymentHistory[];
};
