"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import {
  Info, GanttChartSquare, UserCheck, Folder, Image, MessageSquareText,
  Activity, UsersRound, Mic, Handshake, BriefcaseBusiness,
  Settings2, Ticket, CreditCard, RefreshCcw, BellRing, Palette, Shield,
  ArrowLeft, Eye, Menu, X, Layout, Zap, Terminal, Sparkles,
} from "lucide-react";
import { useState, useEffect } from "react";

const generalSections = [
  { name: "Informations",   href: "info",                        icon: Info,               color: "var(--c-purple-600)" },
  { name: "Agenda",         href: "agenda",                      icon: GanttChartSquare,   color: "var(--c-teal-600)"   },
  { name: "Participants",   href: "participants",                 icon: UserCheck,          color: "var(--c-coral-600)"  },
  { name: "Documents",      href: "assets",                      icon: Folder,             color: "var(--c-pink-600)"   },
  { name: "Galerie",        href: "gallery",                     icon: Image,              color: "var(--c-amber-600)"  },
  { name: "Communication",  href: "communication",               icon: MessageSquareText,  color: "var(--c-teal-600)"   },
  { name: "Interactions",   href: "interactions",                icon: Activity,           color: "var(--c-purple-600)" },
  { name: "Équipe",         href: "staff",                       icon: UsersRound,         color: "var(--c-coral-600)"  },
  { name: "Intervenants",   href: "speakers",                    icon: Mic,                color: "var(--c-pink-600)"   },
  { name: "Sponsors",       href: "sponsors",                    icon: Handshake,          color: "var(--c-amber-600)"  },
  { name: "Prestataires",   href: "providers",                   icon: BriefcaseBusiness,  color: "var(--c-purple-600)" },
];

const configSections = [
  { name: "Général",        href: "configuration/settings",       icon: Settings2,  color: "var(--c-purple-600)" },
  { name: "Billetterie",    href: "configuration/ticket-types",   icon: Ticket,     color: "var(--c-teal-600)"   },
  { name: "Paiements",      href: "configuration/payment-methods",icon: CreditCard, color: "var(--c-coral-600)"  },
  { name: "Intégrations",   href: "configuration/integrations",   icon: RefreshCcw, color: "var(--c-pink-600)"   },
  { name: "Notifications",  href: "configuration/notifications",  icon: BellRing,   color: "var(--c-amber-600)"  },
  { name: "Apparence",      href: "configuration/customization",  icon: Palette,    color: "var(--c-purple-600)" },
  { name: "Accès & Rôles",  href: "configuration/access-roles",   icon: Shield,     color: "var(--c-teal-600)"   },
];

