import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";

const router = Router();

const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN!;
const GUILD_ID = "1494809290656055455";
const JWT_SECRET = process.env.JWT_SECRET || "slataflix-secret-key-change-in-prod";

async function getDiscordId(req: any): Promise<string | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  try {
    const payload = jwt.verify(authHeader.slice(7), JWT_SECRET) as { discordId: string };
    return payload.discordId;
  } catch {
    return null;
  }
}

router.get("/discord/voice-status", async (req, res) => {
  const discordId = await getDiscordId(req);

  if (!discordId) {
    return res.json({ inVoice: false, channelName: null, channelId: null, guildId: GUILD_ID });
  }

  try {
    const response = await fetch(
      `https://discord.com/api/v10/guilds/${GUILD_ID}/voice-states/${discordId}`,
      {
        headers: {
          Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
        },
      }
    );

    if (!response.ok) {
      return res.json({ inVoice: false, channelName: null, channelId: null, guildId: GUILD_ID });
    }

    const voiceState = await response.json() as any;

    if (!voiceState.channel_id) {
      return res.json({ inVoice: false, channelName: null, channelId: null, guildId: GUILD_ID });
    }

    const channelRes = await fetch(
      `https://discord.com/api/v10/channels/${voiceState.channel_id}`,
      {
        headers: { Authorization: `Bot ${DISCORD_BOT_TOKEN}` },
      }
    );

    let channelName = null;
    if (channelRes.ok) {
      const channel = await channelRes.json() as any;
      channelName = channel.name || null;
    }

    return res.json({
      inVoice: true,
      channelName,
      channelId: voiceState.channel_id,
      guildId: GUILD_ID,
    });
  } catch (err) {
    req.log.error({ err }, "Discord voice status error");
    return res.json({ inVoice: false, channelName: null, channelId: null, guildId: GUILD_ID });
  }
});

export default router;
