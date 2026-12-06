"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight, BarChart3, Briefcase, Calendar, Check, ClipboardList, Layout,
  MessageSquare, Sparkles, Trophy, Users,
} from "lucide-react";
import G from "./G";
import AISidebar from "@/components/AI/AISidebar";
import HomeFormIllustration from "./HomeFormIllustration";

const features = [
  { name: "Événements", href: "/dashboard", icon: Calendar, desc: "Billetterie, programme, intervenants, hébergement et paiements au même endroit." },
  { name: "Programmes", href: "/programs", icon: Trophy, desc: "Appels à projets, candidatures, évaluation et clôture, étape par étape." },
  { name: "Recrutement", href: "/recruitment/campaigns", icon: Users, desc: "Campagnes de sélection, tests et suivi des profils qualifiés." },
  { name: "Marketplace", href: "/recruitment/marketplace", icon: Briefcase, desc: "Trouvez sponsors, staff et prestataires pour votre événement." },
  { name: "Formulaires", href: "/formbuilder", icon: Layout, desc: "Créez des formulaires clairs, à partager par lien, sur ordinateur comme sur mobile." },
  { name: "Sondages & analyses", href: "/surveys", icon: BarChart3, desc: "Collectez les retours après l’événement et suivez vos résultats." },
];

const steps = [
  { n: "1", title: "Créez", text: "Décrivez votre événement ou votre programme, fixez les dates, les billets et les informations pratiques." },
  { n: "2", title: "Rassemblez", text: "Recevez les inscriptions et candidatures, recrutez votre équipe, trouvez sponsors et prestataires." },
  { n: "3", title: "Pilotez", text: "Suivez les paiements, la participation et les retours depuis un tableau de bord unique." },
];

export default function HomePage() {
  const [showAI, setShowAI] = useState(false);

  return (
    <main className="home-page">
      {/* HERO */}
      <section className="section">
        <div className="page-container grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-4">Plateforme d’organisation d’événements</p>
            <h1>Organisez vos événements de A à Z, au même endroit.</h1>
            <p className="mt-5 max-w-xl text-lg text-text-secondary">
              Inscriptions, équipe, sponsors, prestataires et suivi : gérez chaque étape depuis une seule plateforme, simple à prendre en main.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/events/new" className="btn btn-primary btn-lg">
                Créer un événement <ArrowRight size={20} aria-hidden />
              </Link>
              <Link href="/how-it-works" className="btn btn-lg">Voir comment ça marche</Link>
            </div>
            <button type="button" onClick={() => setShowAI(true)} className="mt-6 inline-flex items-center gap-2 text-base font-semibold text-brand-600 hover:text-brand-800">
              <Sparkles size={20} aria-hidden /> Essayer l’assistant IA
            </button>
          </div>

          <HomeFormIllustration />
        </div>
      </section>

      {/* FONCTIONNALITÉS */}
      <section className="section bg-background-primary">
        <div className="page-container">
          <div className="mb-10 max-w-2xl">
            <h2>Tout ce qu’il faut pour réussir votre événement</h2>
            <p className="mt-3 text-lg text-text-secondary">Chaque outil fonctionne seul, et tous partagent les mêmes données.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <Link key={f.name} href={f.href} className="card card-glow group flex flex-col gap-3 p-6">
                <span className="inline-grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <f.icon size={24} aria-hidden />
                </span>
                <h3>{f.name}</h3>
                <p className="text-base text-text-secondary">{f.desc}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-2 text-base font-semibold text-brand-600">
                  Ouvrir <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ÉTAPES */}
      <section className="section">
        <div className="page-container">
          <h2 className="mb-10 max-w-2xl">Trois étapes, sans complication</h2>
          <ol className="grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className="flex gap-4">
                <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-brand-600 font-display text-lg font-bold text-white">{s.n}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p className="mt-1 text-base text-text-secondary">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FORMULAIRES + IA */}
      <section className="section bg-background-primary">
        <div className="page-container">
          <div className="mb-8 max-w-2xl">
            <p className="eyebrow mb-3">Formulaires</p>
            <h2>Décrivez le formulaire, l’IA le construit</h2>
            <ul className="mt-4 space-y-2 text-lg text-text-secondary">
              {["Une phrase suffit pour obtenir un formulaire complet", "Modifiable question par question dans l’éditeur", "Lisible sur téléphone, avec enregistrement automatique des réponses"].map((t) => (
                <li key={t} className="flex gap-3"><Check size={22} className="mt-0.5 flex-none text-brand-600" aria-hidden />{t}</li>
              ))}
            </ul>
          </div>
          <G />
        </div>
      </section>

      {/* APPEL À L'ACTION */}
      <section className="section">
        <div className="page-container">
          <div className="rounded-2xl bg-brand-800 px-6 py-12 text-center sm:px-12" style={{ background: "var(--brand-800)" }}>
            <h2 style={{ color: "#fff" }}>Prêt à organiser votre prochain événement ?</h2>
            <p className="mx-auto mt-3 max-w-xl text-lg" style={{ color: "rgba(255,255,255,0.8)" }}>Créez votre compte et lancez votre premier événement en quelques minutes.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/auth/signup" className="btn btn-lg" style={{ background: "#fff", color: "#2A1D66", borderColor: "#fff" }}>Créer un compte</Link>
              <Link href="/pricing" className="btn btn-lg" style={{ background: "transparent", color: "#fff", borderColor: "rgba(255,255,255,0.5)" }}>Voir les tarifs</Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border-tertiary py-10">
        <div className="page-container flex flex-col items-center justify-between gap-4 text-base text-text-secondary sm:flex-row">
          <span className="inline-flex items-center gap-2 font-semibold text-text-primary"><ClipboardList size={20} aria-hidden /> EventFlow Pro</span>
          <nav aria-label="Pied de page" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <Link href="/how-it-works" className="hover:text-text-primary">Comment ça marche</Link>
            <Link href="/pricing" className="hover:text-text-primary">Tarifs</Link>
            <Link href="/blog" className="hover:text-text-primary">Blog</Link>
            <Link href="/docs" className="hover:text-text-primary">Documentation</Link>
            <Link href="/about" className="hover:text-text-primary">À propos</Link>
          </nav>
        </div>
      </footer>

      {showAI && <AISidebar onClose={() => setShowAI(false)} />}
    </main>
  );
}
