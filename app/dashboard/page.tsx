"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Plus, Search, Calendar, MapPin, Users, Edit, Trash2, Filter,
  Download, Layers, ChevronRight, DollarSign,
  ExternalLink, Activity, FileText, TrendingUp, Bell, Settings,
  LayoutDashboard, Zap, MoreHorizontal, ArrowUpRight,
  Database, Rocket, RefreshCcw, Eye, Clock, Layout
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface EventSummary {
  id: string;
  name: string;
  date: string;
  location?: string;
  modality?: string;
  description?: string;
  status?: "draft" | "published" | "ongoing" | "completed" | "cancelled";
  participants?: number;
  revenue?: number;
  category?: string;
  organizer?: string;
}

interface FormSummary {
  id: string;
  name: string;
  status: string;
  updatedAt: string;
  eventId: string | null;
  event?: { name: string };
  _count: { responses: number };
}

const STATUS_CONFIG: Record<string, { label: string; dot: string; text: string; bg: string }> = {
  published: { label: "Publié",    dot: "var(--color-text-success)",  text: "var(--color-text-success)",  bg: "var(--color-background-success)"  },
  ongoing:   { label: "En cours",  dot: "var(--color-text-info)",     text: "var(--color-text-info)",     bg: "var(--color-background-info)"     },
  completed: { label: "Terminé",   dot: "var(--color-text-tertiary)", text: "var(--color-text-tertiary)", bg: "var(--color-background-secondary)" },
  draft:     { label: "Brouillon", dot: "var(--color-text-warning)",  text: "var(--color-text-warning)",  bg: "var(--color-background-warning)"  },
  cancelled: { label: "Annulé",    dot: "var(--color-text-danger)",   text: "var(--color-text-danger)",   bg: "var(--color-background-danger)"   },
};

const MODALITY_COLOR: Record<string, string> = {
  "In-person": "var(--c-purple-600)",
  "Virtual":   "var(--c-teal-600)",
  "Hybrid":    "var(--c-amber-600)",
};

const NAV_ITEMS = [
  { id: "dashboard", icon: LayoutDashboard, label: "Dashboard"    },
  { id: "events",    icon: Zap,             label: "Événements"   },
  { id: "forms",     icon: FileText,        label: "Formulaires"  },
  { id: "analytics", icon: TrendingUp,      label: "Analytics"    },
  { id: "settings",  icon: Settings,        label: "Paramètres"   },
];

// ─── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({ label, value, detail, accent, icon }: {
  label: string; value: string | number; detail: string; accent: string; icon: React.ReactNode;
}) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: "flex", alignItems: "center", gap: 16,
        padding: "1.25rem 1.5rem",
        background: "var(--color-background-primary)",
        border: `0.5px solid ${hov ? "var(--color-border-secondary)" : "var(--color-border-tertiary)"}`,
        borderRadius: "var(--border-radius-lg)",
        transition: "border-color 0.15s",
      }}
    >
      <div style={{ padding: 10, background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", display: "flex", color: accent, flexShrink: 0 }}>
        {icon}
      </div>
      <div>
        <p style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--color-text-tertiary)", marginBottom: 4 }}>{label}</p>
        <p style={{ fontSize: 22, fontWeight: 500, color: "var(--color-text-primary)", lineHeight: 1, marginBottom: 4 }}>{value}</p>
        <p style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{detail}</p>
      </div>
    </div>
  );
}

