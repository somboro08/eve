"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Plus, ChevronDown, ChevronRight, GripVertical, Trash2,
  Clock, Calendar, AlignLeft, CheckCircle2,
  Circle, PlayCircle, PauseCircle, X, ArrowLeft, Zap
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type StepStatus = "pending" | "active" | "done" | "paused";
export type StepType   = "session" | "break" | "workshop" | "exam" | "milestone";

export interface Step {
  id: string;
  title: string;
  description: string;
  date: string;
  duration: string;
  type: StepType;
  status: StepStatus;
  children: Step[];
  expanded: boolean;
  childrenExpanded: boolean;
}

// ─── Constants (matching app/events/[id]/page.tsx) ──────────────────────────

const TYPE_CONFIG: Record<StepType, { label: string; color: string; bg: string }> = {
  session:   { label: "Session",    color: "var(--c-purple-600)", bg: "var(--c-purple-50)" },
  workshop:  { label: "Atelier",    color: "var(--c-teal-600)",   bg: "var(--c-teal-50)"   },
  break:     { label: "Pause",      color: "var(--color-text-tertiary)", bg: "var(--color-background-secondary)" },
  exam:      { label: "Évaluation", color: "var(--c-coral-600)",  bg: "var(--c-coral-50)"  },
  milestone: { label: "Jalon",      color: "var(--c-pink-600)",   bg: "var(--c-pink-50)"   },
};

const STATUS_CONFIG: Record<StepStatus, { icon: typeof Circle; color: string; label: string }> = {
  pending: { icon: Circle,       color: "var(--color-border-secondary)", label: "À venir"   },
  active:  { icon: PlayCircle,   color: "var(--c-teal-600)",             label: "En cours"  },
  done:    { icon: CheckCircle2, color: "var(--color-text-tertiary)",    label: "Terminé"   },
  paused:  { icon: PauseCircle,  color: "var(--c-coral-600)",            label: "En pause"  },
};

const STATUS_CYCLE: StepStatus[] = ["pending", "active", "done", "paused"];

// ─── Utilities ────────────────────────────────────────────────────────────────

const uid = () => Math.random().toString(36).slice(2, 9);

export const makeStep = (overrides: Partial<Step> = {}): Step => ({
  id: uid(),
  title: "Nouvelle étape",
  description: "",
  date: "",
  duration: "",
  type: "session",
  status: "pending",
  children: [],
  expanded: true,
  childrenExpanded: true,
  ...overrides,
});

// ─── Inline editable text ─────────────────────────────────────────────────────

