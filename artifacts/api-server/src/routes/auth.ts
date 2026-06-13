import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, userPreferencesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import { logger } from "../lib/logger";

const router = Router();

const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID!;
const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET!;
const JWT_SECRET = process.env.JWT_SECRET || "slataflix-secret-key-change-in-prod";

function getRedirectUri(req: any) {
  const proto = req.headers["x-forwarded-proto"] || req.protocol;
  const host = req.headers["x-forwarded-host"] || req.get("host");
  return `${proto}://${host}/api/auth/discord/callback`;
}

router.get("/auth/discord/url", (req, res) => {
  const redirectUri = getRedirectUri(req);
  const params = new URLSearchParams({
    client_id: DISCORD_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "identify email",
  });
  res.json({ url: `https://discord.com/api/oauth2/authorize?${params}` });
});

router.get("/auth/discord/callback", async (req, res) => {
  const { code } = req.query;
  if (!code || typeof code !== "string") {
    return res.status(400).json({ error: "Missing code" });
  }

  const redirectUri = getRedirectUri(req);

  try {
    const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: DISCORD_CLIENT_ID,
        client_secret: DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenRes.ok) {
      const err = await tokenRes.text();
      req.log.error({ err }, "Discord token exchange failed");
      return res.status(400).json({ error: "Token exchange failed" });
    }

    const tokenData = await tokenRes.json() as any;
    const { access_token, refresh_token } = tokenData;

    const userRes = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    if (!userRes.ok) {
      return res.status(400).json({ error: "Failed to fetch Discord user" });
    }

    const discordUser = await userRes.json() as any;

    const avatarUrl = discordUser.avatar
      ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
      : null;

    const existing = await db.select().from(usersTable).where(eq(usersTable.discordId, discordUser.id)).limit(1);

    let user;
    if (existing.length > 0) {
      const updated = await db.update(usersTable)
        .set({
          username: discordUser.username,
          discriminator: discordUser.discriminator || "0",
          avatar: avatarUrl,
          email: discordUser.email || null,
          accessToken: access_token,
          refreshToken: refresh_token,
        })
        .where(eq(usersTable.discordId, discordUser.id))
        .returning();
      user = updated[0];
    } else {
      const newUser = await db.insert(usersTable).values({
        id: randomUUID(),
        discordId: discordUser.id,
        username: discordUser.username,
        discriminator: discordUser.discriminator || "0",
        avatar: avatarUrl,
        email: discordUser.email || null,
        accessToken: access_token,
        refreshToken: refresh_token,
      }).returning();
      user = newUser[0];

      await db.insert(userPreferencesTable).values({
        userId: user.id,
        language: "fr",
        autoplay: true,
        subtitles: false,
        subtitleLanguage: "fr",
        favoriteGenres: [],
      }).onConflictDoNothing();
    }

    const token = jwt.sign({ userId: user.id, discordId: user.discordId }, JWT_SECRET, { expiresIn: "30d" });

    res.json({
      token,
      user: {
        id: user.id,
        discordId: user.discordId,
        username: user.username,
        discriminator: user.discriminator,
        avatar: user.avatar,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
      },
    });
  } catch (err) {
    req.log.error({ err }, "Auth callback error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/auth/me", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { userId: string };
    const users = await db.select().from(usersTable).where(eq(usersTable.id, payload.userId)).limit(1);
    if (!users.length) return res.status(401).json({ error: "User not found" });
    const u = users[0];
    res.json({
      id: u.id,
      discordId: u.discordId,
      username: u.username,
      discriminator: u.discriminator,
      avatar: u.avatar,
      email: u.email,
      createdAt: u.createdAt.toISOString(),
    });
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});

router.post("/auth/logout", (_req, res) => {
  res.json({ success: true, message: "Logged out" });
});

export default router;
