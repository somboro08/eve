"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Zap, Calendar, Layout, Users, Rocket, 
  ChevronRight, ArrowRight, CheckCircle2, 
  GanttChartSquare, Settings2, Palette, Globe,
  ShieldCheck, MousePointer2, Plus, Eye, Clock,
  ArrowLeft, Terminal, Cpu, Sparkles
} from "lucide-react";
import { motion } from "framer-motion";

// â”€â”€â”€ Components â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const FeatureSection = ({ 
  title, subtitle, description, icon: Icon, color, children, reversed = false 
}: { 
  title: string; subtitle: string; description: string; icon: any; color: string; children: React.ReactNode; reversed?: boolean;
}) => (
  <section style={{ 
    display: 'grid', 
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', 
    gap: '4rem', 
    padding: '6rem 1.5rem',
    alignItems: 'center',
    maxWidth: '1200px',
    margin: '0 auto'
  }}>
    <div style={{ order: reversed ? 2 : 1 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
        <div style={{ padding: '10px', background: `var(--c-${color}-50)`, borderRadius: '12px', color: `var(--c-${color}-600)` }}>
          <Icon size={24} strokeWidth={2.5} />
        </div>
        <span style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: `var(--c-${color}-600)` }}>{subtitle}</span>
      </div>
      <h2 style={{ fontSize: '32px', fontWeight: 900, marginBottom: '1.5rem', letterSpacing: '-0.03em', lineHeight: '1.1' }}>{title}</h2>
      <p style={{ fontSize: '17px', color: 'var(--color-text-secondary)', lineHeight: '1.7', marginBottom: '2rem' }}>{description}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {["IntÃ©gration native", "Synchronisation temps rÃ©el", "OptimisÃ© mobile"].map((text, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
            <CheckCircle2 size={16} color={`var(--c-${color}-600)`} /> {text}
          </div>
        ))}
      </div>
    </div>
    <div style={{ order: reversed ? 1 : 2 }}>
      <div style={{ 
        padding: '1rem',
        background: 'var(--color-background-primary)',
        border: '0.5px solid var(--color-border-tertiary)',
        borderRadius: 'var(--border-radius-xl)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.04)',
        aspectRatio: '4/3',
        overflow: 'hidden',
        position: 'relative'
      }}>
        {children}
      </div>
    </div>
  </section>
);

