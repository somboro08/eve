"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Calendar, Trophy, Rocket, Briefcase, Users, 
  ShieldCheck, Layout, MessageSquare, BarChart3,
  MousePointer2, Plus, Eye, Check
} from "lucide-react";
import G from "./G";
import AISidebar from "@/components/AI/AISidebar";

export default function HomePage() {
  const [step, setStep] = useState(0); // 0: empty, 1: building, 2: preview
  const [addedFields, setAddedFields] = useState<string[]>([]);
  const [showAI, setShowAI] = useState(false);

  // Simulation d'animation au chargement
  useEffect(() => {
    const timer1 = setTimeout(() => {
      setAddedFields(["Nom complet"]);
    }, 1000);
    const timer2 = setTimeout(() => {
      setAddedFields(["Nom complet", "Email professionnel"]);
    }, 2000);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  const categories = [
    {
      title: "Gestion & programmes",
      color: "purple",
      tools: [
        { name: "Événements", href: "/events", icon: Calendar, desc: "Planification logistique complète pour vos projets." },
        { name: "Programmes", href: "/programs", icon: Trophy, desc: "Gestion d'appels à projets et concours d'innovation." },
        { name: "Campagnes", href: "/recruitment/campaigns", icon: Rocket, desc: "Tests de sélection et recrutements massifs." },
      ]
    },
    {
      title: "Écosystème & talents",
      color: "teal",
      tools: [
        { name: "Marketplace", href: "/recruitment/marketplace", icon: Briefcase, desc: "Trouvez des sponsors, du staff et des prestataires." },
        { name: "Recrutement", href: "/recruitment/talent", icon: Users, desc: "Suivi centralisé des talents et des profils qualifiés." },
        { name: "Staffing", href: "/recruitment/marketplace", icon: ShieldCheck, desc: "Gestion des équipes et rôles sur le terrain." },
      ]
    },
    {
      title: "Outils avancés",
      color: "pink",
      tools: [
        { name: "Form builder", href: "/formbuilder", icon: Layout, desc: "Constructeur drag & drop intelligent et multi-colonnes." },
        { name: "Sondages", href: "/surveys", icon: MessageSquare, desc: "Collecte et analyse de feedbacks post-événement." },
        { name: "Analytics", href: "/programs", icon: BarChart3, desc: "Tableaux de bord et rapports de pilotage avancés." },
      ]
    }
  ];

  return (
    <main className="home-page">
      
      {/* HERO SECTION - 2 COLUMNS */}
      <section className="home-hero" style={{ padding: '6rem 1.5rem 10rem 1.5rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(400px, 100%), 1fr))', gap: '4rem', alignItems: 'center' }}>
          {/* Left: Content */}
          <div>
            <h1 style={{ marginBottom: '1.25rem', fontSize: '45px', letterSpacing: '-0.03em' }}>Pilotez tout votre écosystème.</h1>
            <p style={{ color: 'var(--color-text-secondary)', maxWidth: '540px', marginBottom: '3rem', fontSize: '21px', fontWeight: 600, lineHeight: 1.6 }}>
              Console de gestion modulaire pour organisations exigeantes. 
              Centralisez vos opérations sur une interface native.
            </p>
            
            <div style={{ display: 'flex', gap: '12px' }}>
              <Link href="/events/new" style={{
                background: 'var(--c-purple-600)',
                borderRadius: 'var(--border-radius-md)',
                padding: '12px 28px',
                fontSize: '17px',
                fontWeight: 600,
                color: '#ffffff',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center'
              }}>
                Démarrer un projet ↗
              </Link>
              <button
                onClick={() => setShowAI(true)}
                style={{
                  padding: '6px 12px',
                  background: 'var(--c-purple-600)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 'var(--border-radius-md)',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'background 0.2s',
                  whiteSpace: 'nowrap'
                }}
                aria-label="Essayer EVE AI"
              >
                <MessageSquare className="mr-1 w-4 h-4" /> IA
              </button>
              <Link href="/how-it-works" style={{
                background: 'transparent',
                border: '0.5px solid var(--color-border-tertiary)',
                borderRadius: 'var(--border-radius-md)',
                padding: '12px 28px',
                fontSize: '17px',
                fontWeight: 600,
                color: 'var(--color-text-secondary)',
                textDecoration: 'none'
              }}>
                Voir la démo
              </Link>
            </div>
          </div>

          {/* Right: Mockup Animation */}
          <div style={{ 
         
            padding: '1.5rem', 
            borderRadius: 'var(--border-radius-xl)',
            border: '0.5px solid var(--color-border-tertiary)',
            minHeight: '400px',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            position: 'relative',
            overflow: 'hidden',

                    background: 'var(--color-background-primary)',
        backgroundImage: 
          'linear-gradient(var(--color-border-tertiary) 0.5px, transparent 0.5px), linear-gradient(90deg, var(--color-border-tertiary) 0.5px, transparent 0.5px)',
        backgroundSize: '40px 40px'
          }}>
            {/* Header Mockup */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-border-tertiary)' }} />
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-border-tertiary)' }} />
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-border-tertiary)' }} />
              </div>
              <button 
                onClick={() => setStep(step === 2 ? 1 : 2)}
                style={{
                  padding: '6px 12px',
                  background: step === 2 ? 'var(--c-teal-50)' : 'var(--color-background-primary)',
                  border: '0.5px solid var(--color-border-tertiary)',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: step === 2 ? 'var(--c-teal-600)' : 'var(--color-text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {step === 2 ? <><Layout size={12}/> Editeur</> : <><Eye size={12}/> Aperçu ↗</>}
              </button>
            </div>

            <div style={{ display: 'flex', gap: '1rem', flex: 1 }}>
              {step !== 2 ? (
                <>
                  {/* Drag palette */}
                  <div style={{ width: '120px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {["Texte", "Email", "Date", "Choix"].map((label, i) => (
                      <div key={i} style={{
                        padding: '8px',
                        background: 'var(--color-background-primary)',
                        border: '0.5px solid var(--color-border-tertiary)',
                        borderRadius: '6px',
                        fontSize: '13px',
                        color: 'var(--color-text-tertiary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}>
                        <Plus size={10} /> {label}
                      </div>
                    ))}
                  </div>
                  {/* Canvas */}
                  <div style={{ 
                    flex: 1, 
                    background: 'var(--color-background-primary)', 
                    border: '0.5px solid var(--color-border-tertiary)', 
                    borderRadius: 'var(--border-radius-lg)',
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-tertiary)', borderBottom: '0.5px solid var(--color-border-tertiary)', paddingBottom: '8px', marginBottom: '4px' }}>
                      Nouveau formulaire
                    </div>
                    {addedFields.map((field, i) => (
                      <div key={i} style={{
                        padding: '12px',
                        background: 'var(--color-background-secondary)',
                        borderRadius: '8px',
                        border: '0.5px solid var(--c-purple-600)',
                        fontSize: '15px',
                        color: 'var(--color-text-primary)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        animation: 'fadeIn 0.3s ease'
                      }}>
                        {field}
                        <Check size={12} color="var(--c-purple-600)" />
                      </div>
                    ))}
                    <div style={{ 
                      height: '40px', 
                      border: '1px dashed var(--color-border-primary)', 
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '13px',
                      color: 'var(--color-text-tertiary)'
                    }}>
                      Déposer ici
                    </div>
                  </div>
                </>
              ) : (
                /* Preview Mode */
                <div style={{ 
                  flex: 1, 
                  background: 'var(--color-background-primary)', 
                  border: '2px solid var(--color-border-info)', 
                  borderRadius: 'var(--border-radius-lg)',
                  padding: '2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.5rem',
                  animation: 'slideIn 0.4s ease'
                }}>
                  <h3 style={{ fontSize: '19px', margin: 0 }}>Inscription à l'événement</h3>
                  {addedFields.map((field, i) => (
                    <div key={i}>
                      <label style={{ fontSize: '14px', color: 'var(--color-text-secondary)', display: 'block', marginBottom: '6px' }}>{field}</label>
                      <div style={{ height: '36px', background: 'var(--color-background-secondary)', borderRadius: '6px', border: '0.5px solid var(--color-border-tertiary)' }} />
                    </div>
                  ))}
                  <button style={{ 
                    marginTop: '1rem',
                    padding: '10px',
                    background: 'var(--c-purple-600)',
                    color: '#ffffff',
                    borderRadius: '6px',
                    fontSize: '15px',
                    fontWeight: 600
                  }}>Envoyer le formulaire ↗</button>
                </div>
              )}
            </div>
            
            {/* Cursor Animation */}
            {step === 0 && (
              <div style={{
                position: 'absolute',
                top: '60%',
                left: '20%',
                color: 'var(--color-text-primary)',
                animation: 'moveCursor 3s infinite',
                pointerEvents: 'none'
              }}>
                <MousePointer2 size={24} fill="currentColor" />
              </div>
            )}
          </div>
        </div>
      </section>
    
    {/* AI Sidebar */}
    {showAI && <AISidebar onClose={() => setShowAI(false)} />}

    <G />

      {/* METRIC CARDS */}
      <section style={{ 
        padding: '3rem 1.5rem',
        background: 'var(--color-background-secondary)',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '12px' }}>
          <div style={{ background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', padding: '1.25rem', borderRadius: 'var(--border-radius-md)' }}>
            <div style={{ fontSize: '15px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Événements traités</div>
            <div style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text-primary)' }}>1,200+</div>
          </div>
          <div style={{ background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', padding: '1.25rem', borderRadius: 'var(--border-radius-md)' }}>
            <div style={{ fontSize: '15px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Utilisateurs actifs</div>
            <div style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text-primary)' }}>50k+</div>
          </div>
          <div style={{ background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', padding: '1.25rem', borderRadius: 'var(--border-radius-md)' }}>
            <div style={{ fontSize: '15px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Partenaires vérifiés</div>
            <div style={{ fontSize: '28px', fontWeight: 600, color: 'var(--color-text-primary)' }}>450+</div>
          </div>
        </div>
      </section>

      {/* TOOLS CATEGORIES */}
      <section style={{
        padding: '6rem 1.5rem',
        background: 'var(--color-background-primary)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '6rem' }}>
          {categories.map((cat, idx) => (
            <div key={idx}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2.5rem' }}>
                <div style={{ width: '4px', height: '24px', borderRadius: '4px', background: `var(--c-${cat.color}-600)` }} />
                <h2 style={{ fontSize: '21px', fontWeight: 600, margin: 0, color: 'var(--color-text-primary)' }}>{cat.title}</h2>
              </div>
              
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', 
                gap: '16px' 
              }}>
                {cat.tools.map((tool, tIdx) => (
                  <Link 
                    key={tIdx} 
                    href={tool.href}
                    style={{ 
                      textDecoration: 'none',
                      background: 'var(--color-background-primary)',
                      border: '0.5px solid var(--color-border-tertiary)',
                      borderRadius: 'var(--border-radius-lg)',
                      padding: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '1.25rem',
                      transition: 'border-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-border-secondary)'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--color-border-tertiary)'}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ 
                        padding: '8px', 
                        borderRadius: '6px', 
                        background: `var(--c-${cat.color}-50)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <tool.icon size={16} strokeWidth={1.5} color={`var(--c-${cat.color}-600)`} />
                      </div>
                      <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: 'var(--color-text-primary)' }}>{tool.name}</h3>
                    </div>
                    <p style={{ fontSize: '17px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: '1.6' }}>
                      {tool.desc}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED CARD */}
      <section style={{ 
        padding: '8rem 1.5rem', 
        background: 'var(--color-background-secondary)' 
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ 
            background: 'var(--color-background-primary)',
            border: '2px solid var(--color-border-info)',
            borderRadius: 'var(--border-radius-xl)',
            padding: '3.5rem 2.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem'
          }}>
            <div style={{ 
              padding: '4px 12px', 
              background: 'var(--color-background-info)', 
              color: 'var(--color-text-info)', 
              borderRadius: 'var(--border-radius-md)',
              fontSize: '14px',
              fontWeight: 600,
              width: 'fit-content'
            }}>
              Module vedette
            </div>
            <h2 style={{ fontSize: '28px', fontWeight: 600, margin: 0 }}>Form builder : moteur avancé</h2>
            <p style={{ color: 'var(--color-text-secondary)', maxWidth: '540px', margin: 0, fontSize: '18px' }}>
              Créez des workflows complexes en quelques minutes. Systèmes de grille intelligents, logique conditionnelle et contrôle absolu sur vos données.
            </p>
            <Link href="/formbuilder" style={{
              background: 'var(--c-purple-600)',
              color: '#ffffff',
              borderRadius: 'var(--border-radius-md)',
              padding: '12px 32px',
              fontSize: '17px',
              fontWeight: 600,
              textDecoration: 'none',
              width: 'fit-content',
              display: 'inline-flex'
            }}>
              Initialiser le builder ↗
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ 
        marginTop: '0', 
        paddingTop: '4rem', 
        borderTop: '0.5px solid var(--color-border-tertiary)',
        background: 'var(--color-background-primary)',
        paddingBottom: '4rem'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1.5rem', display: 'flex', flexDirection: 'column', gap: '4rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '4rem' }}>
            <div style={{ maxWidth: '300px' }}>
              <img src="/eventflow6.svg" alt="Logo" style={{ height: '18px', marginBottom: '1.5rem', opacity: 0.9 }} />
              <p style={{ fontSize: '15px', color: 'var(--color-text-tertiary)', lineHeight: '1.6' }}>
                Le standard pour la gestion d'écosystèmes complexes et les programmes d'innovation d'envergure.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <span style={{ fontSize: '17px', fontWeight: 600, color: 'var(--color-text-primary)' }}>Produit</span>
                <Link href="/pricing" style={{ fontSize: '15px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Tarifs</Link>
                <Link href="/formbuilder" style={{ fontSize: '15px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Form builder</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <span style={{ fontSize: '17px', fontWeight: 600, color: 'var(--color-text-primary)' }}>Ressources</span>
                <Link href="/docs" style={{ fontSize: '15px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Documentation</Link>
                <Link href="/blog" style={{ fontSize: '15px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Blog</Link>
              </div>
            </div>
          </div>
          <div style={{ borderTop: '0.5px solid var(--color-border-tertiary)', paddingTop: '2.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: '14px', color: 'var(--color-text-tertiary)' }}>
              © 2026 Eventflow pro. Tous droits réservés.
            </div>
            <div style={{ fontSize: '14px', color: 'var(--color-text-info)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'currentColor' }} />
              Statut système : opérationnel
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
