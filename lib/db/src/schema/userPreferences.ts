import { pgTable, text, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const userPreferencesTable = pgTable("user_preferences", {
  userId: text("user_id").primaryKey(),
  language: text("language").notNull().default("fr"),
  autoplay: boolean("autoplay").notNull().default(true),
  subtitles: boolean("subtitles").notNull().default(false),
  subtitleLanguage: text("subtitle_language").notNull().default("fr"),
  favoriteGenres: text("favorite_genres").array().notNull().default([]),
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferencesTable);
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type UserPreferences = typeof userPreferencesTable.$inferSelect;
