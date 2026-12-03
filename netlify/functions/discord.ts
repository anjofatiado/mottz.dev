export const config = { path: "/.netlify/functions/discord" };
type DiscordStatus = "online" | "idle" | "dnd" | "offline";
interface LanyardData {
  discord_user: { id: string; username: string; global_name?: string | null; avatar?: string | null; discriminator: string; };
  discord_status: DiscordStatus;
  activities: any[];
  spotify: any | null;
}
function getEnv(name: string): string {
  try {
    const netlifyEnv = (globalThis as any).Netlify?.env?.get?.(name) as string | undefined;
    if (netlifyEnv) return netlifyEnv;
  } catch {}
  return (process.env?.[name] as string) ?? "";
}
function avatarUrl(userId: string, avatar: string | null | undefined): string | null {
  if (!avatar) return null;
  return `https://cdn.discordapp.com/avatars/${userId}/${avatar}.png?size=128`;
}
export default async (req: Request): Promise<Response> => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "public, max-age=30",
  };
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  const userId = getEnv("DISCORD_USER_ID");
  const token = getEnv("DISCORD_BOT_TOKEN");
  if (!userId) {
    return new Response(JSON.stringify({ configured: false, error: "DISCORD_USER_ID nao configurado" }), { status: 503, headers });
  }
  let profile: any = null;
  if (token) {
    try {
      const r = await fetch(`https://discord.com/api/v10/users/${userId}`, { headers: { Authorization: `Bot ${token}` } });
      if (r.ok) profile = await r.json();
    } catch {}
  }
  let lanyard: LanyardData | null = null;
  try {
    const r = await fetch(`https://api.lanyard.rest/v1/users/${userId}`, { headers: { "User-Agent": "mottz-portfolio/2.1" } });
    if (r.ok) {
      const j = (await r.json()) as { success: boolean; data: LanyardData };
      if (j.success) lanyard = j.data;
    }
  } catch {}
  if (!profile && !lanyard) {
    return new Response(JSON.stringify({ configured: false, error: "Nao foi possivel buscar Discord" }), { status: 502, headers });
  }
  const username = profile?.username ?? lanyard?.discord_user.username ?? "mottz";
  const globalName = profile?.global_name ?? lanyard?.discord_user.global_name ?? username;
  const avatar = profile?.avatar ?? lanyard?.discord_user.avatar ?? null;
  const discriminator = profile?.discriminator ?? lanyard?.discord_user.discriminator ?? "0";
  const status: DiscordStatus = lanyard?.discord_status ?? "offline";
  const activities = lanyard?.activities ?? [];
  const customStatus = activities.find((a: any) => a.type === 4)?.state ?? null;
  const spotifyRaw = lanyard?.spotify ?? null;
  const spotify = spotifyRaw ? { trackId: spotifyRaw.track_id, song: spotifyRaw.song, artist: spotifyRaw.artist, album: spotifyRaw.album, albumArtUrl: spotifyRaw.album_art_url ?? null, timestamps: spotifyRaw.timestamps } : null;
  return new Response(JSON.stringify({ configured: true, userId, username, globalName, avatarUrl: avatarUrl(userId, avatar), discriminator, status, activities, spotify, customStatus, updatedAt: Date.now(), source: token ? "discord-api+lanyard" : "lanyard" }), { status: 200, headers });
};
