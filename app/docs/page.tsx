"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  Book, 
  Rocket, 
  Terminal, 
  Shield, 
  Zap, 
  HelpCircle, 
  Search,
  ChevronRight,
  Settings,
  Layers,
  Users,
  CreditCard,
  ArrowRight
} from "lucide-react";

const DOCS_CATEGORIES = [
  {
    title: "Prise en main",
    description: "Tout ce qu'il faut savoir pour bien démarrer avec EventFlow Pro.",
    icon: Rocket,
    links: ["Installation", "Configuration du profil", "Premiers pas"],
    color: "purple"
  },
  {
    title: "Services & Management",
    description: "Guides détaillés sur la gestion d'événements et de programmes.",
    icon: Layers,
    links: ["Créer un événement", "Gérer les candidatures", "Système de vote"],
    color: "teal"
  },
  {
    title: "Outils Avancés",
    description: "Maîtrisez le Form Builder et les outils d'automatisation.",
    icon: Zap,
    links: ["Logique conditionnelle", "Grille multi-colonnes", "Exports de données"],
    color: "pink"
  },
  {
    title: "Écosystème & Talent",
    description: "Comment utiliser la marketplace et recruter des prestataires.",
    icon: Users,
    links: ["Sponsors & Partenaires", "Recrutement de staff", "Avis & Notations"],
    color: "coral"
  },
  {
    title: "API & Développeurs",
    description: "Documentation technique pour l'intégration de nos outils.",
    icon: Terminal,
    links: ["Webhooks", "Authentification API", "SDK Javascript"],
    color: "amber"
  },
  {
    title: "Sécurité & Facturation",
    description: "Gestion des accès, rôles et facturation de vos services.",
    icon: CreditCard,
    links: ["Rôles & Permissions", "Moyens de paiement", "RGPD & Données"],
    color: "blue"
  }
];

export default function DocsPage() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background-tertiary)', color: 'var(--color-text-primary)' }}>
      {/* Search Header */}
      <section style={{ paddingTop: '4rem', paddingBottom: '3rem', paddingLeft: '1.5rem', paddingRight: '1.5rem', borderBottom: '0.5px solid var(--color-border-tertiary)', background: 'var(--color-background-primary)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
          <h1 style={{ fontSize: '38px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '1rem' }}>
            Documentation technique
          </h1>
          <p style={{ fontSize: '18px', color: 'var(--color-text-secondary)', marginBottom: '3rem', maxWidth: '800px', margin: '0 auto 3rem auto', lineHeight: '1.6' }}>
            Trouvez tout ce dont vous avez besoin pour configurer, intégrer et optimiser vos services.
          </p>
          
          <div style={{ position: 'relative', maxWidth: '800px', margin: '0 auto' }}>
            <Search size={20} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input 
              type="text"
              placeholder="Rechercher un guide ou une fonction..."
              style={{ 
                width: '100%', 
                padding: '12px 1rem 12px 3.5rem', 
                background: 'var(--color-background-secondary)', 
                border: '0.5px solid var(--color-border-tertiary)', 
                borderRadius: 'var(--border-radius-md)', 
                outline: 'none', 
                fontSize: '14px', 
                color: 'var(--color-text-primary)' 
              }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '1.5rem' }}>
          {DOCS_CATEGORIES.map((cat, idx) => (
            <div 
              key={idx} 
              style={{ 
                background: 'var(--color-background-primary)', 
                border: '0.5px solid var(--color-border-tertiary)', 
                borderRadius: 'var(--border-radius-lg)', 
                padding: '2rem', 
                display: 'flex', 
                flexDirection: 'column', 
                transition: 'border-color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-border-secondary)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--color-border-tertiary)'}
            >
              <div style={{ padding: '0.75rem', background: `var(--c-${cat.color}-50)`, borderRadius: 'var(--border-radius-md)', width: 'fit-content', marginBottom: '1.5rem' }}>
                <cat.icon size={24} strokeWidth={1.5} color={`var(--c-${cat.color}-600)`} />
              </div>
              
              <h3 style={{ fontSize: '18px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '1rem' }}>
                {cat.title}
              </h3>
              
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '2rem', flex: 1 }}>
                {cat.description}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '1.5rem', borderTop: '0.5px solid var(--color-border-tertiary)' }}>
                {cat.links.map((link, lIdx) => (
                  <Link 
                    key={lIdx} 
                    href="#" 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between', 
                      fontSize: '13px', 
                      fontWeight: 500, 
                      color: 'var(--color-text-secondary)', 
                      textDecoration: 'none', 
                      transition: 'color 0.2s' 
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-text-info)'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-secondary)'}
                  >
                    <span>{link}</span>
                    <ChevronRight size={14} color="var(--color-text-tertiary)" style={{ opacity: 0 }} />
                  </Link>
                ))}
              </div>

              <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '0.5px solid var(--color-border-tertiary)' }}>
                <Link href="#" style={{ textDecoration: 'none' }}>
                  <button style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-info)', background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    Voir tout <ArrowRight size={16} />
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Help Footer */}
        <section style={{ marginTop: '4rem', paddingTop: '3rem', borderTop: '0.5px solid var(--color-border-tertiary)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '2rem' }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-md)', width: 'fit-content', height: 'fit-content' }}>
              <HelpCircle size={20} color="var(--color-text-info)" strokeWidth={1.5} />
            </div>
            <div style={{ textAlign: 'left' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '4px' }}>Besoin d'aide ?</h4>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '1rem' }}>Notre équipe support est disponible 7j/7 pour vous accompagner.</p>
              <button style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-info)', textTransform: 'uppercase', background: 'transparent', border: 'none', cursor: 'pointer' }}>Contacter le support ↗</button>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-md)', width: 'fit-content', height: 'fit-content' }}>
              <Book size={20} color="var(--color-text-info)" strokeWidth={1.5} />
            </div>
            <div style={{ textAlign: 'left' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '4px' }}>Guides Vidéos</h4>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '1rem' }}>Apprenez en regardant nos tutoriels sur notre chaîne YouTube.</p>
              <button style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-info)', textTransform: 'uppercase', background: 'transparent', border: 'none', cursor: 'pointer' }}>Voir les vidéos ↗</button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-md)', width: 'fit-content', height: 'fit-content' }}>
              <Settings size={20} color="var(--color-text-info)" strokeWidth={1.5} />
            </div>
            <div style={{ textAlign: 'left' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '4px' }}>Status Système</h4>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '1rem' }}>Vérifiez l'état de nos services et de l'infrastructure en temps réel.</p>
              <button style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-success)', textTransform: 'uppercase', background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '8px', height: '8px', background: 'currentColor', borderRadius: '50%' }}></span>
                Opérationnel
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
