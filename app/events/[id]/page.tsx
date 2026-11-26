"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Calendar, MapPin, Users, ArrowLeft, Clock, Globe, Shield, Zap,
  Layout, ChevronRight, Edit3, BarChart3, Briefcase, Mic2,
  DollarSign, Heart, ExternalLink, MessageSquare, CheckCircle2,
  Plus, ChevronDown, GripVertical, Trash2, AlignLeft,
  Circle, PlayCircle, PauseCircle
} from "lucide-react";
import { getEventById } from "../actions";

// ═══════════════════════════════════════════════════════════════════════════════
// AGENDA TAB — Types & Helpers
// ═══════════════════════════════════════════════════════════════════════════════

type StepStatus = "pending" | "active" | "done" | "paused";
type StepType   = "session" | "break" | "workshop" | "exam" | "milestone";

interface Step {
  id: string; title: string; description: string;
  date: string; duration: string; type: StepType; status: StepStatus;
  children: Step[]; expanded: boolean; childrenExpanded: boolean;
}

const TYPE_CFG: Record<StepType, { label: string; color: string; bg: string }> = {
  session:   { label: "Session",    color: "var(--c-purple-600)", bg: "var(--c-purple-50)" },
  workshop:  { label: "Atelier",    color: "var(--c-teal-600)",   bg: "var(--c-teal-50)"   },
  break:     { label: "Pause",      color: "var(--color-text-tertiary)", bg: "var(--color-background-secondary)" },
  exam:      { label: "Évaluation", color: "var(--c-coral-600)",  bg: "var(--c-coral-50)"  },
  milestone: { label: "Jalon",      color: "var(--c-pink-600)",   bg: "var(--c-pink-50)"   },
};

const STATUS_CFG: Record<StepStatus, { icon: typeof Circle; color: string; label: string }> = {
  pending: { icon: Circle,       color: "var(--color-border-secondary)", label: "À venir"  },
  active:  { icon: PlayCircle,   color: "var(--c-teal-600)",             label: "En cours" },
  done:    { icon: CheckCircle2, color: "var(--color-text-tertiary)",    label: "Terminé"  },
  paused:  { icon: PauseCircle,  color: "var(--c-coral-600)",            label: "En pause" },
};

const STATUS_CYCLE: StepStatus[] = ["pending", "active", "done", "paused"];
const uid = () => Math.random().toString(36).slice(2, 9);

const makeStep = (o: Partial<Step> = {}): Step => ({
  id: uid(), title: "Nouvelle étape", description: "", date: "", duration: "",
  type: "session", status: "pending", children: [], expanded: true, childrenExpanded: true, ...o,
});

const updateStepTree = (steps: Step[], id: string, p: Partial<Step>): Step[] =>
  steps.map(s => s.id === id ? { ...s, ...p } : { ...s, children: updateStepTree(s.children, id, p) });

const deleteStepTree = (steps: Step[], id: string): Step[] =>
  steps.filter(s => s.id !== id).map(s => ({ ...s, children: deleteStepTree(s.children, id) }));

const addChildTo = (steps: Step[], pid: string): Step[] =>
  steps.map(s => s.id === pid
    ? { ...s, expanded: true, childrenExpanded: true, children: [...s.children, makeStep()] }
    : { ...s, children: addChildTo(s.children, pid) }
  );

const addAfter = (steps: Step[], aid: string): Step[] => {
  const i = steps.findIndex(s => s.id === aid);
  if (i !== -1) { const n = [...steps]; n.splice(i + 1, 0, makeStep()); return n; }
  return steps.map(s => ({ ...s, children: addAfter(s.children, aid) }));
};

const computeProgress = (steps: Step[]) => {
  let done = 0, total = 0;
  const walk = (ss: Step[]) => ss.forEach(s => s.children.length === 0 ? (total++, s.status === "done" && done++) : walk(s.children));
  walk(steps);
  return { done, total };
};

