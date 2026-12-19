import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Blocks,
  CheckCircle2,
  Globe2,
  Gamepad2,
  Heart,
  MapPin,
  ShieldCheck,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import { CopyAddressButton } from "@/components/copy-address-button";
import { DEMO_SERVERS, type MinecraftServer } from "@/lib/servers";
import { fetchPublicServerBySlug, fetchPublicServers } from "@/lib/server-api";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  try {
    const servers = await fetchPublicServers();
    return servers.map((server) => ({ slug: server.id }));
  } catch {
    return DEMO_SERVERS.map((server) => ({ slug: server.id }));
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const server = await fetchPublicServerBySlug(slug);

  if (!server) return { title: "Server not found" };

  return {
    title: `${server.name} Minecraft Server`,
    description: `${server.description} Explore the ${server.edition} server, version ${server.version}, and its ${server.tags.join(", ")} game modes.`,
    openGraph: {
      title: `${server.name} — Minecraft Server`,
      description: server.description,
      type: "website",
    },
  };
}

function ServerMark({ server }: { server: MinecraftServer }) {
  return (
    <div className={`server-mark detail-server-mark mark-${server.accent}`}>
      <Blocks size={42} strokeWidth={1.6} aria-hidden="true" />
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

export default async function ServerDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const server = await fetchPublicServerBySlug(slug);

  if (!server) notFound();

  return (
    <main className="site-shell">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="MSL home">
          <span className="brand-icon"><Blocks size={23} strokeWidth={2.2} /></span>
          <span className="brand-name">msl<span>.</span></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link className="nav-link" href="/#servers">Browse servers</Link>
          <Link className="nav-link" href="/#categories">Categories</Link>
          <Link className="nav-link" href="/#about">About</Link>
        </nav>
        <Link className="back-to-list" href="/"><ArrowLeft size={15} /> All servers</Link>
      </header>

      <div className="detail-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span>/</span><Link href="/#servers">Servers</Link><span>/</span><span>{server.name}</span>
        </nav>

        {server.bannerUrl && (
          <div className="detail-banner">
            <img
              src={server.bannerUrl}
              alt={`${server.name} server banner`}
              loading="eager"
              onError={(event) => { event.currentTarget.parentElement?.remove(); }}
            />
          </div>
        )}
        <section className="detail-hero">
          <div className="detail-heading">
            <ServerMark server={server} />
            <div className="detail-title-group">
              <div className="detail-eyebrow"><span className={`status-dot ${server.online ? "detail-online-dot" : "detail-offline-dot"}`} /> LIVE LISTING · {server.edition.toUpperCase()}</div>
              <h1>{server.name}</h1>
              <p>{server.description}</p>
            </div>
          </div>
          <div className="detail-status-box">
            {server.online ? <Wifi size={18} /> : <WifiOff size={18} />}
            <div><strong>{server.online ? "Listed as online" : "Listed as offline"}</strong><span>Reported by the listing provider</span></div>
          </div>
        </section>

        <div className="detail-grid">
          <section className="detail-panel">
            <div className="detail-panel-heading"><h2>Connect to {server.name}</h2><span className="demo-pill">LIVE LISTING</span></div>
            <p className="detail-panel-copy">Copy the address below to use it in Minecraft. This address is provided by the public listing source. Confirm the server details before joining.</p>
            <div className="address-box"><code>{server.address}</code><CopyAddressButton address={server.address} /></div>
            <div className="detail-warning"><ShieldCheck size={17} /><span>Always check server rules and community guidelines before joining a public server.</span></div>
          </section>

          <section className="detail-panel">
            <div className="detail-panel-heading"><h2>Server information</h2><Globe2 size={17} /></div>
            <div className="info-list">
              <div className="info-row"><span><Gamepad2 size={15} /> Edition</span><strong>{server.edition}</strong></div>
              <div className="info-row"><span><Blocks size={15} /> Minecraft version</span><strong>{server.version}</strong></div>
              <div className="info-row"><span><Users size={15} /> Players</span><strong>{server.playersOnline.toLocaleString()} / {server.maxPlayers ? server.maxPlayers.toLocaleString() : "Unknown"}</strong></div>
              <div className="info-row"><span><MapPin size={15} /> Region</span><strong>{server.region}</strong></div>
              <div className="info-row"><span>{server.online ? <CheckCircle2 size={15} /> : <WifiOff size={15} />} Status</span><strong className={server.online ? "info-online" : "info-offline"}>{server.online ? "Online" : "Offline"}</strong></div>
            </div>
          </section>

          <section className="detail-panel detail-tags-panel">
            <div className="detail-panel-heading"><h2>Game modes and tags</h2><Heart size={17} /></div>
            <p className="detail-panel-copy">Browse more servers with the same play styles.</p>
            <div className="detail-tag-list">{server.tags.map((tag) => <Link className="tag-pill detail-tag" key={tag} href={`/?tag=${encodeURIComponent(tag)}#servers`}>{tag}</Link>)}</div>
          </section>
        </div>

        <div className="detail-bottom"><Link className="back-link" href="/#servers"><ArrowLeft size={15} /> Back to all servers</Link><span><ShieldCheck size={14} /> Data via <a href={server.sourceUrl || "https://minecraftserve.rs/"} target="_blank" rel="noreferrer">source listing</a> · MSL is independent.</span></div>
      </div>

      <footer className="site-footer">
        <Link className="brand footer-brand" href="/"><span className="brand-icon"><Blocks size={20} /></span><span className="brand-name">msl<span>.</span></span></Link>
        <p>Made for the love of finding your next world.</p>
        <div className="footer-links"><Link href="/#about">About</Link><Link href="/#servers">Browse</Link><a href="https://www.minecraft.net/en-us/usage-guidelines" target="_blank" rel="noreferrer">Minecraft usage guidelines</a></div>
        <span className="footer-copyright">© {new Date().getFullYear()} MSL · Independent community project</span>
      </footer>
    </main>
  );
}