function EditableText({
  value, onChange, placeholder = "...", multiline = false, style = {}
}: {
  value: string; onChange: (v: string) => void;
  placeholder?: string; multiline?: boolean; style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [editing, setEditing] = useState(false);

  return (
    <div
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      onFocus={() => setEditing(true)}
      onBlur={() => {
        setEditing(false);
        onChange(ref.current?.innerText?.trim() ?? "");
      }}
      onKeyDown={e => {
        if (!multiline && e.key === "Enter") { e.preventDefault(); ref.current?.blur(); }
        if (e.key === "Escape") ref.current?.blur();
      }}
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
    >
      {value}
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TypeBadge({ type, onChange }: { type: StepType; onChange: (t: StepType) => void }) {
  const [open, setOpen] = useState(false);
  const cfg = TYPE_CONFIG[type];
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
          {(Object.keys(TYPE_CONFIG) as StepType[]).map(t => (
            <button key={t} onClick={() => { onChange(t); setOpen(false); }} style={{
              width: "100%", textAlign: "left", padding: "7px 12px", display: "block",
              background: t === type ? "var(--color-background-secondary)" : "transparent",
              border: "none", borderRadius: "var(--border-radius-md)", cursor: "pointer",
              fontSize: 13, color: TYPE_CONFIG[t].color,
            }}>{TYPE_CONFIG[t].label}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusDot({ status, onChange }: { status: StepStatus; onChange: (s: StepStatus) => void }) {
  const { icon: Icon, color, label } = STATUS_CONFIG[status];
  return (
    <button onClick={() => onChange(STATUS_CYCLE[(STATUS_CYCLE.indexOf(status) + 1) % STATUS_CYCLE.length])}
      title={label} style={{ background: "none", border: "none", cursor: "pointer", padding: 2, color, display: "flex", flexShrink: 0, transition: "transform 0.15s" }}
      onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.2)")}
      onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
    ><Icon size={16} strokeWidth={1.5} /></button>
  );
}

// ─── Recursive Step Card ──────────────────────────────────────────────────────

interface StepCardProps {
  step: Step;
  depth: number;
  index: number;
  total: number;
  onUpdate: (id: string, patch: Partial<Step>) => void;
  onDelete: (id: string) => void;
  onAddChild: (parentId: string) => void;
  onAddSibling: (afterId: string) => void;
}

function StepCard({ step, depth, index, total, onUpdate, onDelete, onAddChild, onAddSibling }: StepCardProps) {
  const [hovered, setHovered] = useState(false);
  const [sibHov, setSibHov] = useState(false);
  const cfg = TYPE_CONFIG[step.type];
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
          borderTop: `0.5px solid ${hovered ? "var(--color-border-secondary)" : "var(--color-border-tertiary)"}`,
          borderRight: `0.5px solid ${hovered ? "var(--color-border-secondary)" : "var(--color-border-tertiary)"}`,
          borderBottom: `0.5px solid ${hovered ? "var(--color-border-secondary)" : "var(--color-border-tertiary)"}`,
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
                  <span style={{ fontSize: 11, color: "var(--color-text-tertiary)", letterSpacing: "0.06em", textTransform: "uppercase" }}>Description</span>
                </div>
                <EditableText value={step.description} onChange={v => patch({ description: v })} placeholder="Ajouter une description..." multiline style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.6 }} />
              </div>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 5 }}><Calendar size={10} color="var(--color-text-tertiary)" /><span style={{ fontSize: 11, color: "var(--color-text-tertiary)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Date</span></div>
                  <input type="date" value={step.date} onChange={e => patch({ date: e.target.value })} style={{ background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", padding: "5px 10px", fontSize: 12, color: "var(--color-text-secondary)", outline: "none", cursor: "pointer" }} />
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 5 }}><Clock size={10} color="var(--color-text-tertiary)" /><span style={{ fontSize: 11, color: "var(--color-text-tertiary)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Durée</span></div>
                  <EditableText value={step.duration} onChange={v => patch({ duration: v })} placeholder="ex: 2h, 3 jours..." style={{ fontSize: 12, color: "var(--color-text-secondary)", background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", padding: "5px 10px" }} />
                </div>
              </div>
              {step.children.length > 0 && (
                <div>
                  <button onClick={() => patch({ childrenExpanded: !step.childrenExpanded })} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", fontSize: 11, color: "var(--color-text-tertiary)", marginBottom: step.childrenExpanded ? 10 : 0, textTransform: "uppercase", letterSpacing: "0.06em" }}>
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

// ─── Step List ────────────────────────────────────────────────────────────────

function StepList({
  steps, depth, onUpdate, onDelete, onAddChild, onAddSibling
}: {
  steps: Step[]; depth: number;
  onUpdate: (id: string, patch: Partial<Step>) => void;
  onDelete: (id: string) => void;
  onAddChild: (parentId: string) => void;
  onAddSibling: (afterId: string) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, paddingLeft: depth > 0 ? 8 : 0 }}>
      {steps.map((step, i) => (
        <StepCard
          key={step.id}
          step={step}
          depth={depth}
          index={i}
          total={steps.length}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onAddChild={onAddChild}
          onAddSibling={onAddSibling}
        />
      ))}
    </div>
  );
}

// ─── Immutable tree helpers ───────────────────────────────────────────────────

function updateStepInTree(steps: Step[], id: string, patch: Partial<Step>): Step[] {
  return steps.map(s => {
    if (s.id === id) return { ...s, ...patch };
    if (s.children.length > 0) return { ...s, children: updateStepInTree(s.children, id, patch) };
    return s;
  });
}

function deleteStepFromTree(steps: Step[], id: string): Step[] {
  return steps
    .filter(s => s.id !== id)
    .map(s => ({ ...s, children: deleteStepFromTree(s.children, id) }));
}

function addChildToTree(steps: Step[], parentId: string): Step[] {
  return steps.map(s => {
    if (s.id === parentId) {
      return { ...s, expanded: true, children: [...s.children, makeStep()] };
    }
    if (s.children.length > 0) return { ...s, children: addChildToTree(s.children, parentId) };
    return s;
  });
}

function addSiblingToTree(steps: Step[], afterId: string): Step[] {
  const index = steps.findIndex(s => s.id === afterId);
  if (index !== -1) {
    const newSteps = [...steps];
    newSteps.splice(index + 1, 0, makeStep());
    return newSteps;
  }
  return steps.map(s => ({
    ...s,
    children: addSiblingToTree(s.children, afterId)
  }));
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AgendaEditor({ 
  initialSteps = [], 
  onSaveSteps 
}: { 
  initialSteps: Step[]; 
  onSaveSteps: (steps: Step[]) => void 
}) {
  const [steps, setSteps] = useState<Step[]>(initialSteps);

  useEffect(() => {
    if (initialSteps && initialSteps.length > 0) {
      setSteps(initialSteps);
    }
  }, [initialSteps]);

  const handleUpdate = useCallback((id: string, patch: Partial<Step>) => {
    setSteps(prev => updateStepInTree(prev, id, patch));
  }, []);

  const handleDelete = useCallback((id: string) => {
    setSteps(prev => deleteStepFromTree(prev, id));
  }, []);

  const handleAddChild = useCallback((parentId: string) => {
    setSteps(prev => addChildToTree(prev, parentId));
  }, []);

  const handleAddSibling = useCallback((afterId: string) => {
    setSteps(prev => addSiblingToTree(prev, afterId));
  }, []);

  const handleAddRoot = () => {
    setSteps(prev => [...prev, makeStep()]);
  };

  const totalSteps = (ss: Step[]): { done: number, total: number } => {
    let done = 0, total = 0;
    const walk = (items: Step[]) => items.forEach(s => {
      if (s.children.length === 0) {
        total++;
        if (s.status === "done") done++;
      } else {
        walk(s.children);
      }
    });
    walk(ss);
    return { done, total };
  };

  const { done, total } = totalSteps(steps);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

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
            <h3 style={{ fontSize: 18, fontWeight: 500, color: "var(--color-text-primary)" }}>Déroulement de la formation</h3>
          </div>
          <p style={{ fontSize: 13, color: "var(--color-text-tertiary)", marginLeft: 42 }}>
            Cliquez sur un titre pour le modifier · dépliez pour voir les détails
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button 
            onClick={() => onSaveSteps(steps)}
            style={{ 
              display: "flex", alignItems: "center", gap: 8, flexShrink: 0, 
              padding: "9px 18px", background: "var(--color-background-secondary)", 
              color: "var(--color-text-primary)", border: "0.5px solid var(--color-border-tertiary)", 
              borderRadius: "var(--border-radius-md)", fontSize: 13, fontWeight: 500, 
              cursor: "pointer", transition: "all 0.15s" 
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = "var(--color-border-secondary)")}
            onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--color-border-tertiary)")}
          >
            <CheckCircle2 size={14} strokeWidth={2} /> 
            Enregistrer
          </button>
          <button 
            onClick={handleAddRoot} 
            style={{ 
              display: "flex", alignItems: "center", gap: 8, flexShrink: 0, 
              padding: "9px 18px", background: "var(--c-purple-600)", 
              color: "#ffffff", border: "none", 
              borderRadius: "var(--border-radius-md)", fontSize: 13, fontWeight: 500, 
              cursor: "pointer", transition: "opacity 0.15s" 
            }}
            onMouseEnter={e => (e.currentTarget.style.opacity = "0.85")} 
            onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
          >
            <Plus size={14} strokeWidth={2} /> 
            Ajouter une étape
          </button>
        </div>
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
          {(Object.entries(STATUS_CONFIG) as [StepStatus, typeof STATUS_CONFIG[StepStatus]][]).map(([s, c]) => {
            const Icon = c.icon;
            let n = 0;
            const walk = (ss: Step[]) => ss.forEach(step => { if (step.status === s) n++; walk(step.children); });
            walk(steps);
            return <div key={s} title={c.label} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: n > 0 ? c.color : "var(--color-border-secondary)" }}><Icon size={13} strokeWidth={1.5} /><span>{n}</span></div>;
          })}
        </div>
      </div>

      {/* Timeline */}
      {steps.length > 0 ? (
        <div style={{ paddingLeft: 16, borderLeft: "1px solid var(--color-border-tertiary)" }}>
          <StepList steps={steps} depth={0} onUpdate={handleUpdate} onDelete={handleDelete} onAddChild={handleAddChild} onAddSibling={handleAddSibling} />
        </div>
      ) : (
        <div style={{ padding: "5rem 0", textAlign: "center", border: "0.5px dashed var(--color-border-primary)", borderRadius: "var(--border-radius-lg)", background: "var(--color-background-secondary)" }}>
          <div style={{ width: 48, height: 48, background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
            <Zap size={22} color="var(--color-text-tertiary)" strokeWidth={1.5} />
          </div>
          <p style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 6 }}>Aucune étape définie</p>
          <p style={{ fontSize: 13, color: "var(--color-text-tertiary)", marginBottom: 20 }}>Structurez le déroulement de votre formation étape par étape.</p>
          <button onClick={handleAddRoot} style={{ padding: "8px 20px", background: "var(--c-purple-50)", border: "0.5px solid var(--c-purple-600)", color: "var(--c-purple-600)", borderRadius: "var(--border-radius-md)", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
            Créer la première étape
          </button>
        </div>
      )}
    </section>
  );
}
