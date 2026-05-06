"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Plus, Calendar, Clock, User, Trash2, Edit2, 
  ChevronRight, Layers, Layout, Filter, MoreVertical,
  CheckCircle2, AlertCircle, GripVertical, Terminal, Zap, Activity,
  X, ArrowLeft, Info, Loader2
} from "lucide-react";
import Link from "next/link";
import AgendaEditor, { Step, makeStep, StepStatus, StepType } from "../../../../../@app/Agenda";
import { getTimelinePhases, createPhase, createTask, deleteTask, deletePhase, syncAgenda } from "../../../timeline-actions";

// --- Type Conversions ---
const convertBackendToSteps = (phases: any[]): Step[] => {
  if (!phases) return [];
  return phases.map(phase => ({
    id: phase.id,
    title: phase.title,
    description: '',
    date: phase.tasks && phase.tasks.length > 0 ? new Date(phase.tasks[0].startTime).toISOString().split('T')[0] : '',
    duration: '',
    type: 'milestone' as StepType,
    status: 'pending' as StepStatus,
    expanded: true,
    childrenExpanded: true,
    children: (phase.tasks || []).map((task: any) => ({
      id: task.id,
      title: task.title,
      description: task.description || '',
      date: new Date(task.startTime).toISOString().split('T')[0],
      duration: `${((new Date(task.endTime).getTime() - new Date(task.startTime).getTime()) / (1000 * 60 * 60)).toFixed(1)}h`,
      type: 'session' as StepType,
      status: 'pending' as StepStatus,
      expanded: false,
      childrenExpanded: false,
      children: []
    })),
  }));
};

export default function EventAgendaEditPage() {
  const { id } = useParams();
  const router = useRouter();
  const [steps, setSteps] = useState<Step[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAgenda();
  }, [id]);

  const loadAgenda = async () => {
    try {
      const phasesFromBackend = await getTimelinePhases(id as string);
      const convertedSteps = convertBackendToSteps(phasesFromBackend);
      setSteps(convertedSteps);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement du programme");
    } finally {
      setLoading(false);
    }
  };

  const onSaveSteps = useCallback(async (updatedSteps: Step[]) => {
    setSaving(true);
    try {
      await syncAgenda(id as string, updatedSteps);
    } catch (err) {
      console.error(err);
      setError("Échec de l'enregistrement");
    } finally {
      setSaving(false);
    }
  }, [id]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32">
      <Loader2 className="w-10 h-10 text-c-purple-600 mb-4 animate-spin" />
      <span className="text-sm font-medium text-text-secondary">Initialisation du programme...</span>
    </div>
  );

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {error && (
          <div className="mb-6 p-4 bg-background-danger border-px-05 border-border-danger rounded-md flex items-center gap-3 text-text-danger text-sm font-medium">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {saving && (
          <div className="fixed top-20 right-8 z-50 bg-background-primary border-px-05 border-border-tertiary px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-xs font-medium text-text-secondary animate-in fade-in slide-in-from-top-4">
            <Loader2 size={12} className="animate-spin text-c-purple-600" /> 
            Enregistrement en cours...
          </div>
        )}

        <AgendaEditor 
          initialSteps={steps} 
          onSaveSteps={onSaveSteps} 
        />
      </div>
    </div>
  );
}
