"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { 
  Lock, Globe, Users, Shield, 
  Settings, Save, Eye, EyeOff, Loader2,
  Terminal, Zap, Activity, AlertCircle, ChevronRight
} from "lucide-react";

export default function ConfigSettingsPage() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<any>({
    visibility: "PRIVATE",
    capacity: 0,
    allowRegistration: true,
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch(`/api/events/${id}`);
        if (!res.ok) throw new Error("Fetch failed");
        const data = await res.json();
        setConfig({
          visibility: data.visibility || "PRIVATE",
          capacity: data.capacity || 0,
          allowRegistration: true,
        });
      } catch (err) {
        setError("ERREUR SYSTÈME: ÉCHEC DU CHARGEMENT");
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    setSuccess(null);
    setError(null);
    try {
      const res = await fetch(`/api/events/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visibility: config.visibility,
          capacity: config.capacity
        }),
      });
      if (res.ok) {
        setSuccess("STATUT: PARAMÈTRES SYNCHRONISÉS");
      } else {
        throw new Error("Update failed");
      }
    } catch (err) {
      setError("ERREUR SYSTÈME: ÉCHEC DE LA TRANSMISSION");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 bg-background-tertiary">
      <Loader2 className="w-10 h-10 text-c-purple-600 mb-4 animate-spin" />
      <span className="text-sm font-medium text-text-secondary">Chargement de la configuration...</span>
    </div>
  );

  return (
    <div className="max-w-3xl space-y-8 pb-16 font-sans">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-6 bg-background-primary border-px-05 border-border-tertiary rounded-lg relative">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-background-info rounded-md flex items-center justify-center">
              <Shield className="w-5 h-5 text-text-info" />
            </div>
            <h2 className="text-xl font-medium tracking-tight text-text-primary">Registre de Sécurité</h2>
          </div>
          <p className="text-xs text-text-secondary font-medium uppercase tracking-wide ml-11">Paramètres d'accès et visibilité</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-c-purple-600 text-white px-5 py-2.5 rounded-md font-medium text-sm hover:bg-c-purple-800 transition-colors disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? "Synchronisation..." : "Enregistrer les modifications"}</span>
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

      <div className="space-y-8">
         <section className="space-y-4">
            <div className="flex items-center gap-3 ml-1">
               <h3 className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Matrice de visibilité</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <button 
                 onClick={() => setConfig({...config, visibility: "PUBLIC"})}
                 className={`p-6 rounded-lg border-px-05 transition-all flex flex-col gap-4 text-left ${
                   config.visibility === "PUBLIC" ? 'bg-background-info border-border-info text-text-info' : 'bg-background-primary border-border-tertiary text-text-secondary hover:border-border-secondary'
                 }`}
               >
                  <Globe className={`h-6 w-6 ${config.visibility === "PUBLIC" ? 'text-text-info' : 'text-text-tertiary'}`} />
                  <div>
                     <p className="font-medium text-sm">Découverte Globale</p>
                     <p className="text-xs mt-2 leading-relaxed opacity-80">Visible dans la marketplace générale et indexé par les moteurs de recherche.</p>
                  </div>
               </button>
               
               <button 
                 onClick={() => setConfig({...config, visibility: "PRIVATE"})}
                 className={`p-6 rounded-lg border-px-05 transition-all flex flex-col gap-4 text-left ${
                   config.visibility === "PRIVATE" ? 'bg-c-purple-50 border-c-purple-600 text-c-purple-600' : 'bg-background-primary border-border-tertiary text-text-secondary hover:border-border-secondary'
                 }`}
               >
                  <Lock className={`h-6 w-6 ${config.visibility === "PRIVATE" ? 'text-c-purple-600' : 'text-text-tertiary'}`} />
                  <div>
                     <p className="font-medium text-sm">Accès Sécurisé</p>
                     <p className="text-xs mt-2 leading-relaxed opacity-80">Seules les unités disposant du lien direct peuvent accéder aux données.</p>
                  </div>
               </button>
            </div>
         </section>

         <section className="space-y-4">
            <div className="flex items-center gap-3 ml-1">
               <h3 className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Limites & Inscriptions</h3>
            </div>
            
            <div className="bg-background-primary border-px-05 border-border-tertiary rounded-lg divide-y divide-border-tertiary">
               <div className="p-6 flex justify-between items-center group">
                  <div className="space-y-1">
                     <p className="font-medium text-text-primary text-sm">Limite de Capacité</p>
                     <p className="text-xs text-text-tertiary">Nombre maximum d'unités autorisées dans le registre.</p>
                  </div>
                  <div className="relative">
                     <input 
                        type="number" 
                        value={config.capacity}
                        onChange={(e) => setConfig({...config, capacity: parseInt(e.target.value)})}
                        className="w-24 bg-background-secondary border-px-05 border-border-tertiary rounded-md p-2 text-sm font-medium text-center text-text-primary outline-none focus:border-border-secondary transition-all"
                     />
                  </div>
               </div>
               
               <div className="p-6 flex justify-between items-center group">
                  <div className="space-y-1">
                     <p className="font-medium text-text-primary text-sm">Statut des Inscriptions</p>
                     <p className="text-xs text-text-tertiary">Activer ou désactiver l'interface d'enregistrement du noeud.</p>
                  </div>
                  <button 
                    onClick={() => setConfig({...config, allowRegistration: !config.allowRegistration})}
                    className={`w-11 h-6 rounded-full transition-all relative ${config.allowRegistration ? 'bg-text-success' : 'bg-border-tertiary'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${config.allowRegistration ? 'left-6' : 'left-1'}`}></div>
                  </button>
               </div>
            </div>
         </section>
      </div>
    </div>
  );
}

// Minimal CheckCircle2 icon
function CheckCircle2({ size = 16, className = "" }: { size?: number, className?: string }) {
  return (
    <svg 
      width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
