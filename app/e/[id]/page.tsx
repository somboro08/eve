"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { 
  Calendar, 
  MapPin, 
  Users, 
  Clock, 
  Globe, 
  Zap, 
  ChevronRight,
  DollarSign,
  Share2,
  ArrowRight,
  Ticket,
  User,
  Info,
  Terminal,
  Activity,
  Mic2,
  Heart,
  Briefcase,
  Shield,
  ExternalLink,
  Loader2,
  AlertCircle,
  Rocket
} from "lucide-react";

export default function PublicEventPage() {
  const { id } = useParams();
  const router = useRouter();
  const [event, setEvent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchEvent() {
      try {
        const response = await fetch(`/api/events/public/${id}`);
        if (!response.ok) {
          if (response.status === 404) throw new Error("Mission non trouvée.");
          throw new Error("Erreur de transmission des données.");
        }
        const data = await response.json();
        setEvent(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }
    fetchEvent();
  }, [id]);

  const handleRegister = () => {
    if (event.forms && event.forms.length > 0) {
      router.push(`/f/${event.forms[0].id}`);
    } else {
      alert("ERREUR: Aucun module d'inscription lié.");
    }
  };

  if (isLoading) return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background-tertiary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <Loader2 size={32} color="var(--c-purple-600)" style={{ animation: 'spin 1s linear infinite', marginBottom: '1rem' }} />
      <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Synchronisation des données...</p>
      <style jsx>{` @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } `}</style>
    </div>
  );

  if (error || !event) return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background-tertiary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', textAlign: 'center' }}>
      <div style={{ maxWidth: '600px', width: '100%', background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', border: '0.5px solid var(--color-border-danger)', padding: '2.5rem' }}>
        <div style={{ padding: '0.75rem', background: 'var(--color-background-danger)', borderRadius: 'var(--border-radius-md)', width: 'fit-content', margin: '0 auto 1rem auto' }}>
          <AlertCircle size={32} color="var(--color-text-danger)" />
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '1rem' }}>Erreur système</h1>
        <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>{error || "Les données de l'événement sont corrompues ou introuvables."}</p>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <button style={{ padding: '10px 24px', border: '0.5px solid var(--color-border-tertiary)', background: 'var(--color-background-secondary)', color: 'var(--color-text-secondary)', fontSize: '14px', fontWeight: 500, borderRadius: 'var(--border-radius-md)', cursor: 'pointer' }}>
            Retour à l'accueil
          </button>
        </Link>
      </div>
    </div>
  );

  const InfoCard = ({ title, icon: Icon, children, accent = "purple" }: any) => (
    <div style={{ background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-lg)', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ padding: '0.75rem', background: `var(--c-${accent}-50)`, borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={24} strokeWidth={1.5} color={`var(--c-${accent}-600)`} />
        </div>
        <h3 style={{ fontSize: '18px', fontWeight: 500, color: 'var(--color-text-primary)', margin: 0 }}>{title}</h3>
      </div>
      <div style={{ color: 'var(--color-text-secondary)', fontSize: '15px', lineHeight: '1.6' }}>{children}</div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background-tertiary)', color: 'var(--color-text-primary)', paddingBottom: '5rem' }}>
      {/* HUD Header */}
      <nav style={{ position: 'sticky', top: 0, left: 0, width: '100%', zIndex: 50, background: 'var(--color-background-primary)', borderBottom: '0.5px solid var(--color-border-tertiary)', padding: '1rem 1.5rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '8px', background: 'var(--c-purple-600)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={18} color="#ffffff" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-primary)' }}>EventFlow</span>
              <p style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Node public</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              alert("Lien copié !");
            }} style={{ padding: '8px', background: 'transparent', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>
              <Share2 size={16} />
            </button>
            <button 
              onClick={handleRegister}
              style={{ padding: '10px 20px', background: 'var(--c-purple-600)', color: '#ffffff', borderRadius: 'var(--border-radius-md)', fontSize: '14px', fontWeight: 500, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              S'inscrire ↗
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header style={{ background: 'var(--color-background-primary)', paddingTop: '4rem', paddingBottom: '3rem', paddingLeft: '1.5rem', paddingRight: '1.5rem', borderBottom: '0.5px solid var(--color-border-tertiary)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '3rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', padding: '6px 12px', background: 'var(--c-teal-50)', border: '0.5px solid var(--c-teal-600)', borderRadius: 'var(--border-radius-md)', fontSize: '12px', fontWeight: 500, color: 'var(--c-teal-600)' }}>
              <Terminal size={14} />
              {event.category || "Mission générale"}
            </div>
            
            <h1 style={{ fontSize: '38px', fontWeight: 500, color: 'var(--color-text-primary)', margin: 0 }}>
              {event.name}
            </h1>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '11px', fontWeight: 500, color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>Date</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-primary)', fontSize: '15px' }}>
                  <Calendar size={18} color="var(--c-purple-600)" />
                  <span style={{ fontWeight: 500 }}>{new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '11px', fontWeight: 500, color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>Lieu</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-primary)', fontSize: '15px' }}>
                  <MapPin size={18} color="var(--c-coral-600)" />
                  <span style={{ fontWeight: 500 }}>{event.location || "En ligne"}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '11px', fontWeight: 500, color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>Coût</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-primary)', fontSize: '15px' }}>
                  <DollarSign size={18} color="var(--c-amber-600)" />
                  <span style={{ fontWeight: 500 }}>{event.price ? `${event.price} €` : "Gratuit"}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1.5rem', paddingTop: '1rem' }}>
              <button 
                onClick={handleRegister}
                style={{ padding: '12px 32px', background: 'var(--c-purple-600)', color: '#ffffff', borderRadius: 'var(--border-radius-md)', fontSize: '14px', fontWeight: 500, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px' }}
              >
                S'inscrire à la mission <ArrowRight size={16} />
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
                <Users size={16} />
                <span style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>{event._count?.participants || 0} inscrits</span>
              </div>
            </div>
          </div>

          <div style={{ width: '100%', position: 'relative' }}>
            <div style={{ position: 'relative', aspectRatio: '4/3', borderRadius: 'var(--border-radius-xl)', overflow: 'hidden', border: '0.5px solid var(--color-border-tertiary)', background: 'var(--color-background-secondary)' }}>
              {event.imageUrl ? (
                <Image 
                  src={event.imageUrl} 
                  alt={event.name} 
                  fill 
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  style={{ objectFit: 'cover' }} 
                  priority
                />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Rocket size={64} color="var(--color-text-tertiary)" />
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Full Details Stream */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 1.5rem' }}>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '3rem' }}>
          {/* Main Info Stream */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            
            <InfoCard title="Briefing de mission" icon={Info} accent="purple">
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '15px', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
                {event.description || "Aucune description de mission logguée."}
              </p>
            </InfoCard>

            {event.agendaItems && event.agendaItems.length > 0 && (
              <InfoCard title="Chronologie opérationnelle" icon={Clock} accent="teal">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {event.agendaItems.map((item: any, i: number) => (
                    <div key={i} style={{ display: 'flex', gap: '1.5rem', padding: '1rem', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)' }}>
                      <div style={{ width: '5rem', fontSize: '14px', fontWeight: 500, color: 'var(--color-text-tertiary)', flexShrink: 0 }}>
                        {new Date(item.startTime).toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}
                      </div>
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <h4 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--color-text-primary)', margin: 0 }}>{item.title}</h4>
                        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', margin: 0 }}>{item.description}</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '8px' }}>
                          <MapPin size={14} /> {item.location || "Secteur primaire"}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </InfoCard>
            )}
          </div>

          {/* Tactical Lateral Stream */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            
            <InfoCard title="Commandant" icon={Shield} accent="orange">
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '1rem' }}>
                <div style={{ width: '96px', height: '96px', borderRadius: 'var(--border-radius-lg)', overflow: 'hidden', border: '0.5px solid var(--color-border-tertiary)', background: 'var(--color-background-secondary)', position: 'relative' }}>
                  <Image src={event.organizer?.image || "/default-avatar.png"} alt={event.organizer?.name} fill sizes="96px" style={{ objectFit: 'cover' }} />
                </div>
                <div>
                  <h5 style={{ fontSize: '18px', fontWeight: 500, color: 'var(--color-text-primary)', margin: 0 }}>{event.organizer?.name}</h5>
                  <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '4px' }}>Opérateur principal</p>
                </div>
                <button style={{ width: '100%', padding: '10px', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', color: 'var(--color-text-secondary)', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                  Établir la communication
                </button>
              </div>
            </InfoCard>

            {event.eventSpeakers && event.eventSpeakers.length > 0 && (
              <InfoCard title="Intervenants" icon={Mic2} accent="pink">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {event.eventSpeakers.map((speaker: any, i: number) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: 'var(--border-radius-md)', background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <User size={24} color="var(--color-text-tertiary)" />
                      </div>
                      <div>
                        <h6 style={{ fontSize: '15px', fontWeight: 500, color: 'var(--color-text-primary)', margin: 0 }}>{speaker.name}</h6>
                        <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>{speaker.role || "Spécialiste"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </InfoCard>
            )}

            {event.eventSponsors && event.eventSponsors.length > 0 && (
              <InfoCard title="Partenaires" icon={Heart} accent="cyan">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {event.eventSponsors.map((sponsor: any, i: number) => (
                    <div key={i} style={{ aspectRatio: '1/1', background: 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', border: '0.5px solid var(--color-border-tertiary)' }}>
                       <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>{sponsor.name}</span>
                    </div>
                  ))}
                </div>
              </InfoCard>
            )}
          </div>
        </div>

        {/* Global Deployment CTA */}
        <div style={{ marginTop: '5rem', background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-xl)', padding: '3.5rem 2.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2.5rem' }}>
          <div style={{ padding: '1.5rem', background: 'var(--color-background-secondary)', borderRadius: '50%', width: 'fit-content', margin: '0 auto', border: '0.5px solid var(--color-border-tertiary)' }}>
            <Ticket size={48} color="var(--color-text-info)" strokeWidth={1.5} />
          </div>
          <h2 style={{ fontSize: '38px', fontWeight: 500, color: 'var(--color-text-primary)', margin: 0 }}>Prêt à déployer ?</h2>
          <p style={{ fontSize: '18px', color: 'var(--color-text-secondary)', maxWidth: '600px', margin: '0 auto', lineHeight: '1.6' }}>
            Sécurisez votre accès à la grille de mission. Places limitées pour une exécution optimale.
          </p>
          <button 
            onClick={handleRegister}
            style={{ padding: '16px 48px', background: 'var(--c-purple-600)', color: '#ffffff', borderRadius: 'var(--border-radius-md)', fontSize: '18px', fontWeight: 500, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem' }}
          >
            S'inscrire maintenant <ArrowRight size={24} />
          </button>
        </div>
      </main>

      <footer style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 1.5rem', borderTop: '0.5px solid var(--color-border-tertiary)', textAlign: 'center', marginTop: '5rem' }}>
        <p style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>EventFlow Pro // Réseau distribué © 2026</p>
      </footer>
    </div>
  );
}