// ─── Event Card ──────────────────────────────────────────────────────────────
function EventCard({ event }: { event: EventSummary }) {
  const [hov, setHov] = useState(false);
  const sc = STATUS_CONFIG[event.status ?? "draft"] ?? STATUS_CONFIG.draft;
  const mc = MODALITY_COLOR[event.modality ?? ""] ?? "var(--color-text-tertiary)";

  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: "flex", flexDirection: "column", gap: 14,
        padding: "1.25rem",
        background: "var(--color-background-primary)",
        border: `0.5px solid ${hov ? "var(--color-border-secondary)" : "var(--color-border-tertiary)"}`,
        borderRadius: "var(--border-radius-lg)",
        transition: "border-color 0.15s, box-shadow 0.15s",
        boxShadow: hov ? "0 2px 12px rgba(0,0,0,0.06)" : "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 500, padding: "3px 9px", borderRadius: "var(--border-radius-md)", color: sc.text, background: sc.bg, border: `0.5px solid ${sc.text}40` }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: sc.dot, flexShrink: 0 }} />
            {sc.label}
          </span>
        </div>
        <MoreHorizontal size={14} className="text-text-tertiary" />
      </div>
      <div>
        <h3 style={{ fontSize: 15, fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 6 }}>{event.name}</h3>
        <p style={{ fontSize: 12, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>{event.description?.slice(0, 80)}...</p>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 12, borderTop: "0.5px solid var(--color-border-tertiary)" }}>
        <Link href={`/events/${event.id}/edit`}>
          <button style={{ background: "none", border: "none", color: "var(--color-text-tertiary)", cursor: "pointer" }}><Edit size={14} /></button>
        </Link>
        <Link href={`/events/${event.id}`}>
          <button style={{ color: "var(--c-purple-600)", background: "none", border: "none", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>Détails</button>
        </Link>
      </div>
    </div>
  );
}

// ─── Form Card ───────────────────────────────────────────────────────────────
function FormCard({ form }: { form: FormSummary }) {
  const [hov, setHov] = useState(false);
  const isPublished = form.status === 'published';

  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: "flex", flexDirection: "column", gap: 14,
        padding: "1.25rem",
        background: "var(--color-background-primary)",
        border: `0.5px solid ${hov ? "var(--color-border-secondary)" : "var(--color-border-tertiary)"}`,
        borderRadius: "var(--border-radius-lg)",
        transition: "all 0.15s",
        boxShadow: hov ? "0 2px 12px rgba(0,0,0,0.06)" : "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <span style={{
          fontSize: 10, fontWeight: 600, padding: "3px 8px", borderRadius: "4px",
          color: isPublished ? "var(--c-teal-600)" : "var(--color-text-warning)",
          background: isPublished ? "var(--c-teal-50)" : "var(--color-background-warning)",
          border: `0.5px solid ${isPublished ? "var(--c-teal-600)40" : "var(--color-text-warning)40"}`
        }}>
          {isPublished ? "PUBLIÉ" : "BROUILLON"}
        </span>
        <FileText size={14} className="text-text-tertiary" />
      </div>

      <div>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: "var(--color-text-primary)", marginBottom: 4 }}>{form.name}</h3>
        {form.event && (
          <p style={{ fontSize: 11, color: "var(--color-text-tertiary)", display: "flex", alignItems: "center", gap: 4 }}>
            <Zap size={10} /> {form.event.name}
          </p>
        )}
      </div>

      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 10, color: "var(--color-text-tertiary)", textTransform: "uppercase", marginBottom: 4 }}>Réponses</p>
          <p style={{ fontSize: 16, fontWeight: 700 }}>{form._count.responses}</p>
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 10, color: "var(--color-text-tertiary)", textTransform: "uppercase", marginBottom: 4 }}>Mis à jour</p>
          <p style={{ fontSize: 11, fontWeight: 500 }}>{new Date(form.updatedAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 12, borderTop: "0.5px solid var(--color-border-tertiary)" }}>
        <Link href={`/formbuilder?id=${form.id}`} style={{ flex: 1 }}>
          <button style={{ width: "100%", padding: "6px", background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "6px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>Éditer</button>
        </Link>
        <Link href={`/forms/${form.id}/dashboard`} style={{ flex: 1 }} aria-label={`Voir les réponses et statistiques de ${form.name}`}>
          <button title="Voir les réponses et statistiques" style={{ width: "100%", padding: "6px", background: "var(--color-background-info)", border: "0.5px solid var(--color-border-info)", borderRadius: "6px", color: "var(--color-text-info)", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
            Réponses
          </button>
        </Link>
        {isPublished && (
          <Link href={`/f/${form.id}`} target="_blank">
            <button style={{ padding: "6px", background: "var(--c-purple-600)", border: "none", borderRadius: "6px", color: "white", cursor: "pointer", display: "flex" }}><ExternalLink size={12} /></button>
          </Link>
        )}
      </div>
    </div>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { data: session } = useSession();
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [forms, setForms] = useState<FormSummary[]>([]);
  const [eventsLoadError, setEventsLoadError] = useState(false);
  const [formsLoadError, setFormsLoadError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeNav, setActiveNav] = useState("dashboard");

  useEffect(() => {
    (async () => {
      try {
        const [eventsRes, formsRes] = await Promise.all([
          fetch("/api/user/events"),
          fetch("/api/user/forms")
        ]);

        if (eventsRes.ok) {
          const eventsData = await eventsRes.json();
          setEvents(eventsData);
        } else {
          setEventsLoadError(true);
        }

        if (formsRes.ok) {
          const formsData = await formsRes.json();
          setForms(formsData);
        } else {
          setFormsLoadError(true);
        }
      } catch (err) {
        console.error(err);
        setEventsLoadError(true);
        setFormsLoadError(true);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  if (isLoading) return (
    <div style={{ minHeight: "calc(100vh - 64px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 40, height: 40, border: "3px solid var(--c-purple-600)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
    </div>
  );

  const totalParticipants = events.reduce((sum, event) => sum + (event.participants || 0), 0);
  const totalResponses = forms.reduce((sum, form) => sum + form._count.responses, 0);
  const publishedEvents = events.filter((event) => event.status === "published").length;
  const statusBreakdown = Object.keys(STATUS_CONFIG).map((status) => ({
    status,
    label: STATUS_CONFIG[status].label,
    dot: STATUS_CONFIG[status].dot,
    count: events.filter((event) => (event.status ?? "draft") === status).length,
  }));

  return (
    <div className="flex" style={{ minHeight: "calc(100vh - 64px)", background: "var(--color-background-tertiary)" }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>

      {/* Sidebar (desktop) */}
      <aside className="hidden lg:flex lg:flex-col" style={{ width: 220, flexShrink: 0, background: "var(--color-background-primary)", borderRight: "0.5px solid var(--color-border-tertiary)", padding: "1.5rem 1rem", position: "sticky", top: 64, height: "calc(100vh - 64px)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "2rem" }}>
          <Zap size={18} color="var(--c-purple-600)" />
          <span style={{ fontWeight: 700 }}>Mon espace</span>
        </div>
        <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {NAV_ITEMS.map(item => (
            <button key={item.id} onClick={() => setActiveNav(item.id)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px", width: "100%", background: activeNav === item.id ? "var(--color-background-info)" : "transparent", color: activeNav === item.id ? "var(--color-text-info)" : "var(--color-text-secondary)", border: "none", borderRadius: "8px", cursor: "pointer", textAlign: "left", fontSize: 14 }}>
              <item.icon size={16} /> {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <header style={{ minHeight: 64, background: "var(--color-background-primary)", borderBottom: "0.5px solid var(--color-border-tertiary)", display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", padding: "0.75rem 1.5rem", justifyContent: "space-between" }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>{NAV_ITEMS.find(i => i.id === activeNav)?.label}</h2>
          <div style={{ display: "flex", gap: 12 }}>
             <Link href="/events/new">
                <button style={{ padding: "8px 16px", background: "var(--c-purple-600)", color: "white", border: "none", borderRadius: "8px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>+ Nouvel Événement</button>
             </Link>
          </div>
        </header>

        {/* Mobile navigation */}
        <nav className="flex gap-1 overflow-x-auto lg:hidden" style={{ padding: "0.5rem 1rem", background: "var(--color-background-primary)", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
          {NAV_ITEMS.map(item => (
            <button key={item.id} onClick={() => setActiveNav(item.id)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", whiteSpace: "nowrap", background: activeNav === item.id ? "var(--color-background-info)" : "transparent", color: activeNav === item.id ? "var(--color-text-info)" : "var(--color-text-secondary)", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: 13 }}>
              <item.icon size={15} /> {item.label}
            </button>
          ))}
        </nav>

        <main style={{ padding: "1.5rem", overflowY: "auto" }}>

          {/* Dashboard View */}
          {activeNav === "dashboard" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
              <div className="grid gap-4 mb-8" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))" }}>
                <StatCard label="Événements" value={eventsLoadError ? "—" : events.length} detail="Total enregistré" accent="var(--c-purple-600)" icon={<Zap size={16} />} />
                <StatCard label="Participants" value={eventsLoadError ? "—" : events.reduce((s, e) => s + (e.participants || 0), 0)} detail="Inscrits" accent="var(--c-teal-600)" icon={<Users size={16} />} />
                <StatCard label="Formulaires" value={formsLoadError ? "—" : forms.length} detail="Total créé" accent="var(--c-coral-600)" icon={<FileText size={16} />} />
                <StatCard label="Réponses" value={formsLoadError ? "—" : forms.reduce((s, f) => s + f._count.responses, 0)} detail="Reçues" accent="var(--c-amber-600)" icon={<Activity size={16} />} />
              </div>

              <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
                <div>
                  <h3 style={{ fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--color-text-tertiary)", marginBottom: "1rem" }}>Événements Récents</h3>
                  {eventsLoadError ? (
                    <p role="alert" style={{ color: "var(--color-text-danger)" }}>Impossible de charger les événements.</p>
                  ) : events.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {events.slice(0, 4).map(e => <EventCard key={e.id} event={e} />)}
                    </div>
                  ) : (
                    <div style={{ padding: "2rem", border: "1px dashed var(--color-border-tertiary)", borderRadius: 16 }}>
                      <p style={{ color: "var(--color-text-secondary)", marginBottom: 16 }}>Aucun événement créé pour le moment.</p>
                      <Link href="/events/new">
                        <button style={{ padding: "9px 16px", background: "var(--c-purple-600)", color: "white", border: "none", borderRadius: 8, cursor: "pointer" }}>Créer un événement</button>
                      </Link>
                    </div>
                  )}
                </div>
                <div>
                  <h3 style={{ fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--color-text-tertiary)", marginBottom: "1rem" }}>Formulaires Actifs</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {formsLoadError ? (
                    <p role="alert" style={{ color: "var(--color-text-danger)" }}>Impossible de charger les formulaires.</p>
                  ) : forms.slice(0, 3).map(f => <FormCard key={f.id} form={f} />)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Forms View */}
          {activeNav === "forms" && (
            <div>
              <div style={{ marginBottom: "2rem", display: "flex", flexWrap: "wrap", gap: "1rem", justifyContent: "space-between", alignItems: "center" }}>
                <h1 style={{ fontSize: 24, fontWeight: 800 }}>Mes Formulaires</h1>
                <Link href="/formbuilder">
                  <button style={{ padding: "10px 20px", background: "var(--c-purple-600)", color: "white", border: "none", borderRadius: "8px", fontWeight: 700, cursor: "pointer" }}>+ Créer un Formulaire</button>
                </Link>
              </div>

              {formsLoadError ? (
                <p role="alert" style={{ color: "var(--color-text-danger)" }}>Impossible de charger les formulaires.</p>
              ) : forms.length > 0 ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))", gap: "1.5rem" }}>
                  {forms.map(f => <FormCard key={f.id} form={f} />)}
                </div>
              ) : (
                <div style={{ padding: "10rem 0", textAlign: "center", border: "1px dashed var(--color-border-tertiary)", borderRadius: "16px" }}>
                  <p style={{ color: "var(--color-text-tertiary)" }}>Aucun formulaire trouvé.</p>
                </div>
              )}
            </div>
          )}

          {/* Analytics View */}
          {activeNav === "analytics" && (
            <div>
              <div style={{ marginBottom: "2rem" }}>
                <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Analytics</h1>
                <p style={{ fontSize: 14, color: "var(--color-text-secondary)" }}>Vue d&apos;ensemble de l&apos;activité de votre compte.</p>
              </div>

              <div className="grid gap-4 mb-8" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))" }}>
                <StatCard label="Événements publiés" value={publishedEvents} detail={`sur ${events.length} au total`} accent="var(--c-purple-600)" icon={<Zap size={16} />} />
                <StatCard label="Participants" value={totalParticipants} detail="Toutes éditions" accent="var(--c-teal-600)" icon={<Users size={16} />} />
                <StatCard label="Formulaires" value={forms.length} detail="Créés" accent="var(--c-coral-600)" icon={<FileText size={16} />} />
                <StatCard label="Réponses" value={totalResponses} detail="Collectées" accent="var(--c-amber-600)" icon={<Activity size={16} />} />
              </div>

              <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.5rem" }}>
                <h3 style={{ fontSize: 13, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--color-text-tertiary)", marginBottom: "1.25rem" }}>Répartition des événements</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {statusBreakdown.map((item) => {
                    const percent = events.length > 0 ? Math.round((item.count / events.length) * 100) : 0;
                    return (
                      <div key={item.status}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                          <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--color-text-secondary)" }}>
                            <span style={{ width: 7, height: 7, borderRadius: "50%", background: item.dot }} />
                            {item.label}
                          </span>
                          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--color-text-primary)" }}>{item.count} · {percent}%</span>
                        </div>
                        <div style={{ height: 6, borderRadius: 6, background: "var(--color-background-secondary)", overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${percent}%`, borderRadius: 6, background: item.dot, transition: "width 0.3s ease" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Settings View */}
          {activeNav === "settings" && (
            <div>
              <div style={{ marginBottom: "2rem" }}>
                <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Paramètres</h1>
                <p style={{ fontSize: 14, color: "var(--color-text-secondary)" }}>Gérez votre compte et vos préférences.</p>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.5rem" }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Compte</h3>
                  <p style={{ fontSize: 14, color: "var(--color-text-secondary)", marginBottom: 4 }}>{session?.user?.name || "Utilisateur"}</p>
                  <p style={{ fontSize: 13, color: "var(--color-text-tertiary)", marginBottom: "1.25rem" }}>{session?.user?.email}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    <Link href="/profile" style={{ padding: "9px 16px", background: "var(--c-purple-600)", color: "#ffffff", borderRadius: "var(--border-radius-md)", fontSize: 13, fontWeight: 500, textDecoration: "none" }}>Modifier mon profil</Link>
                    <Link href="/recruitment/profile" style={{ padding: "9px 16px", background: "var(--color-background-secondary)", color: "var(--color-text-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", fontSize: 13, fontWeight: 500, textDecoration: "none" }}>Espace pro</Link>
                  </div>
                </div>

                <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.5rem" }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Notifications</h3>
                  <p style={{ fontSize: 14, color: "var(--color-text-secondary)", marginBottom: "1.25rem" }}>Consultez les invitations et les mises à jour de vos événements.</p>
                  <Link href="/notifications" style={{ display: "inline-flex", padding: "9px 16px", background: "var(--color-background-secondary)", color: "var(--color-text-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", fontSize: 13, fontWeight: 500, textDecoration: "none" }}>Voir les notifications</Link>
                </div>

                <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.5rem", gridColumn: "1 / -1" }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 6, display: "flex", alignItems: "center", gap: 8 }}><Database size={16} /> Base de données</h3>
                  <p style={{ fontSize: 14, color: "var(--color-text-secondary)" }}>Vos données sont stockées sur PostgreSQL. Les migrations sont versionnées dans le projet.</p>
                </div>
              </div>
            </div>
          )}

          {/* Events View */}

          {activeNav === "events" && (
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: "2rem" }}>Mes Événements</h1>
              {eventsLoadError ? (
               <p role="alert" style={{ color: "var(--color-text-danger)" }}>Impossible de charger les événements.</p>
             ) : events.length > 0 ? (
               <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))", gap: "1rem" }}>
                  {events.map(e => <EventCard key={e.id} event={e} />)}
               </div>
             ) : (
               <div style={{ padding: "3rem", border: "1px dashed var(--color-border-tertiary)", borderRadius: 16, textAlign: "center" }}>
                 <p style={{ color: "var(--color-text-secondary)", marginBottom: 16 }}>Aucun événement créé pour le moment.</p>
                 <Link href="/events/new">
                   <button style={{ padding: "9px 16px", background: "var(--c-purple-600)", color: "white", border: "none", borderRadius: 8, cursor: "pointer" }}>Créer un événement</button>
                 </Link>
               </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
