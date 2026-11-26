"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { 
  ArrowLeft, 
  Save, 
  User, 
  FileText, 
  Star, 
  MessageSquare, 
  CheckCircle2, 
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  Download,
  AlertCircle
} from "lucide-react";
import { getApplicationById, submitEvaluation, updateApplicationStatus } from "../../actions";

function EvaluationContent() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const appId = searchParams.get("appId");
  const router = useRouter();
  
  const [application, setApplication] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function loadApplication() {
      if (!appId) return;
      try {
        const data = await getApplicationById(appId as string);
        setApplication(data);
        // Initialize evaluations state from existing evaluations or empty
        const initialEvals = data?.program.criteria.map((c: any) => {
          const existing = data.evaluations.find((e: any) => e.criterionId === c.id);
          return {
            criterionId: c.id,
            name: c.name,
            score: existing?.score || 0,
            comment: existing?.comment || "",
            maxScore: c.maxScore || 10
          };
        });
        setEvaluations(initialEvals || []);
      } catch (error) {
        console.error("Failed to load application:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadApplication();
  }, [appId]);

  const handleScoreChange = (criterionId: string, score: number) => {
    setEvaluations(prev => prev.map(e => e.criterionId === criterionId ? { ...e, score } : e));
  };

  const handleCommentChange = (criterionId: string, comment: string) => {
    setEvaluations(prev => prev.map(e => e.criterionId === criterionId ? { ...e, comment } : e));
  };

  const handleStatusChange = async (applicationId: string, statusId?: string) => {
    if (!statusId) return;
    try {
      await updateApplicationStatus(applicationId, statusId);
      setApplication((current: any) => current ? { ...current, statusId } : current);
    } catch (error) {
      console.error("Failed to update application status:", error);
    }
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    try {
      await submitEvaluation(appId as string, evaluations);
      alert("Évaluation sauvegardée avec succès !");
    } catch (error) {
      console.error("Failed to submit evaluation:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (!appId) return (
    <div className="p-12 text-center bg-white rounded-3xl border-2 border-dashed border-gray-200 m-8">
      <AlertCircle className="w-12 h-12 text-orange-500 mx-auto mb-4" />
      <h3 className="text-xl font-bold text-gray-900 mb-2">Aucune candidature sélectionnée</h3>
      <p className="text-gray-500 mb-6">Veuillez sélectionner une candidature dans la liste pour commencer l'évaluation.</p>
      <button onClick={() => router.push(`/programs/${id}/applications`)} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold">
        Retour à la liste
      </button>
    </div>
  );

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-gray-100 overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0 z-20 shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold border border-blue-100">
              {application.user?.image ? (
                <img src={application.user.image} alt="" className="w-full h-full rounded-full object-cover" />
              ) : (
                <User className="w-5 h-5" />
              )}
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-none mb-1">{application.user?.name || "Anonyme"}</h1>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-500">ID: {application.id.slice(0, 8)}</span>
                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: application.status?.color + '20', color: application.status?.color }}>
                  {application.status?.name || "Nouveau"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center bg-gray-50 rounded-xl border border-gray-200 p-1">
            <button className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-gray-500 transition-all">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="px-3 text-xs font-bold text-gray-600">Candidature 1 / 12</span>
            <button className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-gray-500 transition-all">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <button 
            onClick={handleSubmit}
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50"
          >
            {isSaving ? "Enregistrement..." : (
              <>
                <Save className="w-4 h-4" />
                Valider l'évaluation
              </>
            )}
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Pane: Candidate Dossier */}
        <div className="w-1/2 overflow-y-auto bg-white border-r border-gray-200 p-8">
          <div className="max-w-2xl mx-auto space-y-10">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Dossier de candidature</h2>
              <button className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700">
                <Download className="w-4 h-4" />
                Tout télécharger
              </button>
            </div>

            {/* Form Responses */}
            <div className="space-y-8">
              {Object.entries(application.formResponse?.answers as any || {}).map(([key, value]: [string, any], index) => (
                <div key={index} className="space-y-2 group">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{key}</label>
                  <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100 text-gray-800 leading-relaxed font-medium">
                    {typeof value === 'string' ? value : JSON.stringify(value)}
                  </div>
                </div>
              ))}
            </div>

            {/* Mock for Documents */}
            <div className="space-y-4 pt-6 border-t border-gray-100">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                Pièces jointes
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {["Curriculum_Vitae.pdf", "Lettre_Motivation.pdf", "Projet_Innovation.docx"].map((file, i) => (
                  <div key={i} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50/30 transition-all cursor-pointer group">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-100 group-hover:bg-white rounded-lg transition-colors">
                        <FileText className="w-5 h-5 text-gray-400 group-hover:text-blue-500" />
                      </div>
                      <span className="text-sm font-bold text-gray-700">{file}</span>
                    </div>
                    <Download className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Pane: Evaluation Form */}
        <div className="w-1/2 overflow-y-auto p-8 bg-gray-50/50">
          <div className="max-w-2xl mx-auto space-y-8">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500 fill-current" />
                Grille d'évaluation
              </h2>
              
              <div className="space-y-10">
                {evaluations.map((eval_item, index) => (
                  <div key={index} className="space-y-4">
                    <div className="flex justify-between items-end">
                      <label className="text-sm font-bold text-gray-900">{eval_item.name}</label>
                      <span className="text-2xl font-black text-blue-600">{eval_item.score}<span className="text-gray-300 text-sm font-bold">/{eval_item.maxScore}</span></span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={eval_item.maxScore}
                      step="0.5"
                      value={eval_item.score}
                      onChange={(e) => handleScoreChange(eval_item.criterionId, parseFloat(e.target.value))}
                      className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                    <div className="relative">
                      <MessageSquare className="absolute left-4 top-4 w-4 h-4 text-gray-300" />
                      <textarea
                        placeholder="Ajouter une note pour ce critère..."
                        rows={2}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
                        value={eval_item.comment}
                        onChange={(e) => handleCommentChange(eval_item.criterionId, e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Decision Area */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Décision finale</h2>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => handleStatusChange(appId as string, application.program.statuses.find((s: any) => s.name.toLowerCase().includes("accept"))?.id)}
                  className="flex flex-col items-center gap-2 p-6 rounded-3xl border-2 border-green-100 bg-green-50/30 hover:bg-green-50 transition-all group"
                >
                  <div className="p-3 bg-green-100 text-green-600 rounded-2xl group-hover:scale-110 transition-transform">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <span className="font-bold text-green-700">Accepter</span>
                </button>
                <button 
                  onClick={() => handleStatusChange(appId as string, application.program.statuses.find((s: any) => s.name.toLowerCase().includes("refus"))?.id)}
                  className="flex flex-col items-center gap-2 p-6 rounded-3xl border-2 border-red-100 bg-red-50/30 hover:bg-red-50 transition-all group"
                >
                  <div className="p-3 bg-red-100 text-red-600 rounded-2xl group-hover:scale-110 transition-transform">
                    <XCircle className="w-8 h-8" />
                  </div>
                  <span className="font-bold text-red-700">Refuser</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProgramEvaluationPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EvaluationContent />
    </Suspense>
  );
}
