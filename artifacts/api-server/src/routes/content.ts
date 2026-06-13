import { Router } from "express";
import { db } from "@workspace/db";
import { contentTable, episodesTable } from "@workspace/db";
import { eq, like, or, desc } from "drizzle-orm";
import { randomUUID } from "crypto";

const router = Router();

function serializeContent(c: any) {
  return {
    id: c.id,
    title: c.title,
    description: c.description,
    type: c.type,
    posterUrl: c.posterUrl,
    backdropUrl: c.backdropUrl,
    year: c.year,
    rating: c.rating,
    genres: c.genres || [],
    seasons: c.seasons,
    duration: c.duration,
    createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : c.createdAt,
  };
}

function serializeEpisode(e: any) {
  return {
    id: e.id,
    contentId: e.contentId,
    season: e.season,
    episode: e.episode,
    title: e.title,
    description: e.description,
    duration: e.duration,
    videoUrl: e.videoUrl,
    thumbnailUrl: e.thumbnailUrl,
    airDate: e.airDate,
    createdAt: e.createdAt instanceof Date ? e.createdAt.toISOString() : e.createdAt,
  };
}

router.get("/content/featured", async (req, res) => {
  const items = await db.select().from(contentTable).where(eq(contentTable.featured, true)).limit(10);
  res.json(items.map(serializeContent));
});

router.get("/content/trending", async (req, res) => {
  const items = await db.select().from(contentTable).where(eq(contentTable.trending, true)).orderBy(desc(contentTable.createdAt)).limit(20);
  res.json(items.map(serializeContent));
});

router.get("/content/new-episodes", async (req, res) => {
  const recentEpisodes = await db.select().from(episodesTable).orderBy(desc(episodesTable.createdAt)).limit(10);
  const contentIds = [...new Set(recentEpisodes.map(e => e.contentId))];
  const contents: any[] = [];
  for (const id of contentIds) {
    const c = await db.select().from(contentTable).where(eq(contentTable.id, id)).limit(1);
    if (c.length) contents.push(c[0]);
  }
  res.json(contents.map(serializeContent));
});

router.get("/content/search", async (req, res) => {
  const { q, type } = req.query as { q: string; type?: string };
  if (!q) return res.json([]);

  const pattern = `%${q}%`;
  let items = await db.select().from(contentTable).where(
    or(like(contentTable.title, pattern), like(contentTable.description, pattern))
  );

  if (type && type !== "all") {
    items = items.filter(i => i.type === type);
  }

  res.json(items.map(serializeContent));
});

router.get("/content/:id", async (req, res) => {
  const { id } = req.params;
  const items = await db.select().from(contentTable).where(eq(contentTable.id, id)).limit(1);
  if (!items.length) return res.status(404).json({ error: "Not found" });
  const c = items[0];
  const episodes = await db.select().from(episodesTable).where(eq(episodesTable.contentId, id)).orderBy(episodesTable.season, episodesTable.episode);
  res.json({
    ...serializeContent(c),
    videoUrl: c.videoUrl,
    trailerUrl: c.trailerUrl,
    cast: c.cast || [],
    episodes: episodes.map(serializeEpisode),
  });
});

router.get("/content/:id/episodes", async (req, res) => {
  const { id } = req.params;
  const episodes = await db.select().from(episodesTable).where(eq(episodesTable.contentId, id)).orderBy(episodesTable.season, episodesTable.episode);
  res.json(episodes.map(serializeEpisode));
});

router.post("/content", async (req, res) => {
  const body = req.body;
  const item = await db.insert(contentTable).values({
    id: randomUUID(),
    title: body.title,
    description: body.description,
    type: body.type,
    posterUrl: body.posterUrl || null,
    backdropUrl: body.backdropUrl || null,
    year: body.year,
    rating: body.rating || null,
    genres: body.genres || [],
    seasons: body.seasons || null,
    duration: body.duration || null,
    videoUrl: body.videoUrl || null,
    trailerUrl: body.trailerUrl || null,
    cast: body.cast || [],
    featured: body.featured || false,
    trending: body.trending || false,
  }).returning();
  res.status(201).json(serializeContent(item[0]));
});

router.post("/content/:id/episodes/add", async (req, res) => {
  const { id } = req.params;
  const body = req.body;
  const ep = await db.insert(episodesTable).values({
    id: randomUUID(),
    contentId: id,
    season: body.season,
    episode: body.episode,
    title: body.title,
    description: body.description || null,
    duration: body.duration || null,
    videoUrl: body.videoUrl || null,
    thumbnailUrl: body.thumbnailUrl || null,
    airDate: body.airDate || null,
  }).returning();
  res.status(201).json(serializeEpisode(ep[0]));
});

export default router;
