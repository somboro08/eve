"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { 
  ShieldCheck, Save, Loader2, AlertCircle, CheckCircle2,
  FileText, ArrowLeft, Info, Terminal
} from "lucide-react";

export default function AdmissionCriteriaManagementPage() {
  const { id } = useParams(); // Event ID
  const [admissionCriteria, setAdmissionCriteria] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchAdmissionCriteria = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/events/${id}/edit/admission-criteria`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to fetch admission criteria.");
      }
      const data = await response.json();
      setAdmissionCriteria(data.admissionCriteria || "");
    } catch (err: any) {
      setError("ERREUR SYSTÈME: ÉCHEC DE LA RÉCUPÉRATION");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchAdmissionCriteria();
    }
  }, [id]);

  const handleSaveAdmissionCriteria = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`/api/events/${id}/edit/admission-criteria`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          admissionCriteria, 
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update admission criteria.");
      }

      setSuccess("STATUT: CRITÈRES D'ADMISSION SYNCHRONISÉS");
    } catch (err: any) {
      setError("ERREUR SYSTÈME: ÉCHEC DE LA MISE À JOUR");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center py-32 bg-background-tertiary">
      <Loader2 className="w-10 h-10 text-c-purple-600 mb-4 animate-spin" />
      <span className="text-sm font-medium text-text-secondary">Chargement des critères...</span>
    </div>
  );

  return (
    <div className="max-w-3xl space-y-8 pb-16 font-sans text-text-primary">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-6 bg-background-primary border-px-05 border-border-tertiary rounded-lg relative">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-background-info rounded-md flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-text-info" />
            </div>
            <h2 className="text-xl font-medium tracking-tight text-text-primary">Critères d'Admission</h2>
          </div>
          <p className="text-xs text-text-secondary font-medium uppercase tracking-wide ml-11">Gestion des prérequis d'entrée</p>
        </div>
        <button
          onClick={handleSaveAdmissionCriteria}
          disabled={isSaving}
          className="flex items-center gap-2 bg-c-purple-600 text-white px-5 py-2.5 rounded-md font-medium text-sm hover:bg-c-purple-800 transition-colors disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{isSaving ? "Sauvegarde..." : "Enregistrer les critères"}</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-background-danger border-px-05 border-border-danger rounded-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-background-primary rounded-md text-text-danger flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-text-danger">{error}</span>
          </div>
        </div>
      )}

      {success && (
        <div className="p-4 bg-background-success border-px-05 border-border-success rounded-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-background-primary rounded-md text-text-success flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-text-success">{success}</span>
          </div>
        </div>
      )}

      <div className="bg-background-primary border-px-05 border-border-tertiary p-6 rounded-lg space-y-6">
        <div className="flex items-center gap-3">
           <div className="p-1.5 bg-background-secondary rounded-md">
              <FileText className="w-4 h-4 text-text-tertiary" />
           </div>
           <h3 className="text-sm font-medium uppercase tracking-wider text-text-secondary">Définition des prérequis</h3>
        </div>

        <form onSubmit={handleSaveAdmissionCriteria} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="admissionCriteria" className="block text-xs font-medium text-text-secondary uppercase tracking-wide ml-0.5">
              Texte des critères (Markdown supporté)
            </label>
            <textarea
              id="admissionCriteria"
              value={admissionCriteria}
              onChange={(e) => setAdmissionCriteria(e.target.value)}
              rows={12}
              className="w-full bg-background-secondary border-px-05 border-border-tertiary rounded-md py-3 px-4 text-sm font-normal text-text-primary focus:border-border-secondary outline-none transition-all resize-y placeholder:text-text-tertiary leading-relaxed"
              placeholder="Décrivez les conditions d'accès à l'événement..."
            ></textarea>
          </div>
          
          <div className="bg-background-info border-px-05 border-border-info/30 rounded-lg p-4 flex gap-3">
             <Info className="w-4 h-4 text-text-info shrink-0 mt-0.5" />
             <p className="text-xs text-text-info/80 leading-relaxed">
                Ces critères seront affichés sur la page publique de l'événement et lors du processus d'inscription. Vous pouvez utiliser le format Markdown pour la mise en forme.
             </p>
          </div>
        </form>
      </div>
    </div>
  );
}