export default function EditEventLayout({ children }: { children: React.ReactNode }) {
  const { id } = useParams();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isConfig = pathname.includes("/configuration");
  const sections = isConfig ? configSections : generalSections;
  const currentSection = sections.find(s => pathname.includes(s.href)) ?? sections[0];

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-background-tertiary)", display: "flex", flexDirection: "column", fontFamily: "inherit" }}>

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 100,
        height: scrolled ? 56 : 64,
        background: scrolled ? "var(--color-background-primary)" : "var(--color-background-primary)",
        borderBottom: `0.5px solid ${scrolled ? "var(--color-border-tertiary)" : "var(--color-border-tertiary)"}`,
        boxShadow: scrolled ? "0 1px 12px rgba(0,0,0,0.06)" : "none",
        transition: "height 0.2s, box-shadow 0.2s",
        display: "flex", alignItems: "center",
        paddingLeft: "1.5rem", paddingRight: "1.5rem",
      }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>

          {/* Left: back + title */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Link href={`/events/${id}`} style={{ textDecoration: "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 12px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-secondary)", cursor: "pointer", transition: "border-color 0.15s, background 0.15s" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--color-border-secondary)"; (e.currentTarget as HTMLElement).style.background = "var(--color-background-primary)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--color-border-tertiary)"; (e.currentTarget as HTMLElement).style.background = "var(--color-background-secondary)"; }}
              >
                <ArrowLeft size={14} strokeWidth={2} color="var(--color-text-secondary)" />
                <span style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)" }}>Retour</span>
              </div>
            </Link>

            <div style={{ width: 1, height: 24, background: "var(--color-border-tertiary)" }} />

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ padding: 7, background: "var(--c-purple-50)", borderRadius: "var(--border-radius-md)", display: "flex" }}>
                <Layout size={15} color="var(--c-purple-600)" strokeWidth={1.5} />
              </div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)", lineHeight: 1.2 }}>Configuration de l'événement</p>
                <p style={{ fontSize: 11, color: "var(--color-text-tertiary)", letterSpacing: "0.05em" }}>Management Interface</p>
              </div>
            </div>
          </div>

          {/* Right: mode toggle + preview */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {/* General / Config toggle */}
            <div style={{ display: "flex", alignItems: "center", padding: 3, background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", gap: 2 }}>
              {[
                { label: "Général",  href: `/events/${id}/edit/info`,                       active: !isConfig },
                { label: "Système",  href: `/events/${id}/edit/configuration/settings`,      active: isConfig  },
              ].map(({ label, href, active }) => (
                <Link key={label} href={href} style={{ textDecoration: "none" }}>
                  <div style={{
                    padding: "5px 14px", borderRadius: "var(--border-radius-md)", fontSize: 12, fontWeight: 500, cursor: "pointer",
                    background: active ? "var(--color-background-primary)" : "transparent",
                    color: active ? "var(--c-purple-600)" : "var(--color-text-tertiary)",
                    border: active ? "0.5px solid var(--color-border-tertiary)" : "0.5px solid transparent",
                    transition: "all 0.15s",
                  }}>
                    {label}
                  </div>
                </Link>
              ))}
            </div>

            <div style={{ width: 1, height: 24, background: "var(--color-border-tertiary)" }} />

            <Link href={`/e/${id}`} target="_blank" style={{ textDecoration: "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", background: "var(--c-purple-600)", color: "#fff", borderRadius: "var(--border-radius-md)", fontSize: 13, fontWeight: 500, cursor: "pointer", transition: "opacity 0.15s" }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.opacity = "0.85")}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.opacity = "1")}
              >
                <Eye size={14} strokeWidth={1.5} /> Aperçu
              </div>
            </Link>

            {/* Mobile menu button */}
            <button onClick={() => setMobileOpen(o => !o)} style={{ display: "none", padding: 8, background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", cursor: "pointer", color: "var(--color-text-primary)" }}
              className="edit-mobile-btn"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      <div style={{ flex: 1, display: "flex", width: "100%", maxWidth: 1400, margin: "0 auto" }}>

        {/* ── Sidebar ───────────────────────────────────────────────────────── */}
        <aside style={{
          width: 240, flexShrink: 0,
          background: "var(--color-background-primary)",
          borderRight: "0.5px solid var(--color-border-tertiary)",
          position: "sticky", top: 56, height: "calc(100vh - 56px)",
          display: "flex", flexDirection: "column",
          overflowY: "auto",
        }}>
          <div style={{ flex: 1, padding: "1.5rem 1rem", display: "flex", flexDirection: "column", gap: "2rem" }}>

            {/* Section label */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 4px" }}>
              <span style={{ fontSize: 10, fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--color-text-tertiary)" }}>
                Menu de configuration
              </span>
              <Sparkles size={11} color="var(--c-purple-600)" />
            </div>

            {/* Nav items */}
            <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {sections.map(section => {
                const href = `/events/${id}/edit/${section.href}`;
                const active = pathname.includes(section.href);
                const Icon = section.icon;
                return (
                  <Link key={section.name} href={href} style={{ textDecoration: "none" }}>
                    <SidebarItem label={section.name} icon={<Icon size={15} strokeWidth={active ? 2 : 1.5} style={{ color: active ? section.color : "var(--color-text-tertiary)" }} />} active={active} accent={section.color} />
                  </Link>
                );
              })}
            </nav>

            {/* Status badge */}
            <div style={{ marginTop: "auto", padding: "12px 14px", background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--color-text-success)", display: "inline-block", animation: "pulse 2s ease-in-out infinite" }} />
                <span style={{ fontSize: 11, fontWeight: 500, color: "var(--color-text-primary)" }}>Connecté</span>
              </div>
              <p style={{ fontSize: 11, color: "var(--color-text-tertiary)", lineHeight: 1.5 }}>
                Modifications sauvegardées automatiquement.
              </p>
            </div>
          </div>
        </aside>

        {/* ── Main ──────────────────────────────────────────────────────────── */}
        <main style={{ flex: 1, background: "var(--color-background-tertiary)", padding: "2.5rem 2rem", minWidth: 0 }}>
          <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", flexDirection: "column", gap: "2rem" }}>

            {/* Context header */}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                  <Zap size={11} fill="var(--c-purple-600)" color="var(--c-purple-600)" />
                  <span style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.07em", textTransform: "uppercase", color: "var(--c-purple-600)" }}>
                    {isConfig ? "Système & Configuration" : "Gestion de module"}
                  </span>
                </div>
                <h2 style={{ fontSize: 26, fontWeight: 500, color: "var(--color-text-primary)", margin: 0, letterSpacing: "-0.02em" }}>
                  {currentSection.name}
                </h2>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 14px", background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", flexShrink: 0 }}>
                <Terminal size={11} color="var(--color-text-tertiary)" />
                <span style={{ fontSize: 11, color: "var(--color-text-tertiary)", letterSpacing: "0.05em", fontFamily: "monospace" }}>
                  /editor/{currentSection.href.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Children */}
            <div>{children}</div>
          </div>
        </main>
      </div>

      {/* ── Mobile overlay ────────────────────────────────────────────────── */}
      {mobileOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 110 }}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.3)", backdropFilter: "blur(4px)" }} onClick={() => setMobileOpen(false)} />
          <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "80%", maxWidth: 320, background: "var(--color-background-primary)", display: "flex", flexDirection: "column", boxShadow: "0 0 40px rgba(0,0,0,0.15)" }}>
            {/* Mobile header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1.25rem 1.5rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)" }}>Navigation</span>
              <button onClick={() => setMobileOpen(false)} style={{ background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", cursor: "pointer", padding: 8, display: "flex", color: "var(--color-text-secondary)" }}>
                <X size={16} />
              </button>
            </div>
            {/* Mobile nav */}
            <div style={{ flex: 1, overflowY: "auto", padding: "1rem" }}>
              <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {sections.map(section => {
                  const href = `/events/${id}/edit/${section.href}`;
                  const active = pathname.includes(section.href);
                  const Icon = section.icon;
                  return (
                    <Link key={section.name} href={href} style={{ textDecoration: "none" }} onClick={() => setMobileOpen(false)}>
                      <SidebarItem label={section.name} icon={<Icon size={15} strokeWidth={active ? 2 : 1.5} style={{ color: active ? section.color : "var(--color-text-tertiary)" }} />} active={active} accent={section.color} />
                    </Link>
                  );
                })}
              </nav>
            </div>
            {/* Mobile footer */}
            <div style={{ padding: "1rem 1.25rem", borderTop: "0.5px solid var(--color-border-tertiary)" }}>
              <Link href={`/events/${id}`} style={{ textDecoration: "none" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "10px 0", background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", cursor: "pointer" }}>
                  <ArrowLeft size={14} strokeWidth={2} /> Quitter l'éditeur
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @media (max-width: 768px) {
          .edit-mobile-btn { display: flex !important; }
          aside { display: none !important; }
        }
        aside::-webkit-scrollbar { width: 4px; }
        aside::-webkit-scrollbar-track { background: transparent; }
        aside::-webkit-scrollbar-thumb { background: var(--color-border-tertiary); border-radius: 4px; }
      `}</style>
    </div>
  );
}

// ─── Sidebar item ────────────────────────────────────────────────────────────
function SidebarItem({ label, icon, active, accent }: { label: string; icon: React.ReactNode; active: boolean; accent: string }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "8px 12px", borderRadius: "var(--border-radius-md)",
        background: active ? "var(--color-background-secondary)" : hov ? "var(--color-background-secondary)" : "transparent",
        border: active ? "0.5px solid var(--color-border-tertiary)" : "0.5px solid transparent",
        cursor: "pointer", transition: "background 0.15s, border-color 0.15s",
        position: "relative",
      }}
    >
      {/* Icon box */}
      <div style={{ padding: 6, background: active ? "var(--color-background-primary)" : "transparent", borderRadius: "var(--border-radius-md)", border: active ? "0.5px solid var(--color-border-tertiary)" : "0.5px solid transparent", display: "flex", flexShrink: 0, transition: "all 0.15s" }}>
        {icon}
      </div>
      <span style={{ fontSize: 13, fontWeight: active ? 500 : 400, color: active ? "var(--color-text-primary)" : hov ? "var(--color-text-primary)" : "var(--color-text-secondary)", transition: "color 0.15s", flex: 1 }}>
        {label}
      </span>
      {/* Active indicator */}
      {active && (
        <div style={{ width: 3, height: 16, borderRadius: 2, background: accent, flexShrink: 0 }} />
      )}
    </div>
  );
}