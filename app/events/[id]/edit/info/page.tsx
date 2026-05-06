"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Save,
  UserPlus,
  Image as ImageIcon,
  MapPin,
  Calendar,
  Trash2,
  Mail,
  X,
  Loader2,
  CheckCircle2,
  User,
  AlertCircle,
  ShieldCheck,
  Activity,
  Terminal,
} from "lucide-react";
import Image from "next/image";
import { useSession } from "next-auth/react";

export default function EventInfoPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [eventData, setEventData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [admins, setAdmins] = useState<any[]>([]);
  const [invitations, setInvitations] = useState<any[]>([]);
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>(["info", "agenda"]);
  const [isInviting, setIsInviting] = useState(false);

  const availablePermissions = [
    { id: "info",         label: "Infos générales" },
    { id: "agenda",       label: "Agenda" },
    { id: "staff",        label: "Staff" },
    { id: "speakers",     label: "Intervenants" },
    { id: "sponsors",     label: "Sponsors" },
    { id: "participants", label: "Participants" },
    { id: "finance",      label: "Budget & Finance" },
  ];

  useEffect(() => { fetchEvent(); fetchAdmins(); }, [id]);

  const fetchEvent = async () => {
    try {
      const r = await fetch(`/api/events/${id}`);
      if (!r.ok) throw new Error();
      setEventData(await r.json());
    } catch { setError("Échec de la récupération des données."); }
    finally { setLoading(false); }
  };

  const fetchAdmins = async () => {
    try {
      const r = await fetch(`/api/events/${id}/admins`);
      if (r.ok) { const d = await r.json(); setAdmins(d.admins || []); setInvitations(d.invitations || []); }
    } catch { /* silent */ }
  };

  const handleInviteAdmin = async () => {
    if (!newAdminEmail) return;
    setIsInviting(true);
    try {
      const r = await fetch(`/api/events/${id}/admins`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newAdminEmail, permissions: selectedPermissions }),
      });
      if (r.ok) { setSuccess("Invitation envoyée avec succès."); setNewAdminEmail(""); setShowAddAdmin(false); fetchAdmins(); }
      else setError(await r.text());
    } catch { setError("Échec de l'invitation."); }
    finally { setIsInviting(false); }
  };

  const handleRemoveAdmin = async (userId: string) => {
    if (!confirm("Retirer cet administrateur ?")) return;
    try { const r = await fetch(`/api/events/${id}/admins?userId=${userId}`, { method: "DELETE" }); if (r.ok) fetchAdmins(); }
    catch { /* silent */ }
  };

  const handleCancelInvitation = async (invitationId: string) => {
    try { const r = await fetch(`/api/events/${id}/admins?invitationId=${invitationId}`, { method: "DELETE" }); if (r.ok) fetchAdmins(); }
    catch { /* silent */ }
  };

  const handleSave = async () => {
    setSaving(true); setError(null); setSuccess(null);
    try {
      const r = await fetch(`/api/events/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(eventData),
      });
      if (!r.ok) throw new Error();
      setSuccess("Modifications enregistrées.");
    } catch { setError("Échec de la sauvegarde."); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!confirm("Confirmer la suppression définitive de cet événement ?")) return;
    setDeleting(true);
    try {
      const r = await fetch(`/api/events/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error();
      router.push("/dashboard");
    } catch { setError("Échec de la suppression."); setDeleting(false); }
  };

  // ─── shared inline-style tokens (mirror the reference page) ──────────────
  const card: React.CSSProperties = {
    background: "var(--color-background-primary)",
    border: "0.5px solid var(--color-border-tertiary)",
    borderRadius: "var(--border-radius-lg)",
    padding: "2rem",
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 11,
    fontWeight: 500,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    color: "var(--color-text-tertiary)",
    display: "flex",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    background: "var(--color-background-secondary)",
    border: "0.5px solid var(--color-border-tertiary)",
    borderRadius: "var(--border-radius-md)",
    padding: "10px 14px",
    fontSize: 14,
    fontWeight: 500,
    color: "var(--color-text-primary)",
    outline: "none",
    transition: "border-color 0.15s",
    boxSizing: "border-box",
  };

  const iconBox = (bg: string): React.CSSProperties => ({
    padding: 8,
    background: bg,
    borderRadius: "var(--border-radius-md)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  });

  // ─── Loading ──────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
      <div style={{ width: 40, height: 40, border: "3px solid var(--c-purple-600)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <span style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)" }}>Chargement des données...</span>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem", paddingBottom: "5rem" }}>

      {/* ── Top action bar ─────────────────────────────────────────────────── */}
      <div style={{ ...card, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={iconBox("var(--color-background-info)")}>
              <Terminal size={18} color="var(--color-text-info)" strokeWidth={1.5} />
            </div>
            <h2 style={{ fontSize: 18, fontWeight: 500, color: "var(--color-text-primary)", margin: 0 }}>Registre Principal</h2>
          </div>
          <p style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.07em", textTransform: "uppercase", color: "var(--color-text-tertiary)", marginLeft: 42 }}>
            Configuration de l'événement
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "9px 20px",
            background: "var(--c-purple-600)", color: "#ffffff",
            border: "none", borderRadius: "var(--border-radius-md)",
            fontSize: 14, fontWeight: 500, cursor: saving ? "not-allowed" : "pointer",
            opacity: saving ? 0.7 : 1, transition: "opacity 0.15s",
          }}
        >
          {saving ? <Loader2 size={16} style={{ animation: "spin 0.8s linear infinite" }} /> : <Save size={16} />}
          {saving ? "Enregistrement..." : "Enregistrer les modifications"}
        </button>
      </div>

      {/* ── Feedback banners ───────────────────────────────────────────────── */}
      {error && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "14px 18px", background: "var(--color-background-danger)", border: "0.5px solid var(--color-border-danger)", borderRadius: "var(--border-radius-md)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <AlertCircle size={18} color="var(--color-text-danger)" strokeWidth={1.5} />
            <span style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-danger)" }}>{error}</span>
          </div>
          <button onClick={() => setError(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-tertiary)", display: "flex", padding: 4 }}><X size={16} /></button>
        </div>
      )}
      {success && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "14px 18px", background: "var(--color-background-success)", border: "0.5px solid var(--color-border-success)", borderRadius: "var(--border-radius-md)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <CheckCircle2 size={18} color="var(--color-text-success)" strokeWidth={1.5} />
            <span style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-success)" }}>{success}</span>
          </div>
          <button onClick={() => setSuccess(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-tertiary)", display: "flex", padding: 4 }}><X size={16} /></button>
        </div>
      )}

      {/* ── Main grid ──────────────────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "2rem", alignItems: "start" }}>

        {/* Left column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>

          {/* Données fondamentales */}
          <div style={card}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "2rem", paddingBottom: "1.5rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
              <div style={iconBox("var(--color-background-secondary)")}>
                <Activity size={16} color="var(--color-text-secondary)" strokeWidth={1.5} />
              </div>
              <h3 style={{ fontSize: 13, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--color-text-primary)", margin: 0 }}>
                Données Fondamentales
              </h3>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div>
                <div style={labelStyle}>Nom de l'événement</div>
                <input
                  type="text"
                  value={eventData?.name || ""}
                  onChange={e => setEventData({ ...eventData, name: e.target.value })}
                  placeholder="Nom de l'événement..."
                  style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = "var(--color-border-secondary)")}
                  onBlur={e => (e.target.style.borderColor = "var(--color-border-tertiary)")}
                />
              </div>

              <div>
                <div style={labelStyle}>Description</div>
                <textarea
                  rows={8}
                  value={eventData?.description || ""}
                  onChange={e => setEventData({ ...eventData, description: e.target.value })}
                  placeholder="Description détaillée..."
                  style={{ ...inputStyle, resize: "none", lineHeight: 1.6 }}
                  onFocus={e => (e.target.style.borderColor = "var(--color-border-secondary)")}
                  onBlur={e => (e.target.style.borderColor = "var(--color-border-tertiary)")}
                />
              </div>
            </div>
          </div>

          {/* Équipe d'administration */}
          <div style={{ ...card, position: "relative", overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "2rem", paddingBottom: "1.5rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={iconBox("var(--c-purple-50)")}>
                  <ShieldCheck size={16} color="var(--c-purple-600)" strokeWidth={1.5} />
                </div>
                <h3 style={{ fontSize: 13, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--color-text-primary)", margin: 0 }}>
                  Équipe d'Administration
                </h3>
              </div>
              <button
                onClick={() => setShowAddAdmin(true)}
                style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", background: "var(--color-background-info)", color: "var(--color-text-info)", border: "none", borderRadius: "var(--border-radius-md)", fontSize: 12, fontWeight: 500, cursor: "pointer" }}
              >
                <UserPlus size={13} strokeWidth={2} /> Ajouter admin
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {/* Organizer row */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 40, height: 40, borderRadius: "var(--border-radius-md)", overflow: "hidden", background: "var(--c-purple-600)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {session?.user?.image
                      ? <Image src={session.user.image} alt={session.user.name || ""} width={40} height={40} style={{ objectFit: "cover", width: "100%", height: "100%" }} />
                      : <User size={18} color="#fff" />}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 2 }}>{eventData?.organizer?.name || "Organisateur Principal"}</div>
                    <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--color-text-tertiary)" }}>Créateur / Super-Admin</div>
                  </div>
                </div>
                <span style={{ fontSize: 10, fontWeight: 500, letterSpacing: "0.08em", textTransform: "uppercase", padding: "4px 10px", background: "var(--c-purple-50)", color: "var(--c-purple-600)", borderRadius: "var(--border-radius-md)" }}>
                  Propriétaire
                </span>
              </div>

              {/* Admin rows */}
              {admins.map(admin => (
                <AdminRow key={admin.id} admin={admin} onRemove={handleRemoveAdmin} />
              ))}

              {/* Pending invitations */}
              {invitations.map(inv => (
                <div key={inv.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: "var(--color-background-warning)", border: "0.5px dashed var(--color-border-warning)", borderRadius: "var(--border-radius-md)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 40, height: 40, borderRadius: "var(--border-radius-md)", background: "var(--color-background-secondary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Mail size={16} color="var(--color-text-warning)" strokeWidth={1.5} />
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 2 }}>{inv.email}</div>
                      <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--color-text-warning)" }}>Invitation en attente</div>
                    </div>
                  </div>
                  <button onClick={() => handleCancelInvitation(inv.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-tertiary)", display: "flex", padding: 6 }}>
                    <X size={15} strokeWidth={2} />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Admin Modal */}
            {showAddAdmin && (
              <div style={{ 
                position: "fixed", 
                inset: 0, 
                background: "rgba(0,0,0,0.5)", 
                backdropFilter: "blur(4px)",
                zIndex: 9999, 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center",
                padding: "1rem"
              }}>
                <div style={{ 
                  background: "var(--color-background-primary)", 
                  width: "100%",
                  maxWidth: "500px",
                  borderRadius: "var(--border-radius-lg)",
                  border: "0.5px solid var(--color-border-tertiary)",
                  boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
                  display: "flex", 
                  flexDirection: "column", 
                  maxHeight: "90vh"
                }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1.5rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                    <h4 style={{ fontSize: 16, fontWeight: 500, color: "var(--color-text-primary)", margin: 0 }}>Inviter un administrateur</h4>
                    <button onClick={() => setShowAddAdmin(false)} style={{ background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", cursor: "pointer", padding: 8, display: "flex", color: "var(--color-text-secondary)" }}>
                      <X size={16} />
                    </button>
                  </div>

                  <div style={{ flex: 1, overflowY: "auto", padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                    <div>
                      <div style={labelStyle}><Mail size={12} /> Adresse email</div>
                      <input
                        type="email"
                        value={newAdminEmail}
                        onChange={e => setNewAdminEmail(e.target.value)}
                        placeholder="exemple@email.com"
                        style={inputStyle}
                        onFocus={e => (e.target.style.borderColor = "var(--color-border-secondary)")}
                        onBlur={e => (e.target.style.borderColor = "var(--color-border-tertiary)")}
                      />
                    </div>

                    <div>
                      <div style={labelStyle}>Permissions autorisées</div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        {availablePermissions.map(p => {
                          const active = selectedPermissions.includes(p.id);
                          return (
                            <button
                              key={p.id}
                              onClick={() => setSelectedPermissions(prev => active ? prev.filter(x => x !== p.id) : [...prev, p.id])}
                              style={{
                                display: "flex", alignItems: "center", gap: 10,
                                padding: "10px 14px", textAlign: "left",
                                background: active ? "var(--color-background-info)" : "var(--color-background-secondary)",
                                border: `0.5px solid ${active ? "var(--color-border-info)" : "var(--color-border-tertiary)"}`,
                                borderRadius: "var(--border-radius-md)",
                                fontSize: 12, fontWeight: 500, cursor: "pointer",
                                color: active ? "var(--color-text-info)" : "var(--color-text-secondary)",
                                transition: "all 0.15s",
                              }}
                            >
                              <div style={{ width: 14, height: 14, borderRadius: 4, border: `1.5px solid ${active ? "var(--color-text-info)" : "var(--color-border-secondary)"}`, background: active ? "var(--color-text-info)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.15s" }}>
                                {active && <CheckCircle2 size={9} color="var(--color-background-primary)" />}
                              </div>
                              {p.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 12, padding: "1.5rem", borderTop: "0.5px solid var(--color-border-tertiary)" }}>
                    <button onClick={() => setShowAddAdmin(false)} style={{ flex: 1, padding: "10px 0", background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", cursor: "pointer" }}>
                      Annuler
                    </button>
                    <button
                      onClick={handleInviteAdmin}
                      disabled={isInviting || !newAdminEmail}
                      style={{ flex: 1, padding: "10px 0", background: "var(--c-purple-600)", color: "#fff", border: "none", borderRadius: "var(--border-radius-md)", fontSize: 13, fontWeight: 500, cursor: isInviting || !newAdminEmail ? "not-allowed" : "pointer", opacity: isInviting || !newAdminEmail ? 0.6 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
                    >
                      {isInviting ? <Loader2 size={14} style={{ animation: "spin 0.8s linear infinite" }} /> : <UserPlus size={14} />}
                      Envoyer
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>

          {/* Identité visuelle */}
          <div style={card}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "1.5rem", paddingBottom: "1.25rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
              <div style={iconBox("var(--color-background-info)")}>
                <ImageIcon size={15} color="var(--color-text-info)" strokeWidth={1.5} />
              </div>
              <h3 style={{ fontSize: 13, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--color-text-primary)", margin: 0 }}>
                Identité Visuelle
              </h3>
            </div>

            <div style={{ position: "relative", aspectRatio: "16/9", background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", overflow: "hidden", cursor: "pointer" }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = "var(--color-border-secondary)")}
              onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--color-border-tertiary)")}
            >
              {eventData?.imageUrl
                ? <img src={eventData.imageUrl} alt="Cover" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, height: "100%" }}>
                    <div style={{ padding: 16, background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)" }}>
                      <ImageIcon size={28} color="var(--color-text-tertiary)" strokeWidth={1.5} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.07em", textTransform: "uppercase", color: "var(--color-text-tertiary)" }}>
                      Mettre à jour l'image
                    </span>
                  </div>
                )
              }
              <input type="file" style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }} />
            </div>
          </div>

          {/* Lieu & Date */}
          <div style={card}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "1.5rem", paddingBottom: "1.25rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
              <div style={iconBox("var(--color-background-secondary)")}>
                <MapPin size={15} color="var(--color-text-secondary)" strokeWidth={1.5} />
              </div>
              <h3 style={{ fontSize: 13, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--color-text-primary)", margin: 0 }}>
                Lieu & Horaires
              </h3>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div>
                <div style={labelStyle}><MapPin size={11} /> Lieu de l'événement</div>
                <input
                  type="text"
                  value={eventData?.location || ""}
                  onChange={e => setEventData({ ...eventData, location: e.target.value })}
                  placeholder="Adresse ou lien..."
                  style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = "var(--color-border-secondary)")}
                  onBlur={e => (e.target.style.borderColor = "var(--color-border-tertiary)")}
                />
              </div>
              <div>
                <div style={labelStyle}><Calendar size={11} /> Date et heure</div>
                <input
                  type="datetime-local"
                  value={eventData?.date ? new Date(eventData.date).toISOString().slice(0, 16) : ""}
                  onChange={e => setEventData({ ...eventData, date: e.target.value })}
                  style={{ ...inputStyle, cursor: "pointer" }}
                  onFocus={e => (e.target.style.borderColor = "var(--color-border-secondary)")}
                  onBlur={e => (e.target.style.borderColor = "var(--color-border-tertiary)")}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Danger zone ────────────────────────────────────────────────────── */}
      <div style={{ ...card, background: "transparent", border: "0.5px solid var(--color-border-danger)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "1.5rem", paddingBottom: "1.25rem", borderBottom: "0.5px solid var(--color-border-danger)" }}>
          <div style={{ ...iconBox("var(--color-background-primary)"), border: "0.5px solid var(--color-border-danger)" }}>
            <AlertCircle size={15} color="var(--color-text-danger)" strokeWidth={1.5} />
          </div>
          <h3 style={{ fontSize: 13, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--color-text-danger)", margin: 0 }}>
            Zone Critique
          </h3>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1.5rem" }}>
          <div style={{ maxWidth: 560 }}>
            <p style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 6 }}>Suppression définitive de l'événement</p>
            <p style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
              Toutes les données associées seront définitivement supprimées. Cette action est irréversible.
            </p>
          </div>
          <button
            onClick={handleDelete}
            disabled={deleting}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 20px", background: "var(--color-background-primary)", color: "var(--color-text-danger)", border: "0.5px solid var(--color-border-danger)", borderRadius: "var(--border-radius-md)", fontSize: 13, fontWeight: 500, cursor: deleting ? "not-allowed" : "pointer", opacity: deleting ? 0.6 : 1, transition: "background 0.15s", flexShrink: 0 }}
            onMouseEnter={e => (e.currentTarget.style.background = "var(--color-background-danger)")}
            onMouseLeave={e => (e.currentTarget.style.background = "var(--color-background-primary)")}
          >
            {deleting ? <Loader2 size={15} style={{ animation: "spin 0.8s linear infinite" }} /> : <Trash2 size={15} strokeWidth={1.5} />}
            {deleting ? "Suppression..." : "Supprimer l'événement"}
          </button>
        </div>
      </div>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

// ─── Admin row sub-component ─────────────────────────────────────────────────
function AdminRow({ admin, onRemove }: { admin: any; onRemove: (id: string) => void }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: "var(--color-background-primary)", border: `0.5px solid ${hov ? "var(--color-border-secondary)" : "var(--color-border-tertiary)"}`, borderRadius: "var(--border-radius-md)", transition: "border-color 0.15s" }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <img src={admin.image || "/default-avatar.png"} alt="" style={{ width: 40, height: 40, borderRadius: "var(--border-radius-md)", objectFit: "cover" }} />
        <div>
          <div style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 2 }}>{admin.name}</div>
          <div style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>{admin.email}</div>
        </div>
      </div>
      <button
        onClick={() => onRemove(admin.id)}
        style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-tertiary)", display: "flex", padding: 6, borderRadius: "var(--border-radius-md)", transition: "color 0.15s, background 0.15s" }}
        onMouseEnter={e => { e.currentTarget.style.color = "var(--color-text-danger)"; e.currentTarget.style.background = "var(--color-background-danger)"; }}
        onMouseLeave={e => { e.currentTarget.style.color = "var(--color-text-tertiary)"; e.currentTarget.style.background = "transparent"; }}
      >
        <Trash2 size={15} strokeWidth={1.5} />
      </button>
    </div>
  );
}