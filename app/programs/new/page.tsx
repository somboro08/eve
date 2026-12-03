"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  Info, 
  Calendar as CalendarIcon, 
  Settings, 
  Rocket,
  ImageIcon,
  Tag,
  Target,
  Trophy,
  Users,
  MapPin,
  FileCheck,
  Plus
  } from "lucide-react";
import { ProgramType } from "@prisma/client";
import { createProgram } from "../actions";

const STEPS = [
  { id: 1, title: "Informations générales", icon: Info },
  { id: 2, title: "Périodes et échéances", icon: CalendarIcon },
  { id: 3, title: "Configuration", icon: Settings },
  { id: 4, title: "Publication", icon: Rocket },
];

const PROGRAM_TYPES = [
  { id: "CALL_FOR_APPLICATIONS", title: "Appel à candidatures", description: "Recrutement, sélection de profils", icon: Users },
  { id: "CALL_FOR_PROJECTS", title: "Appel à projets", description: "Subventions, financements, bourses", icon: Target },
  { id: "COMPETITION", title: "Concours", description: "Compétition, prix, distinctions", icon: Trophy },
  { id: "INCUBATION_ACCELERATION", title: "Incubation / Accélération", description: "Programmes d'accompagnement", icon: Rocket },
];

export default function NewProgramPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    description: "",
    type: "CALL_FOR_APPLICATIONS" as ProgramType,
    startDate: "",
    endDate: "",
    validationDeadline: "",
    resultsDate: "",
    isIndividual: true,
    maxParticipantsPerTeam: 1,
    visibility: "PUBLIC",
  });

  const handleNext = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
    else router.back();
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const program = await createProgram({
        title: formData.title,
        type: formData.type,
        description: formData.description,
        subtitle: formData.subtitle || undefined,
        startDate: formData.startDate || undefined,
        endDate: formData.endDate || undefined,
        validationDeadline: formData.validationDeadline || undefined,
        resultsDate: formData.resultsDate || undefined,
        visibility: formData.visibility as "PUBLIC" | "PRIVATE" | "INVITATION_ONLY",
        isIndividual: formData.isIndividual,
        maxParticipantsPerTeam: formData.maxParticipantsPerTeam,
      });
      router.push(`/programs/${program.id}/configuration`);
    } catch (error) {
      console.error("Failed to create program:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <button 
            onClick={handleBack}
            className="flex items-center text-gray-500 hover:text-gray-900 font-medium transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Retour
          </button>
          <div className="flex items-center gap-8">
            {STEPS.map((step) => (
              <div key={step.id} className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${
                  currentStep === step.id 
                    ? "bg-blue-600 border-blue-600 text-white" 
                    : currentStep > step.id 
                      ? "bg-green-500 border-green-500 text-white"
                      : "bg-white border-gray-200 text-gray-400"
                }`}>
                  {currentStep > step.id ? <Check className="w-5 h-5" /> : step.id}
                </div>
                <span className={`text-sm font-medium hidden md:block ${
                  currentStep === step.id ? "text-blue-600" : "text-gray-500"
                }`}>
                  {step.title}
                </span>
              </div>
            ))}
          </div>
          <div className="w-20"></div> {/* Spacer for alignment */}
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-12">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Step 1: General Info */}
          {currentStep === 1 && (
            <div className="p-8 md:p-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="max-w-2xl">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Commençons par l'essentiel</h2>
                <p className="text-gray-500 mb-10">Choisissez le type de programme et donnez-lui un nom percutant.</p>
                
                <div className="space-y-8">
                  <div>
                    <label className="block text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">
                      Type de programme
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {PROGRAM_TYPES.map((type) => (
                        <button
                          key={type.id}
                          onClick={() => setFormData({ ...formData, type: type.id as ProgramType })}
                          className={`flex items-start p-4 rounded-2xl border-2 text-left transition-all ${
                            formData.type === type.id 
                              ? "border-blue-600 bg-blue-50/50" 
                              : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          <div className={`p-2.5 rounded-xl mr-4 ${
                            formData.type === type.id ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-500"
                          }`}>
                            <type.icon className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="font-bold text-gray-900">{type.title}</div>
                            <div className="text-xs text-gray-500 mt-0.5">{type.description}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-wider">
                        Titre du programme
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Concours Innovation Tech 2024"
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-lg font-medium"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-wider">
                        Description détaillée
                      </label>
                      <textarea
                        rows={5}
                        placeholder="Décrivez les objectifs, les bénéfices et ce que vous attendez des candidats..."
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Dates */}
          {currentStep === 2 && (
            <div className="p-8 md:p-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="max-w-2xl">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Calendrier du programme</h2>
                <p className="text-gray-500 mb-10">Définissez les dates clés pour les candidats et votre équipe.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-wider flex items-center gap-2">
                        <CalendarIcon className="w-4 h-4 text-blue-600" />
                        Ouverture des candidatures
                      </label>
                      <input
                        type="datetime-local"
                        className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                        value={formData.startDate}
                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-wider flex items-center gap-2">
                        <CalendarIcon className="w-4 h-4 text-red-500" />
                        Clôture des candidatures
                      </label>
                      <input
                        type="datetime-local"
                        className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                        value={formData.endDate}
                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-wider flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-purple-600" />
                        Fin des évaluations
                      </label>
                      <input
                        type="datetime-local"
                        className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                        value={formData.validationDeadline}
                        onChange={(e) => setFormData({ ...formData, validationDeadline: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-wider flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-yellow-500" />
                        Annonce des résultats
                      </label>
                      <input
                        type="datetime-local"
                        className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                        value={formData.resultsDate}
                        onChange={(e) => setFormData({ ...formData, resultsDate: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-12 p-6 bg-blue-50 rounded-3xl flex gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 flex-shrink-0">
                    <Info className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-blue-900 mb-1">Fuseau horaire</h4>
                    <p className="text-blue-700 text-sm">
                      Le fuseau horaire par défaut est celui de votre compte (Paris - GMT+1). Vous pourrez le modifier ultérieurement dans les paramètres avancés.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Configuration */}
          {currentStep === 3 && (
            <div className="p-8 md:p-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="max-w-2xl">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Modalités de participation</h2>
                <p className="text-gray-500 mb-10">Configurez qui peut postuler et sous quelles conditions.</p>
                
                <div className="space-y-10">
                  <div className="flex items-center justify-between p-6 bg-gray-50 rounded-3xl border border-gray-100">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-white rounded-2xl shadow-sm text-blue-600">
                        <Users className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900">Participation en équipe</div>
                        <div className="text-sm text-gray-500">Autoriser les candidatures groupées</div>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer"
                        checked={!formData.isIndividual}
                        onChange={(e) => setFormData({ ...formData, isIndividual: !e.target.checked })}
                      />
                      <div className="w-14 h-8 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  {!formData.isIndividual && (
                    <div className="animate-in slide-in-from-top-4 duration-300">
                      <label className="block text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">
                        Nombre maximum de participants par équipe
                      </label>
                      <input
                        type="number"
                        min={2}
                        className="w-32 px-5 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-center font-bold"
                        value={formData.maxParticipantsPerTeam}
                        onChange={(e) => setFormData({ ...formData, maxParticipantsPerTeam: parseInt(e.target.value) })}
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-red-500" />
                      Zones géographiques éligibles
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {["Monde entier", "Europe", "Afrique", "Amérique", "Asie"].map((zone) => (
                        <button
                          key={zone}
                          className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm font-medium hover:border-blue-500 hover:text-blue-600 transition-colors"
                        >
                          {zone}
                        </button>
                      ))}
                      <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-bold hover:bg-blue-100">
                        + Ajouter un pays
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Publication */}
          {currentStep === 4 && (
            <div className="p-8 md:p-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="text-center max-w-2xl mx-auto">
                <div className="w-24 h-24 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-200">
                  <Rocket className="w-12 h-12" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Prêt à décoller !</h2>
                <p className="text-gray-500 mb-12">
                  Votre programme est prêt à être créé. Vous pourrez ensuite accéder au Builder de Formulaires pour configurer les questions.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                    <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <ImageIcon className="w-5 h-5 text-blue-600" />
                      Image de couverture
                    </h4>
                    <div className="aspect-video bg-white border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-50 transition-colors">
                      <Plus className="w-8 h-8 mb-2" />
                      <span className="text-xs font-medium">Télécharger une image</span>
                    </div>
                  </div>
                  <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                    <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Tag className="w-5 h-5 text-purple-600" />
                      Résumé du programme
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Type :</span>
                        <span className="font-bold">{formData.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Statut initial :</span>
                        <span className="font-bold text-blue-600">BROUILLON</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Formulaire :</span>
                        <span className="font-bold text-orange-600">À configurer</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="px-8 md:px-12 py-8 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
            <button
              onClick={handleBack}
              className="px-6 py-3 text-gray-600 font-bold hover:text-gray-900 transition-colors"
            >
              Précédent
            </button>
            <button
              onClick={currentStep === 4 ? handleSubmit : handleNext}
              disabled={isSubmitting || (currentStep === 1 && !formData.title)}
              className={`flex items-center px-10 py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isSubmitting ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  {currentStep === 4 ? "Créer le programme" : "Continuer"}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