// â”€â”€â”€ Main Page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export default function HowItWorksPage() {
  const [activeTab, setActiveNav] = useState("events");

  return (
    <main style={{ background: 'var(--color-background-tertiary)', minHeight: '100vh' }}>
      
      {/* â”€â”€ Header / Hero â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section style={{ 
        padding: '8rem 1.5rem 4rem 1.5rem', 
        textAlign: 'center',
        background: 'var(--color-background-primary)',
        borderBottom: '0.5px solid var(--color-border-tertiary)',
        backgroundImage: 'radial-gradient(var(--color-border-tertiary) 0.5px, transparent 0.5px)',
        backgroundSize: '24px 24px'
      }}>
        <Link href="/" style={{ 
          display: 'inline-flex', alignItems: 'center', gap: '8px', 
          padding: '8px 16px', borderRadius: 'full', 
          background: 'var(--color-background-secondary)', 
          fontSize: '12px', fontWeight: 700, color: 'var(--color-text-secondary)',
          textDecoration: 'none', marginBottom: '3rem'
        }}>
          <ArrowLeft size={14} /> Retour Ã  l'accueil
        </Link>
        <h1 style={{ fontSize: '56px', fontWeight: 900, letterSpacing: '-0.05em', marginBottom: '1.5rem' }}>Comment Ã§a fonctionne ?</h1>
        <p style={{ fontSize: '20px', color: 'var(--color-text-secondary)', maxWidth: '640px', margin: '0 auto', lineHeight: '1.6' }}>
          DÃ©couvrez la puissance de notre infrastructure modulaire conÃ§ue pour les professionnels de l'Ã©vÃ©nementiel.
        </p>
      </section>

      {/* â”€â”€ Step 1: Planning â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <FeatureSection 
        title="Planification Logistique de PrÃ©cision"
        subtitle="Ã‰tape 01 // Configuration"
        description="CrÃ©ez votre Ã©vÃ©nement en quelques secondes. DÃ©finissez les modalitÃ©s (prÃ©sentiel, virtuel ou hybride), gÃ©rez les lieux et personnalisez chaque dÃ©tail de votre fiche technique."
        icon={Calendar}
        color="purple"
      >
        <div style={{ height: '100%', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ padding: '12px', background: 'var(--color-background-secondary)', borderRadius: '8px', border: '0.5px solid var(--color-border-tertiary)' }}>
            <div style={{ width: '40%', height: '8px', background: 'var(--c-purple-600)', borderRadius: '4px', marginBottom: '12px' }} />
            <div style={{ width: '100%', height: '40px', background: 'var(--color-background-primary)', borderRadius: '6px', border: '0.5px solid var(--color-border-tertiary)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ padding: '12px', background: 'var(--color-background-secondary)', borderRadius: '8px', border: '0.5px solid var(--color-border-tertiary)' }}>
              <div style={{ width: '60%', height: '6px', background: 'var(--color-text-tertiary)', borderRadius: '4px', marginBottom: '8px' }} />
              <div style={{ width: '100%', height: '30px', background: 'var(--color-background-primary)', borderRadius: '6px', border: '0.5px solid var(--color-border-tertiary)' }} />
            </div>
            <div style={{ padding: '12px', background: 'var(--color-background-secondary)', borderRadius: '8px', border: '0.5px solid var(--color-border-tertiary)' }}>
              <div style={{ width: '60%', height: '6px', background: 'var(--color-text-tertiary)', borderRadius: '4px', marginBottom: '8px' }} />
              <div style={{ width: '100%', height: '30px', background: 'var(--color-background-primary)', borderRadius: '6px', border: '0.5px solid var(--color-border-tertiary)' }} />
            </div>
          </div>
          <div style={{ flex: 1, background: 'var(--c-purple-50)', borderRadius: '8px', border: '1px dashed var(--c-purple-200)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
             <Plus size={24} className="text-c-purple-600 animate-pulse" />
          </div>
        </div>
      </FeatureSection>

      {/* â”€â”€ Step 2: Timeline â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <FeatureSection 
        title="Timeline Interactive & Modulaire"
        subtitle="Ã‰tape 02 // DÃ©roulement"
        description="Structurez votre programme avec un Ã©diteur rÃ©cursif. Ajoutez des sessions, des pauses et des jalons. Vos participants voient la progression en temps rÃ©el."
        icon={GanttChartSquare}
        color="teal"
        reversed
      >
        <div style={{ height: '100%', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[
            { label: 'Ouverture', status: 'done', color: 'var(--color-text-tertiary)' },
            { label: 'Keynote Tech', status: 'active', color: 'var(--c-teal-600)' },
            { label: 'Workshop IA', status: 'pending', color: 'var(--color-border-secondary)' }
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: item.status === 'active' ? 'var(--c-teal-600)' : 'transparent', border: `2px solid ${item.color}` }} />
                <div style={{ width: '2px', height: '30px', background: 'var(--color-border-tertiary)' }} />
              </div>
              <div style={{ flex: 1, padding: '12px', background: item.status === 'active' ? 'var(--c-teal-50)' : 'var(--color-background-secondary)', borderRadius: '10px', border: `0.5px solid ${item.status === 'active' ? 'var(--c-teal-200)' : 'var(--color-border-tertiary)'}` }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: item.color }}>{item.label}</span>
              </div>
            </div>
          ))}
        </div>
      </FeatureSection>

      {/* â”€â”€ Step 3: Form Builder â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <FeatureSection 
        title="Constructeur de Formulaire AvancÃ©"
        subtitle="Ã‰tape 03 // Acquisition"
        description="CrÃ©ez des formulaires sur mesure avec logique conditionnelle. Choisissez parmi 5 thÃ¨mes (Cyberpunk, NÃ©obrutalisme...) et collectez les donnÃ©es de vos participants."
        icon={Layout}
        color="pink"
      >
        <div style={{ height: '100%', display: 'flex' }}>
          <div style={{ width: '120px', borderRight: '0.5px solid var(--color-border-tertiary)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {['Email', 'Texte', 'Choix'].map((t, i) => (
              <div key={i} style={{ padding: '8px', background: 'var(--color-background-secondary)', borderRadius: '6px', fontSize: '10px', fontWeight: 700, color: 'var(--color-text-tertiary)', textAlign: 'center' }}>{t}</div>
            ))}
          </div>
          <div style={{ flex: 1, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ height: '40px', background: 'var(--color-background-secondary)', borderRadius: '8px', border: '2px solid var(--c-pink-600)', position: 'relative' }}>
               <div style={{ position: 'absolute', top: '-10px', left: '10px', background: 'var(--c-pink-600)', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '8px', fontWeight: 900 }}>TEXT_FIELD</div>
            </div>
            <div style={{ height: '40px', background: 'var(--color-background-secondary)', borderRadius: '8px', border: '0.5px solid var(--color-border-tertiary)' }} />
            <div style={{ alignSelf: 'center', width: '40px', height: '40px', borderRadius: '50%', background: 'var(--c-pink-50)', color: 'var(--c-pink-600)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Settings2 size={20} className="animate-spin" style={{ animationDuration: '3s' }} />
            </div>
          </div>
        </div>
      </FeatureSection>

      {/* â”€â”€ Step 4: Marketplace â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <FeatureSection 
        title="Ã‰cosystÃ¨me & Marketplace"
        subtitle="Ã‰tape 04 // Staffing"
        description="Recrutez du staff, trouvez des prestataires et gÃ©rez vos sponsors directement depuis la plateforme. Un Ã©cosystÃ¨me complet pour alimenter vos projets."
        icon={Users}
        color="amber"
        reversed
      >
        <div style={{ height: '100%', padding: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{ background: 'var(--color-background-secondary)', borderRadius: '12px', border: '0.5px solid var(--color-border-tertiary)', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)' }} />
              <div style={{ width: '80%', height: '6px', background: 'var(--color-text-primary)', borderRadius: '4px' }} />
              <div style={{ width: '50%', height: '4px', background: 'var(--color-text-tertiary)', borderRadius: '4px' }} />
            </div>
          ))}
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', padding: '12px 24px', background: 'white', borderRadius: 'full', border: '1px solid var(--c-amber-600)', color: 'var(--c-amber-600)', fontSize: '12px', fontWeight: 900, boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}>
            MATCH_FOUND â†—
          </div>
        </div>
      </FeatureSection>

      {/* â”€â”€ Final Call to Action â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section style={{ 
        padding: '10rem 1.5rem', 
        textAlign: 'center',
        background: 'var(--color-background-primary)',
        borderTop: '0.5px solid var(--color-border-tertiary)'
      }}>
        <div style={{ 
          maxWidth: '800px', margin: '0 auto', 
          padding: '4rem', background: 'var(--color-background-secondary)', 
          borderRadius: 'var(--border-radius-xl)', border: '0.5px solid var(--color-border-tertiary)',
          position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: 0, right: 0, padding: '2rem', opacity: 0.1 }}>
            <Rocket size={120} strokeWidth={1} />
          </div>
          <h2 style={{ fontSize: '36px', fontWeight: 900, marginBottom: '1.5rem', letterSpacing: '-0.04em' }}>PrÃªt Ã  transformer vos Ã©vÃ©nements ?</h2>
          <p style={{ fontSize: '18px', color: 'var(--color-text-secondary)', marginBottom: '3rem' }}>
            Rejoignez des centaines d'organisateurs qui font confiance Ã  EventFlow Pro pour leur infrastructure digitale.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Link href="/events/new" style={{
              background: 'var(--c-purple-600)', borderRadius: 'var(--border-radius-md)',
              padding: '16px 40px', fontSize: '15px', fontWeight: 800, color: '#ffffff',
              textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '10px',
              boxShadow: '0 10px 20px var(--c-purple-600)30'
            }}>
              DÃ©marrer maintenant <Rocket size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* â”€â”€ Footer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <footer style={{ 
        padding: '4rem 1.5rem', borderTop: '0.5px solid var(--color-border-tertiary)', 
        textAlign: 'center', background: 'var(--color-background-tertiary)' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '1rem' }}>
          <Zap size={18} color="var(--c-purple-600)" />
          <span style={{ fontWeight: 900, fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>EventFlow Pro</span>
        </div>
        <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>Â© 2026 EventFlow Infrastructure. All rights reserved.</p>
      </footer>

      <style jsx global>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.1); } 100% { transform: scale(1); } }
      `}</style>
    </main>
  );
}