const DEMO_STEPS: Step[] = [
  {
    id: "s1", title: "Semaine 1 — Fondamentaux",
    description: "Introduction aux concepts de base et mise en place de l'environnement de travail.",
    date: "2026-04-07", duration: "5 jours", type: "session", status: "done",
    expanded: true, childrenExpanded: true,
    children: [
      { id: "s1a", title: "Lundi — Kickoff & présentation", description: "Accueil, tour de table et présentation du programme.", date: "2026-04-07", duration: "3h", type: "session", status: "done", expanded: false, childrenExpanded: false, children: [] },
      {
        id: "s1b", title: "Atelier pratique", description: "Mise en pratique sur des exercices guidés.", date: "2026-04-08", duration: "2 × 6h", type: "workshop", status: "done",
        expanded: false, childrenExpanded: true,
        children: [
          { id: "s1b1", title: "Setup environnement", description: "", date: "2026-04-08", duration: "2h", type: "workshop", status: "done", expanded: false, childrenExpanded: false, children: [] },
          { id: "s1b2", title: "Premier projet guidé", description: "", date: "2026-04-09", duration: "4h", type: "workshop", status: "done", expanded: false, childrenExpanded: false, children: [] },
        ]
      },
      { id: "s1c", title: "Vendredi — QCM de validation", description: "Évaluation formative.", date: "2026-04-11", duration: "1h", type: "exam", status: "done", expanded: false, childrenExpanded: false, children: [] },
    ]
  },
  {
    id: "s2", title: "Semaine 2 — Approfondissement",
    description: "Concepts avancés et projets en autonomie progressive.",
    date: "2026-04-14", duration: "5 jours", type: "session", status: "active",
    expanded: true, childrenExpanded: true,
    children: [
      { id: "s2a", title: "Cours avancé", description: "Patterns avancés et bonnes pratiques.", date: "2026-04-14", duration: "2 × 6h", type: "session", status: "active", expanded: false, childrenExpanded: false, children: [] },
      { id: "s2b", title: "Pause mid-week", description: "Révision libre et consolidation.", date: "2026-04-16", duration: "1 jour", type: "break", status: "pending", expanded: false, childrenExpanded: false, children: [] },
    ]
  },
  {
    id: "s3", title: "Semaine 3 — Projet final",
    description: "Développement du projet de certification en équipe.",
    date: "2026-04-21", duration: "5 jours", type: "milestone", status: "pending",
    expanded: false, childrenExpanded: false, children: []
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// AGENDA SUB-COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

import { useRef } from "react";

function EditableText({ value, onChange, placeholder = "...", multiline = false, style = {} }: {
  value: string; onChange: (v: string) => void;
  placeholder?: string; multiline?: boolean; style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [editing, setEditing] = useState(false);
  return (
    <div ref={ref} contentEditable suppressContentEditableWarning
      onFocus={() => setEditing(true)}
      onBlur={() => { setEditing(false); onChange(ref.current?.innerText?.trim() ?? ""); }}
      onKeyDown={e => { if (!multiline && e.key === "Enter") { e.preventDefault(); ref.current?.blur(); } if (e.key === "Escape") ref.current?.blur(); }}
      data-placeholder={!value && !editing ? placeholder : undefined}
      style={{
        outline: "none", cursor: "text",
        whiteSpace: multiline ? "pre-wrap" : "nowrap",
        overflow: multiline ? "visible" : "hidden",
        textOverflow: multiline ? undefined : "ellipsis",
        minWidth: 40, borderRadius: "var(--border-radius-md)",
        background: editing ? "var(--color-background-secondary)" : "transparent",
        padding: editing ? "2px 8px" : "2px 2px", transition: "background 0.15s",
        ...style,
      }}
    >{value}</div>
  );
}

function TypeBadge({ type, onChange }: { type: StepType; onChange: (t: StepType) => void }) {
  const [open, setOpen] = useState(false);
  const cfg = TYPE_CFG[type];
  return (
    <div style={{ position: "relative" }}>
      <button onClick={() => setOpen(o => !o)} style={{
        display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 500,
        padding: "3px 8px", borderRadius: "var(--border-radius-md)",
        border: `0.5px solid ${cfg.color}`, background: cfg.bg, color: cfg.color, cursor: "pointer",
      }}>
        {cfg.label} <ChevronDown size={9} />
      </button>
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 4px)", left: 0, zIndex: 50,
          background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)",
          borderRadius: "var(--border-radius-lg)", padding: 4, minWidth: 130,
          boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
        }}>
          {(Object.keys(TYPE_CFG) as StepType[]).map(t => (
            <button key={t} onClick={() => { onChange(t); setOpen(false); }} style={{
              width: "100%", textAlign: "left", padding: "7px 12px", display: "block",
              background: t === type ? "var(--color-background-secondary)" : "transparent",
              border: "none", borderRadius: "var(--border-radius-md)", cursor: "pointer",
              fontSize: 13, color: TYPE_CFG[t].color,
            }}>{TYPE_CFG[t].label}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusDot({ status, onChange }: { status: StepStatus; onChange: (s: StepStatus) => void }) {
  const { icon: Icon, color, label } = STATUS_CFG[status];
  return (
    <button onClick={() => onChange(STATUS_CYCLE[(STATUS_CYCLE.indexOf(status) + 1) % STATUS_CYCLE.length])}
      title={label} style={{ background: "none", border: "none", cursor: "pointer", padding: 2, color, display: "flex", flexShrink: 0, transition: "transform 0.15s" }}
      onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.2)")}
      onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
    ><Icon size={16} strokeWidth={1.5} /></button>
  );
}

function StepCard({ step, depth, index, total, onUpdate, onDelete, onAddChild, onAddSibling }: {
  step: Step; depth: number; index: number; total: number;
  onUpdate: (id: string, p: Partial<Step>) => void; onDelete: (id: string) => void;
  onAddChild: (pid: string) => void; onAddSibling: (aid: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [sibHov, setSibHov] = useState(false);
  const cfg = TYPE_CFG[step.type];
  const patch = (p: Partial<Step>) => onUpdate(step.id, p);

  return (
    <div style={{ position: "relative" }}>
      {index < total - 1 && (
        <div style={{ position: "absolute", left: depth * 24 + 14, top: 38, bottom: -8, width: 1, background: "var(--color-border-tertiary)", zIndex: 0 }} />
      )}
      <div style={{ marginLeft: depth * 24, position: "relative", zIndex: 1 }}>
        {/* Timeline dot */}
        <div style={{
          position: "absolute", left: -7, top: 16, width: 8, height: 8, borderRadius: "50%", zIndex: 2,
          background: step.status === "done" ? "var(--color-border-secondary)" : step.status === "active" ? cfg.color : "var(--color-background-primary)",
          border: `1.5px solid ${step.status === "active" ? cfg.color : "var(--color-border-secondary)"}`,
          boxShadow: step.status === "active" ? `0 0 0 3px ${cfg.bg}` : "none",
          transition: "all 0.2s",
        }} />

        {/* Card */}
        <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} style={{
          marginLeft: 14, background: "var(--color-background-primary)",
          border: `0.5px solid ${hovered ? "var(--color-border-secondary)" : "var(--color-border-tertiary)"}`,
          borderLeft: `2px solid ${step.status === "active" ? cfg.color : "var(--color-border-tertiary)"}`,
          borderRadius: "0 var(--border-radius-lg) var(--border-radius-lg) 0",
          transition: "border-color 0.2s, box-shadow 0.2s",
          boxShadow: hovered ? "0 2px 8px rgba(0,0,0,0.06)" : "none",
        }}>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px" }}>
            <div style={{ color: "var(--color-border-secondary)", cursor: "grab", flexShrink: 0, display: "flex" }}>
              <GripVertical size={13} strokeWidth={1.5} />
            </div>
            <button onClick={() => patch({ expanded: !step.expanded })} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-tertiary)", display: "flex", flexShrink: 0, padding: 0 }}>
              {step.expanded ? <ChevronDown size={14} strokeWidth={2} /> : <ChevronRight size={14} strokeWidth={2} />}
            </button>
            <StatusDot status={step.status} onChange={s => patch({ status: s })} />
            <EditableText value={step.title} onChange={v => patch({ title: v || "Sans titre" })} placeholder="Titre de l'étape..." style={{
              flex: 1, fontSize: 14, fontWeight: 500,
              color: step.status === "done" ? "var(--color-text-tertiary)" : "var(--color-text-primary)",
              textDecoration: step.status === "done" ? "line-through" : "none",
            }} />
            <TypeBadge type={step.type} onChange={t => patch({ type: t })} />
            {step.date && <span style={{ fontSize: 11, color: "var(--color-text-tertiary)", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 4 }}><Calendar size={10} />{new Date(step.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>}
            {step.duration && <span style={{ fontSize: 11, color: "var(--color-text-tertiary)", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 4 }}><Clock size={10} />{step.duration}</span>}
            <button onClick={() => onDelete(step.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-tertiary)", display: "flex", padding: 3, borderRadius: 6, transition: "color 0.15s, background 0.15s", opacity: hovered ? 1 : 0 }}
              onMouseEnter={e => { e.currentTarget.style.color = "var(--color-text-danger)"; e.currentTarget.style.background = "var(--color-background-danger)"; }}
              onMouseLeave={e => { e.currentTarget.style.color = "var(--color-text-tertiary)"; e.currentTarget.style.background = "transparent"; }}
            ><Trash2 size={13} strokeWidth={1.5} /></button>
          </div>

          {/* Body */}
          {step.expanded && (
            <div style={{ padding: "0 14px 14px 42px", borderTop: "0.5px solid var(--color-border-tertiary)", display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ paddingTop: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                  <AlignLeft size={11} color="var(--color-text-tertiary)" />
                  <span style={{ fontSize: 11, color: "var(--color-text-tertiary)", letterSpacing: "0.06em", textTransform: "uppercase" as const }}>Description</span>
                </div>
                <EditableText value={step.description} onChange={v => patch({ description: v })} placeholder="Ajouter une description..." multiline style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.6 }} />
              </div>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" as const }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 5 }}><Calendar size={10} color="var(--color-text-tertiary)" /><span style={{ fontSize: 11, color: "var(--color-text-tertiary)", textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>Date</span></div>
                  <input type="date" value={step.date} onChange={e => patch({ date: e.target.value })} style={{ background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", padding: "5px 10px", fontSize: 12, color: "var(--color-text-secondary)", outline: "none", cursor: "pointer" }} />
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 5 }}><Clock size={10} color="var(--color-text-tertiary)" /><span style={{ fontSize: 11, color: "var(--color-text-tertiary)", textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>Durée</span></div>
                  <EditableText value={step.duration} onChange={v => patch({ duration: v })} placeholder="ex: 2h, 3 jours..." style={{ fontSize: 12, color: "var(--color-text-secondary)", background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", padding: "5px 10px" }} />
                </div>
              </div>
              {step.children.length > 0 && (
                <div>
                  <button onClick={() => patch({ childrenExpanded: !step.childrenExpanded })} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", fontSize: 11, color: "var(--color-text-tertiary)", marginBottom: step.childrenExpanded ? 10 : 0, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>
                    {step.childrenExpanded ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                    {step.children.length} sous-étape{step.children.length > 1 ? "s" : ""}
                  </button>
                  {step.childrenExpanded && <StepList steps={step.children} depth={depth + 1} onUpdate={onUpdate} onDelete={onDelete} onAddChild={onAddChild} onAddSibling={onAddSibling} />}
                </div>
              )}
              <button onClick={() => onAddChild(step.id)} style={{ display: "flex", alignItems: "center", gap: 6, width: "fit-content", background: "none", border: "0.5px dashed var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", padding: "6px 12px", cursor: "pointer", fontSize: 12, color: "var(--color-text-tertiary)", transition: "border-color 0.15s, color 0.15s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--c-purple-600)"; e.currentTarget.style.color = "var(--c-purple-600)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--color-border-secondary)"; e.currentTarget.style.color = "var(--color-text-tertiary)"; }}
              ><Plus size={11} strokeWidth={2} /> Ajouter une sous-étape</button>
            </div>
          )}
        </div>

        {/* Insert between */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "3px 0 3px 14px", opacity: sibHov ? 1 : 0, transition: "opacity 0.15s" }}
          onMouseEnter={() => setSibHov(true)} onMouseLeave={() => setSibHov(false)}
        >
          <div style={{ flex: 1, height: 1, background: "var(--color-border-tertiary)" }} />
          <button onClick={() => onAddSibling(step.id)} style={{ width: 20, height: 20, borderRadius: "50%", background: "var(--color-background-primary)", border: "0.5px solid var(--c-purple-600)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--c-purple-600)", transition: "background 0.15s" }}
            onMouseEnter={e => (e.currentTarget.style.background = "var(--c-purple-50)")}
            onMouseLeave={e => (e.currentTarget.style.background = "var(--color-background-primary)")}
          ><Plus size={10} strokeWidth={2.5} /></button>
          <div style={{ flex: 1, height: 1, background: "var(--color-border-tertiary)" }} />
        </div>
      </div>
    </div>
  );
}

function StepList({ steps, depth, onUpdate, onDelete, onAddChild, onAddSibling }: {
  steps: Step[]; depth: number;
  onUpdate: (id: string, p: Partial<Step>) => void; onDelete: (id: string) => void;
  onAddChild: (pid: string) => void; onAddSibling: (aid: string) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, paddingLeft: depth > 0 ? 8 : 0 }}>
      {steps.map((s, i) => <StepCard key={s.id} step={s} depth={depth} index={i} total={steps.length} onUpdate={onUpdate} onDelete={onDelete} onAddChild={onAddChild} onAddSibling={onAddSibling} />)}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// AGENDA TAB PANEL
// ═══════════════════════════════════════════════════════════════════════════════

function AgendaTab() {
  const [steps, setSteps] = useState<Step[]>(DEMO_STEPS);
  const { done, total } = computeProgress(steps);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const onUpdate   = (id: string, p: Partial<Step>) => setSteps(prev => updateStepTree(prev, id, p));
  const onDelete   = (id: string) => setSteps(prev => deleteStepTree(prev, id));
  const onAddChild = (pid: string) => setSteps(prev => addChildTo(prev, pid));
  const onAddSib   = (aid: string) => setSteps(prev => addAfter(prev, aid));
  const onAddRoot  = () => setSteps(prev => [...prev, makeStep()]);

  return (
    <section style={{ background: "var(--color-background-primary)", padding: "2rem", borderRadius: "var(--border-radius-lg)", border: "0.5px solid var(--color-border-tertiary)" }}>
      <style>{`
        [contenteditable]:empty:before { content: attr(data-placeholder); color: var(--color-text-tertiary); pointer-events: none; }
        input[type="date"]::-webkit-calendar-picker-indicator { opacity: 0.4; cursor: pointer; }
      `}</style>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "2rem", paddingBottom: "1.5rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ padding: 8, background: "var(--c-purple-50)", borderRadius: "var(--border-radius-md)", display: "flex" }}>
              <Clock size={18} color="var(--c-purple-600)" strokeWidth={1.5} />
            </div>
            <h3>Déroulement de la formation</h3>
          </div>
          <p style={{ fontSize: 13, color: "var(--color-text-tertiary)", marginLeft: 42 }}>
            Cliquez sur un titre pour le modifier · dépliez pour voir les détails
          </p>
        </div>
        <button onClick={onAddRoot} style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0, padding: "9px 18px", background: "var(--c-purple-600)", color: "#ffffff", border: "none", borderRadius: "var(--border-radius-md)", fontSize: 13, fontWeight: 500, cursor: "pointer", transition: "opacity 0.15s" }}
          onMouseEnter={e => (e.currentTarget.style.opacity = "0.85")} onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
        ><Plus size={14} strokeWidth={2} /> Ajouter une étape</button>
      </div>

      {/* Progress bar */}
      <div style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-lg)", padding: "1rem 1.25rem", marginBottom: "2rem", display: "flex", alignItems: "center", gap: "1.5rem" }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: "var(--color-text-tertiary)", fontWeight: 500 }}>Progression</span>
            <span style={{ fontSize: 12, fontWeight: 500, color: pct === 100 ? "var(--c-teal-600)" : "var(--color-text-secondary)" }}>{done}/{total} étapes · {pct}%</span>
          </div>
          <div style={{ height: 4, background: "var(--color-border-tertiary)", borderRadius: 4 }}>
            <div style={{ height: "100%", borderRadius: 4, width: `${pct}%`, transition: "width 0.4s ease", background: pct === 100 ? "var(--c-teal-600)" : "var(--c-purple-600)" }} />
          </div>
        </div>
        <div style={{ display: "flex", gap: 14, flexShrink: 0 }}>
          {(Object.entries(STATUS_CFG) as [StepStatus, typeof STATUS_CFG[StepStatus]][]).map(([s, c]) => {
            const Icon = c.icon; let n = 0;
            const walk = (ss: Step[]) => ss.forEach(step => { if (step.status === s) n++; walk(step.children); });
            walk(steps);
            return <div key={s} title={c.label} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: n > 0 ? c.color : "var(--color-border-secondary)" }}><Icon size={13} strokeWidth={1.5} /><span>{n}</span></div>;
          })}
        </div>
      </div>

      {/* Timeline */}
      {steps.length > 0 ? (
        <div style={{ paddingLeft: 16, borderLeft: "1px solid var(--color-border-tertiary)" }}>
          <StepList steps={steps} depth={0} onUpdate={onUpdate} onDelete={onDelete} onAddChild={onAddChild} onAddSibling={onAddSib} />
        </div>
      ) : (
        <div style={{ padding: "5rem 0", textAlign: "center", border: "0.5px dashed var(--color-border-primary)", borderRadius: "var(--border-radius-lg)", background: "var(--color-background-secondary)" }}>
          <div style={{ width: 48, height: 48, background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
            <Zap size={22} color="var(--color-text-tertiary)" strokeWidth={1.5} />
          </div>
          <p style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 6 }}>Aucune étape définie</p>
          <p style={{ fontSize: 13, color: "var(--color-text-tertiary)", marginBottom: 20 }}>Structurez le déroulement de votre formation étape par étape.</p>
          <button onClick={onAddRoot} style={{ padding: "8px 20px", background: "var(--c-purple-50)", border: "0.5px solid var(--c-purple-600)", color: "var(--c-purple-600)", borderRadius: "var(--border-radius-md)", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
            Créer la première étape
          </button>
        </div>
      )}
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════

export default function EventDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [event, setEvent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    async function loadEvent() {
      try {
        const data = await getEventById(id as string);
        if (!data) router.push("/dashboard");
        setEvent(data);
      } catch (error) {
        console.error("Erreur lors du chargement de l'événement:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadEvent();
  }, [id, router]);

  if (isLoading) return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 48, height: 48, border: "3px solid var(--c-purple-600)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite", marginBottom: 16 }} />
      <span style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-secondary)" }}>Chargement des données...</span>
      <style jsx>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!event) return null;

  const managementLinks = [
    { name: "Vue d'ensemble", icon: Layout,    id: "overview"     },
    { name: "Agenda",         icon: Clock,     id: "agenda"       },
    { name: "Équipe",         icon: Briefcase, id: "staff"        },
    { name: "Intervenants",   icon: Mic2,      id: "speakers"     },
    { name: "Sponsors",       icon: Heart,     id: "sponsors"     },
    { name: "Participants",   icon: Users,     id: "participants" },
    { name: "Budget",         icon: DollarSign,id: "finance"      },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-background-tertiary)", color: "var(--color-text-primary)", paddingBottom: "5rem" }}>

      {/* Top Nav */}
      <nav style={{ position: "sticky", top: "64px", zIndex: 40, background: "var(--color-background-primary)", borderBottom: "0.5px solid var(--color-border-tertiary)", paddingLeft: "1.5rem", paddingRight: "1.5rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
            <button onClick={() => router.back()} style={{ padding: 8, background: "transparent", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", cursor: "pointer", color: "var(--color-text-secondary)" }}>
              <ArrowLeft size={20} />
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 500, color: "var(--color-text-secondary)" }} className="hidden sm:flex">
              <Link href="/dashboard" style={{ textDecoration: "none", color: "var(--color-text-secondary)" }}>Tableau de bord</Link>
              <ChevronRight size={14} color="var(--color-text-tertiary)" />
              <span style={{ color: "var(--color-text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 200 }}>{event.name}</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Link href={`/e/${id}`} target="_blank" style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", color: "var(--color-text-secondary)", borderRadius: "var(--border-radius-md)", fontSize: 14, fontWeight: 500, textDecoration: "none" }} className="hidden md:flex">
              <ExternalLink size={16} /> Page publique
            </Link>
            <Link href={`/events/${id}/edit`} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", background: "var(--c-purple-600)", color: "#ffffff", borderRadius: "var(--border-radius-md)", fontSize: 14, fontWeight: 500, textDecoration: "none" }}>
              <Edit3 size={16} /> Modifier
            </Link>
          </div>
        </div>
      </nav>

      {/* Event Header */}
      <header style={{ background: "var(--color-background-primary)", borderBottom: "0.5px solid var(--color-border-tertiary)", paddingTop: "3rem", paddingBottom: "2.5rem", paddingLeft: "1.5rem", paddingRight: "1.5rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
              <span style={{ padding: "6px 12px", background: "var(--c-purple-50)", color: "var(--c-purple-600)", borderRadius: "var(--border-radius-md)", fontSize: 12, fontWeight: 500 }}>
                {event.category || "Général"}
              </span>
              <span style={{ padding: "6px 12px", background: "var(--color-background-secondary)", color: "var(--color-text-secondary)", borderRadius: "var(--border-radius-md)", fontSize: 12, fontWeight: 500, display: "flex", alignItems: "center", gap: 8 }}>
                <Globe size={14} /> {event.modality === "VIRTUAL" ? "Virtuel" : "Présentiel"}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: 8 }}>
                <div style={{ width: 8, height: 8, background: "var(--c-teal-600)", borderRadius: "50%" }} />
                <span style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)" }}>Actif</span>
              </div>
            </div>
            <h1 style={{ fontSize: 38, fontWeight: 500, color: "var(--color-text-primary)", margin: 0 }}>{event.name}</h1>
            <p style={{ fontSize: 18, color: "var(--color-text-secondary)", lineHeight: 1.6, maxWidth: 800 }}>
              {event.description || "Aucune description fournie pour cet événement."}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", fontSize: 14, fontWeight: 500, color: "var(--color-text-secondary)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Calendar size={16} color="var(--color-text-info)" />{new Date(event.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}><MapPin size={16} color="var(--color-text-danger)" />{event.location || "Lieu non défini"}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Shield size={16} color="var(--c-coral-600)" />{event.visibility === "PUBLIC" ? "Public" : "Privé"}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "1rem", marginTop: "2rem" }}>
            <div style={{ flex: 1, padding: "1.5rem", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-lg)" }}>
              <div style={{ fontSize: 24, fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 4 }}>{event._count.participants}</div>
              <div style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-tertiary)" }}>Participants</div>
            </div>
            <div style={{ flex: 1, padding: "1.5rem", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-lg)" }}>
              <div style={{ fontSize: 24, fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 4 }}>{event._count.eventSpeakers}</div>
              <div style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-tertiary)" }}>Intervenants</div>
            </div>
          </div>
        </div>
      </header>

      {/* Tab Nav */}
      <nav style={{ position: "sticky", top: 128, zIndex: 30, background: "var(--color-background-primary)", borderBottom: "0.5px solid var(--color-border-tertiary)", paddingLeft: "1.5rem", paddingRight: "1.5rem", overflowX: "auto" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", alignItems: "center", gap: 4, height: 56 }}>
          {managementLinks.map(link => (
            <button key={link.id} onClick={() => setActiveTab(link.id)} style={{
              display: "flex", alignItems: "center", gap: 8, padding: "8px 16px",
              borderRadius: 6, border: "none", flexShrink: 0,
              background: activeTab === link.id ? "var(--color-background-secondary)" : "transparent",
              color: activeTab === link.id ? "var(--color-text-info)" : "var(--color-text-secondary)",
              fontSize: 14, fontWeight: 500, cursor: "pointer",
            }}>
              <link.icon size={16} strokeWidth={1.5} />
              {link.name}
            </button>
          ))}
        </div>
      </nav>

      {/* Content */}
      <main style={{ maxWidth: "1200px", margin: "0 auto", width: "100%", paddingLeft: "1.5rem", paddingRight: "1.5rem", paddingTop: "3rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "3rem" }}>
          <div style={{ flex: 1 }}>

            {/* Overview tab */}
            {activeTab === "overview" && (
              <section style={{ background: "var(--color-background-primary)", padding: "2rem", borderRadius: "var(--border-radius-lg)", border: "0.5px solid var(--color-border-tertiary)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "2rem", paddingBottom: "1.5rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ padding: 8, background: "var(--c-purple-50)", borderRadius: 8, display: "flex" }}>
                      <Clock size={20} color="var(--c-purple-600)" />
                    </div>
                    <h3>Programme de l'événement</h3>
                  </div>
                  <button onClick={() => setActiveTab("agenda")} style={{ fontSize: 12, fontWeight: 500, color: "var(--c-purple-600)", background: "var(--c-purple-50)", padding: "6px 12px", borderRadius: "var(--border-radius-md)", border: "none", cursor: "pointer" }}>
                    Gérer l'agenda →
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                  {event.agendaItems && event.agendaItems.length > 0 ? (
                    event.agendaItems.map((item: any, i: number) => (
                      <div key={i} style={{ display: "flex", gap: "2rem", position: "relative" }}>
                        <div style={{ width: "4rem", paddingTop: 4, fontSize: 14, fontWeight: 500, color: "var(--color-text-tertiary)", textAlign: "right" }}>
                          {new Date(item.startTime).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                        </div>
                        <div style={{ flex: 1, paddingBottom: "2.5rem", borderLeft: "0.5px solid var(--color-border-tertiary)", paddingLeft: "2rem", position: "relative" }}>
                          <div style={{ position: "absolute", left: -5, top: 8, width: 10, height: 10, borderRadius: "50%", background: "var(--color-border-tertiary)" }} />
                          <h4 style={{ fontSize: 16, fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 8 }}>{item.title}</h4>
                          <div style={{ display: "flex", alignItems: "center", gap: "1rem", fontSize: 14, color: "var(--color-text-secondary)" }}>
                            <span style={{ display: "flex", alignItems: "center", gap: 6 }}><MapPin size={14} color="var(--color-text-tertiary)" />{item.location || "Salle principale"}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ padding: "5rem 0", textAlign: "center", border: "0.5px dashed var(--color-border-primary)", borderRadius: "var(--border-radius-lg)", background: "var(--color-background-secondary)" }}>
                      <Zap size={32} color="var(--color-text-tertiary)" strokeWidth={1} style={{ margin: "0 auto 1rem auto" }} />
                      <p style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-secondary)" }}>Aucune activité programmée pour le moment.</p>
                      <button onClick={() => setActiveTab("agenda")} style={{ marginTop: "1rem", fontSize: 14, fontWeight: 500, color: "var(--color-text-info)", background: "none", border: "none", cursor: "pointer" }}>
                        Ouvrir l'agenda →
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ✅ Agenda tab */}
            {activeTab === "agenda" && <AgendaTab />}

            {/* Other tabs placeholder */}
            {activeTab !== "overview" && activeTab !== "agenda" && (
              <div style={{ padding: "8rem 0", textAlign: "center", background: "var(--color-background-primary)", borderRadius: "var(--border-radius-lg)", border: "0.5px solid var(--color-border-tertiary)" }}>
                <div style={{ width: 64, height: 64, background: "var(--color-background-secondary)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem auto" }}>
                  <Layout size={32} color="var(--color-text-tertiary)" />
                </div>
                <h3 style={{ marginBottom: 8 }}>Module en développement</h3>
                <p style={{ fontSize: 14, color: "var(--color-text-secondary)", maxWidth: 320, margin: "0 auto" }}>
                  La gestion des {activeTab} est en cours de déploiement pour votre espace.
                </p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            {/* Organizer */}
            <div style={{ background: "var(--color-background-primary)", borderRadius: "var(--border-radius-lg)", padding: "2rem", border: "0.5px solid var(--color-border-tertiary)" }}>
              <h4 style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-tertiary)", marginBottom: "1.5rem" }}>Organisateur</h4>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
                <div style={{ width: 64, height: 64, borderRadius: "var(--border-radius-md)", overflow: "hidden", background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", position: "relative" }}>
                  <Image src={event.organizer.image || "/default-avatar.png"} alt={event.organizer.name} fill sizes="64px" style={{ objectFit: "cover" }} />
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 4 }}>{event.organizer.name}</div>
                  <div style={{ fontSize: 14, color: "var(--color-text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 160 }}>{event.organizer.email}</div>
                </div>
              </div>
              <a
                href={`mailto:${event.organizer.email}?subject=${encodeURIComponent(
                  `Question à propos de l'événement ${event.name}`
                )}`}
                style={{ width: "100%", padding: 12, background: "var(--c-purple-600)", color: "#ffffff", borderRadius: "var(--border-radius-md)", fontSize: 14, fontWeight: 500, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, textDecoration: "none" }}
              >
                <MessageSquare size={18} /> Contacter l'hôte
              </a>
            </div>

            {/* Analytics */}
            <div style={{ background: "var(--color-background-info)", borderRadius: "var(--border-radius-lg)", padding: "2rem", border: "2px solid var(--color-border-info)", color: "var(--color-text-info)", position: "relative", overflow: "hidden" }}>
              <div style={{ padding: 12, background: "rgba(0,0,0,0.05)", borderRadius: "var(--border-radius-md)", width: "fit-content", marginBottom: "1rem" }}>
                <BarChart3 size={24} />
              </div>
              <h4 style={{ fontSize: 20, fontWeight: 500, marginBottom: 8 }}>Analyses de l'événement</h4>
              <p style={{ color: "var(--color-text-info)", fontSize: 14, lineHeight: 1.6, marginBottom: "1.5rem" }}>Suivez l'engagement des participants et les performances en temps réel.</p>
              <Link href={`/events/${id}/analytics`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", padding: "12px 20px", background: "var(--color-background-primary)", color: "var(--color-text-info)", borderRadius: "var(--border-radius-md)", fontSize: 14, fontWeight: 500, textDecoration: "none" }}>
                Voir le rapport complet <ChevronRight size={16} />
              </Link>
            </div>

            {/* Pro tip */}
            <div style={{ padding: "2rem", background: "var(--c-coral-50)", borderRadius: "var(--border-radius-lg)", border: `0.5px solid var(--c-coral-600)` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: "1rem", color: "var(--c-coral-800)" }}>
                <Zap size={20} fill="currentColor" />
                <span style={{ fontSize: 14, fontWeight: 500 }}>Astuce de pro</span>
              </div>
              <p style={{ fontSize: 13, color: "var(--c-coral-800)", lineHeight: 1.6 }}>
                N'oubliez pas d'envoyer un email de rappel à vos participants 24 heures avant le début de l'événement.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "1rem", opacity: 0.8, marginTop: "4rem" }}>
        <div style={{ width: 40, height: "0.5px", background: "var(--color-border-tertiary)" }} />
        <div style={{ fontSize: 12, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-text-tertiary)" }}>Plateforme EventFlow</div>
        <div style={{ width: 40, height: "0.5px", background: "var(--color-border-tertiary)" }} />
      </div>
    </div>
  );
}