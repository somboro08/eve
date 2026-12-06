"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Eye, Grip, MousePointer2, Plus, Sparkles } from "lucide-react";

type ExampleField = { label: string; type: string; required?: boolean; options?: string[] };
type FormExample = { kind: string; title: string; description: string; fields: ExampleField[] };

const formExamples: FormExample[] = [
  {
    kind: "Événement",
    title: "Inscription au sommet numérique",
    description: "Réservez votre place et choisissez vos ateliers.",
    fields: [
      { label: "Nom complet", type: "text", required: true },
      { label: "E-mail professionnel", type: "email", required: true },
      { label: "Ateliers à suivre", type: "checks", options: ["IA", "Design", "Entrepreneuriat"] },
    ],
  },
  {
    kind: "Programme",
    title: "Candidature au programme Impact",
    description: "Présentez votre projet et ses objectifs.",
    fields: [
      { label: "Nom du projet", type: "text", required: true },
      { label: "Stade de développement", type: "choice", options: ["Idée", "Prototype", "Lancé"] },
      { label: "Votre ambition", type: "long" },
    ],
  },
  {
    kind: "Recrutement",
    title: "Rejoindre l’équipe organisatrice",
    description: "Partagez votre expérience et vos disponibilités.",
    fields: [
      { label: "Rôle souhaité", type: "choice", options: ["Accueil", "Production", "Communication"] },
      { label: "Expérience", type: "long" },
      { label: "Disponible le jour de l’événement", type: "choice", options: ["Oui", "Non"] },
    ],
  },
  {
    kind: "Marketplace",
    title: "Demande de partenariat",
    description: "Trouvez le prestataire adapté à votre événement.",
    fields: [
      { label: "Service recherché", type: "choice", options: ["Photo / vidéo", "Traiteur", "Sonorisation"] },
      { label: "Date souhaitée", type: "date" },
      { label: "Détails de votre besoin", type: "long" },
    ],
  },
];

export default function HomeFormIllustration() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [preview, setPreview] = useState(false);
  const current = formExamples[activeIndex];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPreview(false);
      setActiveIndex((index) => (index + 1) % formExamples.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setPreview(true), 2600);
    return () => window.clearTimeout(timer);
  }, [activeIndex]);

  return (
    <div role="img" aria-label="Aperçu animé des formulaires EventFlow" className="relative mx-auto w-full max-w-2xl">
      <div className="relative overflow-hidden rounded-2xl border border-border-tertiary bg-background-primary">
        <div className="flex items-center justify-between border-b border-border-tertiary px-5 py-3">
          <div className="flex gap-1.5" aria-hidden="true">
            {[0, 1, 2].map((dot) => <span key={dot} className="h-2 w-2 rounded-full bg-border-secondary" />)}
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">
            {preview ? <Eye size={15} aria-hidden /> : <Grip size={15} aria-hidden />}
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={`${current.kind}-${preview}`} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.2 }}>
                {preview ? "Aperçu" : `Formulaire ${current.kind}`}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        <div className="grid h-[350px] grid-cols-[96px_1fr] gap-3 overflow-hidden bg-background-secondary/50 p-3 sm:grid-cols-[145px_1fr] sm:gap-6 sm:p-6">
          <aside className="space-y-2">
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-text-tertiary">Composants</p>
            {["Texte", "Choix", "Cases", "Date"].map((label, index) => (
              <motion.div key={label} animate={{ borderColor: index === activeIndex % 4 ? "#6c63ff" : "#e5e7eb" }} className="flex items-center gap-1.5 rounded-lg border bg-background-primary px-2 py-2 text-[11px] text-text-secondary sm:gap-2 sm:px-3 sm:text-sm">
                <Plus size={13} className="flex-none text-brand-600" aria-hidden />{label}
              </motion.div>
            ))}
            <div className="mt-4 hidden rounded-lg bg-brand-50 p-3 text-xs font-semibold text-brand-700 sm:block"><Sparkles size={15} className="mb-2" aria-hidden />Généré en quelques secondes</div>
          </aside>

          <div className="relative h-full min-h-0 overflow-y-auto rounded-xl border border-border-tertiary bg-background-primary p-3 sm:p-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={current.kind} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28 }}>
                <div className="mb-4 border-b border-border-tertiary pb-3">
                  <p className="font-display text-base font-bold leading-tight text-text-primary sm:text-xl">{current.title}</p>
                  <p className="mt-1 text-xs text-text-secondary sm:text-sm">{current.description}</p>
                </div>
                <div className="space-y-2 sm:space-y-3">
                  {current.fields.map((field, index) => (
                    <motion.div key={`${current.kind}-${field.label}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.12 }} className={`rounded-lg border p-2.5 transition-colors sm:p-3 ${index === 0 && !preview ? "border-brand-600" : "border-border-tertiary"}`}>
                      <div className="flex items-center justify-between text-xs font-medium text-text-primary sm:text-sm">
                        {field.label}{field.required && <span className="text-danger">*</span>}
                      </div>
                      {field.options ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {field.options.map((option) => <span key={option} className="rounded-md border border-border-tertiary bg-background-secondary px-2 py-1 text-[10px] text-text-secondary sm:text-xs">{option}</span>)}
                        </div>
                      ) : (
                        <div className="mt-2 border-b border-border-secondary pb-1 text-[10px] text-text-tertiary sm:text-xs">{field.type === "long" ? "Votre réponse…" : field.type === "date" ? "JJ / MM / AAAA" : "Votre réponse"}</div>
                      )}
                    </motion.div>
                  ))}
                </div>
                <div className="mt-3 flex justify-end sm:mt-4">
                  <motion.span animate={{ scale: preview ? 1.03 : 1 }} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white sm:px-4 sm:py-2 sm:text-sm">
                    {preview ? "Envoyer" : "Enregistrer"}{preview && <Check size={14} aria-hidden />}
                  </motion.span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
      {!preview && <MousePointer2 aria-hidden="true" className="absolute bottom-10 right-5 animate-bounce fill-brand-600 text-brand-700 sm:bottom-14 sm:right-12" size={24} />}
      <span className="sr-only">Une démonstration animée de formulaires événementiels, de programmes, de recrutement et de marketplace.</span>
    </div>
  );
}
