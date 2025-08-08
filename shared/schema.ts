import { pgTable, text, varchar, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const quotes = pgTable("quotes", {
  id: varchar("id").primaryKey(),
  text: text("text").notNull(),
  author: text("author").notNull(),
  category: text("category").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey(),
  favoriteQuoteIds: text("favorite_quote_ids").array().default([]),
  fontSize: varchar("font_size").default("24"),
  overlayOpacity: varchar("overlay_opacity").default("30"),
  lastDailyQuoteId: varchar("last_daily_quote_id"),
  lastDailyQuoteDate: timestamp("last_daily_quote_date"),
  viewedQuotes: text("viewed_quotes").array().default([]),
});

export const insertQuoteSchema = createInsertSchema(quotes).omit({
  id: true,
  createdAt: true,
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({
  id: true,
});

export type Quote = typeof quotes.$inferSelect;
export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;

export const categories = [
  "motivation",
  "wisdom", 
  "success",
  "life",
  "happiness"
] as const;

export type Category = typeof categories[number];
