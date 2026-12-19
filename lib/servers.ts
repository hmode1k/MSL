export type Edition = "Java" | "Bedrock" | "Java + Bedrock";
export type ServerTag =
  | "Survival"
  | "SMP"
  | "Modded"
  | "Vanilla"
  | "PvP"
  | "PvE"
  | "Skyblock"
  | "Prison"
  | "Factions"
  | "Roleplay"
  | "Minigames"
  | "Economy"
  | "Anarchy"
  | "Cracked";

export type MinecraftServer = {
  id: string;
  name: string;
  address: string;
  description: string;
  edition: Edition;
  version: string;
  tags: ServerTag[];
  online: boolean;
  playersOnline: number;
  maxPlayers: number;
  featured?: boolean;
  accent: "lime" | "violet" | "orange" | "blue" | "pink" | "cyan";
  region: string;
  sourceUrl?: string;
  iconUrl?: string;
  bannerUrl?: string;
  verified?: boolean;
};

export const SERVER_TAGS: ServerTag[] = [
  "Survival",
  "SMP",
  "Modded",
  "Vanilla",
  "PvP",
  "PvE",
  "Skyblock",
  "Prison",
  "Factions",
  "Roleplay",
  "Minigames",
  "Economy",
  "Anarchy",
  "Cracked",
];

// These are illustrative demo entries, not verified public servers.
// Replace them with verified listings before launch.
export const DEMO_SERVERS: MinecraftServer[] = [
  {
    id: "emberwild",
    name: "Emberwild",
    address: "play.emberwild.example",
    description: "A relaxed survival world with player-built towns, community events, and a player-driven economy.",
    edition: "Java",
    version: "1.21.4",
    tags: ["Survival", "SMP", "Economy"],
    online: true,
    playersOnline: 184,
    maxPlayers: 500,
    featured: true,
    accent: "lime",
    region: "Europe",
  },
  {
    id: "moonforge",
    name: "Moonforge",
    address: "play.moonforge.example",
    description: "A modded adventure with custom progression, exploration, dungeons, and gear to discover.",
    edition: "Java",
    version: "1.20.1",
    tags: ["Modded", "PvE", "Survival"],
    online: true,
    playersOnline: 67,
    maxPlayers: 150,
    accent: "violet",
    region: "North America",
  },
  {
    id: "blockhaven",
    name: "Blockhaven",
    address: "join.blockhaven.example",
    description: "Quick rounds, familiar minigames, and a friendly place to play with friends.",
    edition: "Java + Bedrock",
    version: "1.21.x",
    tags: ["Minigames", "PvP", "Economy"],
    online: true,
    playersOnline: 1240,
    maxPlayers: 3000,
    featured: true,
    accent: "orange",
    region: "Global",
  },
  {
    id: "cobbleclub",
    name: "Cobble Club",
    address: "mc.cobbleclub.example",
    description: "Classic survival rules, a small community, and a world built around long-term projects.",
    edition: "Java + Bedrock",
    version: "1.21.1",
    tags: ["Vanilla", "SMP", "Survival"],
    online: true,
    playersOnline: 32,
    maxPlayers: 80,
    accent: "blue",
    region: "Europe",
  },
  {
    id: "redstone-realm",
    name: "Redstone Realm",
    address: "play.redstonerealm.example",
    description: "Build clever machines, trade resources, and protect your base in a technical survival world.",
    edition: "Java",
    version: "1.20.1",
    tags: ["Survival", "Modded", "PvE"],
    online: false,
    playersOnline: 0,
    maxPlayers: 100,
    accent: "pink",
    region: "Asia",
  },
  {
    id: "skybound",
    name: "Skybound Isles",
    address: "play.skybound.example",
    description: "Start with a tiny island, grow your resources, and build an island worth visiting.",
    edition: "Bedrock",
    version: "1.21.x",
    tags: ["Skyblock", "Economy", "PvE"],
    online: true,
    playersOnline: 91,
    maxPlayers: 200,
    accent: "cyan",
    region: "Global",
  },
];
