import {
  DEMO_SERVERS,
  type MinecraftServer,
  type ServerTag,
} from "@/lib/servers";

const API_BASE = "https://minecraftserve.rs/api/servers";
const PAGE_SIZE = 50;
const MAX_PAGES = 10;
const ACCENTS: MinecraftServer["accent"][] = [
  "lime",
  "violet",
  "orange",
  "blue",
  "pink",
  "cyan",
];

type PublicListing = {
  name?: string;
  slug?: string;
  url?: string;
  host?: string;
  port?: number;
  edition?: string;
  tagline?: string | null;
  tags?: string[];
  version?: string | null;
  online?: boolean;
  players?: { online?: number; max?: number };
  icon?: string | null;
  banner?: string | null;
  verified?: boolean;
};

type PublicListingResponse = {
  servers?: PublicListing[];
  page?: number;
  pages?: number;
  total?: number;
};

const TAG_LOOKUP: Record<string, ServerTag> = {
  survival: "Survival",
  smp: "SMP",
  modded: "Modded",
  forge: "Modded",
  fabric: "Modded",
  vanilla: "Vanilla",
  pvp: "PvP",
  pve: "PvE",
  skyblock: "Skyblock",
  prison: "Prison",
  factions: "Factions",
  roleplay: "Roleplay",
  rp: "Roleplay",
  minigames: "Minigames",
  minigame: "Minigames",
  economy: "Economy",
  anarchy: "Anarchy",
  cracked: "Cracked",
  offline: "Cracked",
};

function mapListing(listing: PublicListing, index: number): MinecraftServer | null {
  if (!listing.slug || !listing.name || !listing.host) return null;

  const edition: MinecraftServer["edition"] =
    listing.edition?.toLowerCase() === "bedrock" ? "Bedrock" : "Java";
  const defaultPort = edition === "Bedrock" ? 19132 : 25565;
  const port = Number(listing.port);
  const address =
    Number.isFinite(port) && port > 0 && port !== defaultPort
      ? `${listing.host}:${port}`
      : listing.host;

  const tags = Array.from(
    new Set(
      (listing.tags ?? [])
        .map((tag) => TAG_LOOKUP[tag.toLowerCase().replace(/[^a-z0-9]/g, "")])
        .filter((tag): tag is ServerTag => Boolean(tag)),
    ),
  );

  return {
    id: listing.slug,
    name: listing.name,
    address,
    description:
      listing.tagline?.trim() || "Discover this community and explore its Minecraft world.",
    edition,
    version: listing.version || "Unknown",
    tags,
    online: listing.online === true,
    playersOnline: Math.max(0, Number(listing.players?.online) || 0),
    maxPlayers: Math.max(0, Number(listing.players?.max) || 0),
    featured: false,
    accent: ACCENTS[index % ACCENTS.length],
    region: "Global",
    sourceUrl: listing.url || `https://minecraftserve.rs/server/${listing.slug}`,
    iconUrl: listing.icon ? new URL(listing.icon, "https://minecraftserve.rs").toString() : undefined,
    bannerUrl: listing.banner ? new URL(listing.banner, "https://minecraftserve.rs").toString() : undefined,
    verified: listing.verified === true,
  };
}

async function fetchPage(page: number): Promise<PublicListingResponse> {
  const url = new URL(API_BASE);
  url.searchParams.set("sort", "players");
  url.searchParams.set("per", String(PAGE_SIZE));
  url.searchParams.set("page", String(page));

  const response = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    cache: "force-cache",
  });

  if (!response.ok) {
    throw new Error(`Server directory API returned HTTP ${response.status}`);
  }

  return (await response.json()) as PublicListingResponse;
}

/**
 * Loads the public catalog for static generation. Requests are cacheable and
 * the number of pages is capped so a provider response cannot cause an
 * unbounded build.
 */
export async function fetchPublicServers(): Promise<MinecraftServer[]> {
  const firstPage = await fetchPage(1);
  const pageCount = Math.min(
    MAX_PAGES,
    Math.max(1, Number(firstPage.pages) || 1),
  );
  const pages = [firstPage];

  if (pageCount > 1) {
    const rest = await Promise.all(
      Array.from({ length: pageCount - 1 }, (_, index) => fetchPage(index + 2)),
    );
    pages.push(...rest);
  }

  const listings = pages.flatMap((page) => page.servers ?? []);
  const mapped = listings
    .map((listing, index) => mapListing(listing, index))
    .filter((server): server is MinecraftServer => server !== null);

  return mapped.length ? mapped : DEMO_SERVERS;
}

export async function fetchPublicServerBySlug(
  slug: string,
): Promise<MinecraftServer | undefined> {
  const servers = await fetchPublicServers();
  return servers.find((server) => server.id === slug);
}

/**
 * A browser-safe endpoint used by the directory UI. The provider publishes
 * Access-Control-Allow-Origin: * and a one-minute cache header.
 */
export async function fetchPublicServersForBrowser(): Promise<MinecraftServer[]> {
  const response = await fetch(`${API_BASE}?sort=players&per=50&page=1`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Server directory API returned HTTP ${response.status}`);
  }

  const data = (await response.json()) as PublicListingResponse;
  return (data.servers ?? [])
    .map((listing, index) => mapListing(listing, index))
    .filter((server): server is MinecraftServer => server !== null);
}
