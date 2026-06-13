import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, watchProgressTable, watchlistTable, contentTable, userPreferencesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "slataflix-secret-key-change-in-prod";

async function getUserId(req: any): Promise<string | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  try {
    const payload = jwt.verify(authHeader.slice(7), JWT_SECRET) as { userId: string };
    return payload.userId;
  } catch { return null; }
}

function serializeContent(c: any) {
  return {
    id: c.id, title: c.title, description: c.description, type: c.type,
    posterUrl: c.posterUrl, backdropUrl: c.backdropUrl, year: c.year,
    rating: c.rating, genres: c.genres || [], seasons: c.seasons,
    duration: c.duration,
    createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : c.createdAt,
  };
}

router.get("/user/progress", async (req, res) => {
  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const rows = await db.select().from(watchProgressTable).where(eq(watchProgressTable.userId, userId));
  const result = [];
  for (const row of rows) {
    const contents = await db.select().from(contentTable).where(eq(contentTable.id, row.contentId)).limit(1);
    if (contents.length) {
      result.push({
        id: row.id, userId: row.userId, contentId: row.contentId, episodeId: row.episodeId,
        progressSeconds: row.progressSeconds, durationSeconds: row.durationSeconds,
        completed: row.completed,
        updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : row.updatedAt,
        content: serializeContent(contents[0]),
      });
    }
  }
  res.json(result);
});

router.put("/user/progress/:contentId", async (req, res) => {
  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { contentId } = req.params;
  const { episodeId, progressSeconds, durationSeconds, completed } = req.body;

  const existing = await db.select().from(watchProgressTable)
    .where(and(eq(watchProgressTable.userId, userId), eq(watchProgressTable.contentId, contentId)))
    .limit(1);

  let row;
  if (existing.length) {
    const updated = await db.update(watchProgressTable)
      .set({ episodeId: episodeId || null, progressSeconds, durationSeconds, completed: completed || false })
      .where(and(eq(watchProgressTable.userId, userId), eq(watchProgressTable.contentId, contentId)))
      .returning();
    row = updated[0];
  } else {
    const inserted = await db.insert(watchProgressTable).values({
      id: randomUUID(), userId, contentId, episodeId: episodeId || null,
      progressSeconds, durationSeconds, completed: completed || false,
    }).returning();
    row = inserted[0];
  }

  const contents = await db.select().from(contentTable).where(eq(contentTable.id, contentId)).limit(1);
  res.json({
    id: row.id, userId: row.userId, contentId: row.contentId, episodeId: row.episodeId,
    progressSeconds: row.progressSeconds, durationSeconds: row.durationSeconds,
    completed: row.completed,
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : row.updatedAt,
    content: contents.length ? serializeContent(contents[0]) : null,
  });
});

router.get("/user/watchlist", async (req, res) => {
  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const rows = await db.select().from(watchlistTable).where(eq(watchlistTable.userId, userId));
  const result = [];
  for (const row of rows) {
    const contents = await db.select().from(contentTable).where(eq(contentTable.id, row.contentId)).limit(1);
    if (contents.length) result.push(serializeContent(contents[0]));
  }
  res.json(result);
});

router.post("/user/watchlist/:contentId", async (req, res) => {
  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { contentId } = req.params;
  await db.insert(watchlistTable).values({ id: randomUUID(), userId, contentId }).onConflictDoNothing();
  res.json({ success: true, message: "Added to watchlist" });
});

router.delete("/user/watchlist/:contentId", async (req, res) => {
  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { contentId } = req.params;
  await db.delete(watchlistTable).where(and(eq(watchlistTable.userId, userId), eq(watchlistTable.contentId, contentId)));
  res.json({ success: true, message: "Removed from watchlist" });
});

router.get("/user/preferences", async (req, res) => {
  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const prefs = await db.select().from(userPreferencesTable).where(eq(userPreferencesTable.userId, userId)).limit(1);
  if (!prefs.length) {
    const inserted = await db.insert(userPreferencesTable).values({
      userId, language: "fr", autoplay: true, subtitles: false,
      subtitleLanguage: "fr", favoriteGenres: [],
    }).returning();
    return res.json(inserted[0]);
  }
  res.json(prefs[0]);
});

router.put("/user/preferences", async (req, res) => {
  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { language, autoplay, subtitles, subtitleLanguage, favoriteGenres } = req.body;

  const existing = await db.select().from(userPreferencesTable).where(eq(userPreferencesTable.userId, userId)).limit(1);
  let result;
  if (existing.length) {
    const updated = await db.update(userPreferencesTable)
      .set({ language, autoplay, subtitles, subtitleLanguage, favoriteGenres })
      .where(eq(userPreferencesTable.userId, userId))
      .returning();
    result = updated[0];
  } else {
    const inserted = await db.insert(userPreferencesTable).values({
      userId, language: language || "fr", autoplay: autoplay ?? true,
      subtitles: subtitles ?? false, subtitleLanguage: subtitleLanguage || "fr",
      favoriteGenres: favoriteGenres || [],
    }).returning();
    result = inserted[0];
  }
  res.json(result);
});

export default router;
