"use client";

import { useEffect, useState } from "react";
import { Check, Eye, Grip, MousePointer2, Plus } from "lucide-react";

const fields = ["Nom complet", "E-mail professionnel", "Votre atelier"];

export default function HomeFormIllustration() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setPhase((current) => (current + 1) % 5), 1700);
    return () => window.clearInterval(timer);
  }, []);

  const preview = phase === 4;
  const visibleFields = phase === 0 ? 0 : Math.min(phase, fields.length);

  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-2xl">
      <div className="absolute -inset-5 rounded-[2rem] bg-brand-50/70 blur-2xl" />
      <div className="relative overflow-hidden rounded-2xl border border-border-tertiary bg-background-primary shadow-lg">
        <div className="flex items-center justify-between border-b border-border-tertiary px-5 py-3">
          <div className="flex gap-1.5">
            {[0, 1, 2].map((dot) => <span key={dot} className="h-2 w-2 rounded-full bg-border-secondary" />)}
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">
            {preview ? <Eye size={15} /> : <Grip size={15} />}
            {preview ? "Aperçu du formulaire" : "Éditeur de formulaire"}
          </div>
        </div>

        <div className="grid h-[330px] grid-cols-[105px_1fr] gap-4 overflow-hidden bg-background-secondary/50 p-4 sm:grid-cols-[145px_1fr] sm:gap-6 sm:p-6">
          <aside className="space-y-2">
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-text-tertiary">Champs</p>
            {["Texte", "E-mail", "Choix"].map((label) => (
              <div key={label} className="flex items-center gap-2 rounded-lg border border-border-tertiary bg-background-primary px-2 py-2 text-xs text-text-secondary sm:px-3 sm:text-sm">
                <Plus size={14} className="text-brand-600" />{label}
              </div>
            ))}
          </aside>

          <div className={`relative h-full min-h-0 overflow-y-auto rounded-xl border bg-background-primary p-4 transition-colors duration-500 sm:p-6 ${preview ? "border-brand-600" : "border-border-tertiary"}`}>
            <div className="mb-4 border-b border-border-tertiary pb-3">
              <p className="font-display text-lg font-bold text-text-primary sm:text-xl">Inscription à l’événement</p>
              <p className="mt-1 text-xs text-text-secondary sm:text-sm">Réservez votre place en quelques secondes.</p>
            </div>

            <div className="space-y-3">
              {fields.slice(0, visibleFields).map((field, index) => (
                <div key={field} className={`rounded-lg border p-3 transition-all duration-500 sm:p-4 ${index === visibleFields - 1 && !preview ? "border-brand-600 shadow-sm" : "border-border-tertiary"}`}>
                  <div className="flex items-center justify-between text-sm font-medium text-text-primary sm:text-base">
                    {field}{index < 2 && <span className="text-danger">*</span>}
                  </div>
                  <div className="mt-2 border-b border-border-secondary pb-1 text-xs text-text-tertiary sm:text-sm">
                    {index === 2 ? "Choisissez une option" : "Votre réponse"}
                  </div>
                </div>
              ))}
              {visibleFields < fields.length && !preview && (
                <div className="flex h-10 items-center justify-center rounded-lg border border-dashed border-border-secondary text-xs text-text-tertiary sm:text-sm">
                  <Plus size={14} className="mr-1" /> Déposez un champ ici
                </div>
              )}
            </div>

            <div className="mt-4 flex justify-end">
              <span className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white">
                {preview ? "Envoyer" : "Enregistrer"}{preview && <Check size={15} />}
              </span>
            </div>
          </div>
        </div>
      </div>
      {!preview && <MousePointer2 className="absolute bottom-12 right-8 animate-bounce fill-brand-600 text-brand-700 drop-shadow sm:bottom-16 sm:right-14" size={25} />}
      <span className="sr-only">Animation de création d’un formulaire d’inscription.</span>
    </div>
  );
}
