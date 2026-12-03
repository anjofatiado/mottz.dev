export type DiscordStatus = "online" | "idle" | "dnd" | "offline";
export interface DiscordActivity {
  name: string;
  type: number;
  details?: string;
  state?: string;
  timestamps?: { start?: number; end?: number };
}
export interface DiscordPresence {
  configured: boolean;
  userId: string;
  username: string;
  globalName: string;
  avatarUrl: string | null;
  discriminator: string;
  status: DiscordStatus;
  activities: DiscordActivity[];
  spotify: {
    trackId: string;
    song: string;
    artist: string;
    album: string;
    albumArtUrl: string | null;
    timestamps: { start: number; end: number };
  } | null;
  customStatus: string | null;
  updatedAt: number;
  source: string;
}
const statusLabel: Record<DiscordStatus, string> = {
  online: "Online",
  idle: "Ausente",
  dnd: "Nao perturbe",
  offline: "Offline",
};
function statusColor(status: DiscordStatus): string {
  if (status === "online") return "#4ade80";
  if (status === "idle") return "#facc15";
  if (status === "dnd") return "#f87171";
  return "#71717a";
}
function formatElapsed(start?: number): string {
  if (!start) return "";
  const diff = Math.max(0, Date.now() - start);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "agora mesmo";
  if (mins < 60) return `ha ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `ha ${hours}h ${mins % 60}min`;
  return `ha ${Math.floor(hours / 24)}d`;
}
function mainActivity(activities: DiscordActivity[]): DiscordActivity | null {
  const filtered = activities.filter((a) => a.type !== 4);
  if (filtered.length === 0) return null;
  const game = filtered.find((a) => a.type === 0);
  return game ?? filtered[0];
}
export function renderDiscordCard(data: DiscordPresence | null, error = false): void {
  const card = document.getElementById("discordCard");
  if (!card) return;
  const statusDot = card.querySelector<HTMLElement>("[data-discord-status-dot]");
  const statusText = card.querySelector<HTMLElement>("[data-discord-status-text]");
  const avatar = card.querySelector<HTMLImageElement>("[data-discord-avatar]");
  const name = card.querySelector<HTMLElement>("[data-discord-name]");
  const user = card.querySelector<HTMLElement>("[data-discord-user]");
  const activityName = card.querySelector<HTMLElement>("[data-discord-activity]");
  const activityDetail = card.querySelector<HTMLElement>("[data-discord-detail]");
  const activityTime = card.querySelector<HTMLElement>("[data-discord-time]");
  const spotifyBox = card.querySelector<HTMLElement>("[data-discord-spotify]");
  if (!data || error) {
    if (statusDot) statusDot.style.background = "#71717a";
    if (statusText) statusText.textContent = "Discord offline";
    if (activityName) activityName.textContent = "Configure o bot para ver o RPC ao vivo";
    if (activityDetail) activityDetail.textContent = "DISCORD_BOT_TOKEN + DISCORD_USER_ID no Netlify";
    if (activityTime) activityTime.textContent = "";
    if (spotifyBox) spotifyBox.style.display = "none";
    return;
  }
  if (statusDot) statusDot.style.background = statusColor(data.status);
  if (statusText) statusText.textContent = statusLabel[data.status];
  if (avatar && data.avatarUrl) {
    avatar.src = data.avatarUrl;
    avatar.alt = data.username;
  }
  if (name) name.textContent = data.globalName || data.username;
  if (user) user.textContent = `@${data.username}`;
  const act = mainActivity(data.activities);
  if (data.customStatus && activityDetail) {
    activityDetail.textContent = data.customStatus;
  }
  if (act) {
    if (activityName) activityName.textContent = act.name;
    if (activityDetail) activityDetail.textContent = [act.details, act.state].filter(Boolean).join(" • ") || data.customStatus || "Em atividade";
    if (activityTime) activityTime.textContent = formatElapsed(act.timestamps?.start);
  } else if (data.status === "offline") {
    if (activityName) activityName.textContent = "Offline agora";
    if (activityDetail) activityDetail.textContent = "Sem atividade no momento";
    if (activityTime) activityTime.textContent = "";
  } else {
    if (activityName) activityName.textContent = "Online, sem jogo aberto";
    if (activityDetail) activityDetail.textContent = data.customStatus || "Disponivel";
    if (activityTime) activityTime.textContent = "";
  }
  if (spotifyBox) {
    if (data.spotify) {
      spotifyBox.style.display = "flex";
      const img = spotifyBox.querySelector<HTMLImageElement>("[data-spotify-img]");
      const song = spotifyBox.querySelector<HTMLElement>("[data-spotify-song]");
      const artist = spotifyBox.querySelector<HTMLElement>("[data-spotify-artist]");
      if (img && data.spotify.albumArtUrl) img.src = data.spotify.albumArtUrl;
      if (song) song.textContent = data.spotify.song;
      if (artist) artist.textContent = data.spotify.artist;
    } else {
      spotifyBox.style.display = "none";
    }
  }
}
export async function fetchDiscord(): Promise<DiscordPresence | null> {
  try {
    const res = await fetch("/api/discord", { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as DiscordPresence;
    return data;
  } catch {
    try {
      const userId = (document.getElementById("discordCard")?.dataset.userId ?? "").trim();
      if (!userId || userId.includes("SEU_")) return null;
      const res = await fetch(`https://api.lanyard.rest/v1/users/${userId}`);
      if (!res.ok) return null;
      const json = (await res.json()) as { data: any };
      const d = json.data;
      const avatar = d.discord_user?.avatar
        ? `https://cdn.discordapp.com/avatars/${d.discord_user.id}/${d.discord_user.avatar}.png?size=128`
        : null;
      return {
        configured: true,
        userId: d.discord_user.id,
        username: d.discord_user.username,
        globalName: d.discord_user.global_name ?? d.discord_user.username,
        avatarUrl: avatar,
        discriminator: d.discord_user.discriminator ?? "0",
        status: (d.discord_status as DiscordStatus) ?? "offline",
        activities: d.activities ?? [],
        spotify: d.spotify ?? null,
        customStatus: d.activities?.find((a: any) => a.type === 4)?.state ?? null,
        updatedAt: Date.now(),
        source: "lanyard-fallback",
      };
    } catch {
      return null;
    }
  }
}
export function initDiscord(): void {
  const card = document.getElementById("discordCard");
  if (!card) return;
  const load = async () => {
    const data = await fetchDiscord();
    renderDiscordCard(data, !data);
    const badge = document.getElementById("discordBadgeStatus");
    if (badge && data) {
      badge.textContent = statusLabel[data.status];
      badge.style.color = statusColor(data.status);
    }
  };
  load();
  setInterval(load, 30000);
}
export function discordToTerminalText(data: DiscordPresence | null): string {
  if (!data) return "Discord RPC indisponivel. Configure DISCORD_BOT_TOKEN + DISCORD_USER_ID no Netlify.";
  const act = mainActivity(data.activities);
  const lines = [
    `<strong>${data.globalName || data.username}</strong> (@${data.username}) — <strong>${statusLabel[data.status]}</strong>`,
    act ? `Atividade: <strong>${act.name}</strong> — ${[act.details, act.state].filter(Boolean).join(" • ")}` : "Sem atividade no momento",
    data.spotify ? `Spotify: <strong>${data.spotify.song}</strong> — ${data.spotify.artist}` : "",
    data.customStatus ? `Status: ${data.customStatus}` : "",
  ].filter(Boolean);
  return lines.join("<br>");
}
