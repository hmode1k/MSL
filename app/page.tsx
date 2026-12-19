"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowDownUp,
  ArrowRight,
  Blocks,
  Check,
  ChevronDown,
  CircleHelp,
  Compass,
  Copy,
  Gamepad2,
  Globe2,
  Heart,
  ListFilter,
  Search,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { SERVER_TAGS, type Edition, type MinecraftServer, type ServerTag } from "@/lib/servers";
import { fetchPublicServersForBrowser } from "@/lib/server-api";

type SortOption = "players" | "name" | "newest";

const quickFilters: { label: string; tag?: ServerTag; icon: string }[] = [
  { label: "Survival", tag: "Survival", icon: "🌲" },
  { label: "SMP", tag: "SMP", icon: "🏡" },
  { label: "Modded", tag: "Modded", icon: "🧪" },
  { label: "PvP", tag: "PvP", icon: "⚔️" },
  { label: "Bedrock", icon: "🪨" },
  { label: "Cracked", tag: "Cracked", icon: "🔓" },
  { label: "Minigames", tag: "Minigames", icon: "🎮" },
];

function formatPlayers(count: number) {
  return new Intl.NumberFormat("en", { notation: count >= 10000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(count);
}

function ServerMark({ server }: { server: MinecraftServer }) {
  return (
    <div className={`server-mark mark-${server.accent}`}>
      <Blocks size={27} strokeWidth={1.8} aria-hidden="true" />
      <span aria-hidden="true">{server.name.slice(0, 1)}</span>
      {server.iconUrl && (
        <img
          className="server-logo-image"
          src={server.iconUrl}
          alt={`${server.name} logo`}
          loading="lazy"
          onError={(event) => { event.currentTarget.style.display = "none"; }}
        />
      )}
    </div>
  );
}

function TagPill({ children }: { children: ReactNode }) {
  return <span className="tag-pill">{children}</span>;
}

function ServerCard({
  server,
  copiedId,
  onCopy,
}: {
  server: MinecraftServer;
  copiedId: string | null;
  onCopy: (server: MinecraftServer) => void;
}) {
  return (
    <article className="server-card">
      {server.bannerUrl && (
        <div className="server-banner">
          <img
            src={server.bannerUrl}
            alt={`${server.name} server banner`}
            loading="lazy"
            onError={(event) => { event.currentTarget.parentElement?.remove(); }}
          />
          <div className="server-banner-shade" />
        </div>
      )}
      <div className="card-topline">
        {server.featured ? <span className="featured-label"><Sparkles size={12} /> Featured</span> : <span className="server-type-label">{server.edition}</span>}
        <span className={`status-label ${server.online ? "is-online" : "is-offline"}`}>
          <span className="status-dot" /> {server.online ? "Online" : "Offline"}
        </span>
      </div>
      <div className="server-main">
        <ServerMark server={server} />
        <div className="server-copy">
          <h3>{server.name}</h3>
          <p className="server-address">{server.address}</p>
          <p className="server-description">{server.description}</p>
        </div>
        <button className="icon-button copy-button" onClick={() => onCopy(server)} aria-label={`Copy ${server.name} address`} title="Copy server address">
          {copiedId === server.id ? <Check size={17} /> : <Copy size={17} />}
        </button>
      </div>
      <div className="tag-row">
        {server.tags.slice(0, 4).map((tag) => <TagPill key={tag}>{tag}</TagPill>)}
        {server.edition === "Java + Bedrock" && <TagPill>Cross-play</TagPill>}
      </div>
      <div className="card-footer">
        <div className="server-stats">
          <span className="stat-item"><Users size={15} /> <strong>{formatPlayers(server.playersOnline)}</strong><span className="stat-muted">/{formatPlayers(server.maxPlayers)}</span></span>
          <span className="stat-separator" />
          <span className="stat-item"><Gamepad2 size={15} /> {server.version}</span>
          <span className="stat-separator" />
          <span className="stat-item"><Globe2 size={15} /> {server.region}</span>
        </div>
        <Link className="details-button" href={`/servers/${server.id}`}>
          Details <ArrowRight size={15} />
        </Link>
      </div>
      <div className="inline-detail" id={`server-${server.id}`}>
        <span><ShieldCheck size={14} /> Source listing</span>
        <span>Address: <code>{server.address}</code></span>
      </div>
    </article>
  );
}

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [edition, setEdition] = useState<"All" | Edition>("All");
  const [selectedTags, setSelectedTags] = useState<ServerTag[]>([]);
  const [sort, setSort] = useState<SortOption>("players");
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [servers, setServers] = useState<MinecraftServer[]>([]);
  const [loadingServers, setLoadingServers] = useState(true);
  const [serverLoadError, setServerLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchPublicServersForBrowser()
      .then((items) => {
        if (!cancelled) setServers(items);
      })
      .catch(() => {
        if (!cancelled) setServerLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoadingServers(false);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedTag = params.get("tag");
    const requestedEdition = params.get("edition");
    const requestedQuery = params.get("q");
    if (requestedTag && SERVER_TAGS.includes(requestedTag as ServerTag)) {
      setSelectedTags([requestedTag as ServerTag]);
    }
    if (requestedEdition === "Java" || requestedEdition === "Bedrock") {
      setEdition(requestedEdition);
    }
    if (requestedQuery) setQuery(requestedQuery);
  }, []);

  const filteredServers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = servers.filter((server) => {
      const matchesQuery = !normalizedQuery || [
        server.name,
        server.address,
        server.description,
        server.version,
        server.region,
        ...server.tags,
        server.edition,
      ].some((value) => value.toLowerCase().includes(normalizedQuery));
      const matchesEdition = edition === "All" || server.edition === edition || (edition === "Java" && server.edition === "Java + Bedrock") || (edition === "Bedrock" && server.edition === "Java + Bedrock");
      const matchesTags = selectedTags.every((tag) => server.tags.includes(tag));
      return matchesQuery && matchesEdition && matchesTags && (!onlineOnly || server.online);
    });
    if (sort === "players") filtered.sort((a, b) => b.playersOnline - a.playersOnline);
    if (sort === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "newest") filtered.sort((a, b) => servers.indexOf(a) - servers.indexOf(b));
    return filtered;
  }, [servers, query, edition, selectedTags, sort, onlineOnly]);

  const toggleTag = (tag: ServerTag) => {
    setSelectedTags((current) => current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]);
  };

  const copyAddress = async (server: MinecraftServer) => {
    try {
      await navigator.clipboard.writeText(server.address);
      setCopiedId(server.id);
      setNotice(`Copied ${server.name}'s address`);
      window.setTimeout(() => setCopiedId(null), 1800);
      window.setTimeout(() => setNotice(""), 2400);
    } catch {
      setNotice("Clipboard access isn't available in this browser.");
      window.setTimeout(() => setNotice(""), 2400);
    }
  };

  const clearFilters = () => {
    setQuery("");
    setEdition("All");
    setSelectedTags([]);
    setOnlineOnly(false);
    setSort("players");
  };

  const toggleQuickFilter = (label: string, tag?: ServerTag) => {
    if (label === "Bedrock") {
      setEdition((current) => current === "Bedrock" ? "All" : "Bedrock");
      return;
    }
    if (tag) toggleTag(tag);
  };

  return (
    <main className="site-shell">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="MSL home">
          <span className="brand-icon"><Blocks size={23} strokeWidth={2.2} /></span>
          <span className="brand-name">msl<span>.</span></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#servers">Browse servers</a>
          <a className="nav-link" href="#categories">Categories</a>
          <a className="nav-link" href="#about">About</a>
        </nav>
        <div className="header-actions">
          <span className="live-indicator"><span /> Live server directory</span>
          <button className="submit-button" onClick={() => setNotice("Server submissions will be added in a later phase.")}><span>+</span> Add server</button>
          <button className="mobile-menu icon-button" aria-label="Open server filters" onClick={() => { setFiltersOpen(true); document.getElementById("servers")?.scrollIntoView({ behavior: "smooth" }); }}><SlidersHorizontal size={18} /></button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR NEXT ADVENTURE STARTS HERE</div>
          <h1>Find your next<br /><span>Minecraft</span> server.</h1>
          <p className="hero-subtitle">Discover communities, explore new worlds, and find the perfect place to play.</p>
          <div className="hero-search">
            <Search size={20} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search servers, versions, or game modes..." aria-label="Search servers" />
            {query && <button className="clear-search" onClick={() => setQuery("")} aria-label="Clear search"><X size={17} /></button>}
            <button className="search-submit" onClick={() => document.getElementById("servers")?.scrollIntoView({ behavior: "smooth" })}>Find servers <ArrowRight size={16} /></button>
          </div>
          <div className="hero-proof">
            <span><ShieldCheck size={15} /> Community discovery</span>
            <span><Wifi size={15} /> Server status from listings</span>
            <span><Heart size={15} /> Made for players</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="floating-cube cube-large"><Blocks size={62} strokeWidth={1.1} /></div>
          <div className="floating-cube cube-small"><Blocks size={29} strokeWidth={1.2} /></div>
          <div className="hero-stats-card"><span className="stats-icon"><Server size={17} /></span><span><strong>Find your people.</strong><small>Every play style has a home.</small></span><Sparkles size={16} className="stats-sparkle" /></div>
        </div>
      </section>

      <section className="quick-categories" id="categories" aria-label="Popular server categories">
        <div className="section-heading compact-heading">
          <div><span className="section-kicker">JUMP RIGHT IN</span><h2>Explore by play style</h2></div>
          <span className="muted-caption">Pick a world that feels like yours <ArrowRight size={14} /></span>
        </div>
        <div className="quick-filter-grid">
          {quickFilters.map((filter) => {
            const active = filter.label === "Bedrock" ? edition === "Bedrock" : !!filter.tag && selectedTags.includes(filter.tag);
            return <button key={filter.label} className={`quick-filter ${active ? "quick-filter-active" : ""}`} onClick={() => toggleQuickFilter(filter.label, filter.tag)}>
              <span className="quick-filter-emoji">{filter.icon}</span><span>{filter.label}</span><ArrowRight size={14} className="quick-arrow" />
            </button>;
          })}
        </div>
      </section>

      <section className="directory-section" id="servers">
        <div className="section-heading">
          <div><span className="section-kicker">THE DIRECTORY</span><h2>Servers worth exploring<span className="heading-period">.</span></h2><p>Find a community, copy the address, and jump in.</p></div>
          <div className="directory-heading-right"><span className="result-count"><span /> {loadingServers ? "Loading servers…" : `${filteredServers.length} servers`}</span><button className={`filter-toggle ${filtersOpen ? "filter-toggle-active" : ""}`} onClick={() => setFiltersOpen((open) => !open)}><SlidersHorizontal size={16} /> Filters <ChevronDown size={15} /></button></div>
        </div>

        <div className="directory-layout">
          <aside className={`filter-sidebar ${filtersOpen ? "filter-sidebar-open" : ""}`}>
            <div className="filter-title-row"><span><ListFilter size={16} /> Filters</span><button onClick={clearFilters}>Reset</button></div>
            <div className="filter-group">
              <h3>Edition</h3>
              <div className="edition-options">
                {(["All", "Java", "Bedrock"] as const).map((item) => <button key={item} className={`edition-option ${edition === item ? "edition-selected" : ""}`} onClick={() => setEdition(item)}>{item}{edition === item && <Check size={14} />}</button>)}
              </div>
            </div>
            <div className="filter-group">
              <h3>Game modes <span>({selectedTags.length})</span></h3>
              <div className="checkbox-list">
                {SERVER_TAGS.map((tag) => <label key={tag} className="checkbox-option"><input type="checkbox" checked={selectedTags.includes(tag)} onChange={() => toggleTag(tag)} /><span className="custom-checkbox"><Check size={12} /></span><span>{tag}</span></label>)}
              </div>
              {selectedTags.length > 1 && <p className="filter-hint">All selected tags must match.</p>}
            </div>
            <div className="filter-group">
              <h3>Availability</h3>
              <label className="switch-row"><span>Online only</span><input type="checkbox" checked={onlineOnly} onChange={(event) => setOnlineOnly(event.target.checked)} /><span className="switch-track" /></label>
            </div>
            <div className="filter-note"><CircleHelp size={15} /><span>Live directory data. Status and descriptions are provided by the listing source and may be delayed.</span></div>
          </aside>

          <div className="server-results">
            <div className="results-toolbar">
              <div className="results-summary"><strong>{filteredServers.length}</strong> results <span>·</span> Sorted by</div>
              <label className="sort-select"><ArrowDownUp size={14} /><select value={sort} onChange={(event) => setSort(event.target.value as SortOption)} aria-label="Sort servers"><option value="players">Most players</option><option value="name">Name A–Z</option><option value="newest">Recently added</option></select><ChevronDown size={14} /></label>
            </div>
            {loadingServers ? <div className="empty-state"><span className="empty-icon"><Server size={25} /></span><h3>Loading server directory</h3><p>Fetching current listings. This usually takes a moment.</p></div> : serverLoadError ? <div className="empty-state"><span className="empty-icon"><Wifi size={25} /></span><h3>Could not load servers</h3><p>The public directory API may be temporarily unavailable. Please try again later.</p><button className="submit-button" onClick={() => window.location.reload()}>Retry</button></div> : filteredServers.length ? <div className="server-list">{filteredServers.map((server) => <ServerCard key={server.id} server={server} copiedId={copiedId} onCopy={copyAddress} />)}</div> : <div className="empty-state"><span className="empty-icon"><Compass size={25} /></span><h3>No servers found</h3><p>Try removing a filter or searching for something else.</p><button className="submit-button" onClick={clearFilters}>Clear all filters</button></div>}
            <div className="load-more-note"><span className="load-more-line" /><span>You&apos;re all caught up <Sparkles size={13} /></span><span className="load-more-line" /></div>
          </div>
        </div>
      </section>

      <section className="submit-banner" id="about">
        <div className="submit-banner-icon"><Zap size={23} /></div>
        <div><span className="section-kicker">GROW YOUR COMMUNITY</span><h2>Run a server of your own?</h2><p>Help players discover your world. Server submissions are coming soon.</p></div>
        <button className="submit-button submit-banner-button" onClick={() => setNotice("Server submissions will be available in a future update.")}>Get notified <ArrowRight size={16} /></button>
        <div className="banner-decoration" aria-hidden="true"><Blocks size={105} strokeWidth={0.8} /></div>
      </section>

      <footer className="site-footer">
        <Link className="brand footer-brand" href="/"><span className="brand-icon"><Blocks size={20} /></span><span className="brand-name">msl<span>.</span></span></Link>
        <p>Made for the love of finding your next world.</p>
        <div className="footer-links"><a href="#about">About</a><a href="#servers">Browse</a><a href="https://www.minecraft.net/en-us/usage-guidelines" target="_blank" rel="noreferrer">Minecraft usage guidelines</a></div>
        <span className="footer-copyright">© {new Date().getFullYear()} MSL · Listings via <a href="https://minecraftserve.rs/" target="_blank" rel="noreferrer">minecraftserve.rs</a> · Independent community project</span>
      </footer>

      {notice && <div className="toast" role="status"><Check size={16} /> {notice}<button onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={14} /></button></div>}
    </main>
  );
}
