"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { 
  Bell, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ShieldCheck, 
  Trash2,
  Loader2,
  ArrowLeft,
  Mail,
  Zap,
  Filter,
  Check,
  Settings,
  Circle,
  Archive,
  Info,
  AlertCircle,
  Cpu,
  Megaphone
} from "lucide-react";
import Link from "next/link";

// â”€â”€â”€ Types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "INVITATION" | "SYSTEM" | "ALERT" | "SUCCESS" | "INFO";
  read: boolean;
  createdAt: string;
  metadata?: any;
}

// â”€â”€â”€ Constants â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const TYPE_CONFIG: Record<string, { icon: any; color: string; bg: string }> = {
  INVITATION: { icon: ShieldCheck, color: "var(--c-purple-600)", bg: "var(--c-purple-50)" },
  SYSTEM:     { icon: Cpu,         color: "var(--c-teal-600)",   bg: "var(--c-teal-50)"   },
  ALERT:      { icon: AlertCircle, color: "var(--c-coral-600)",  bg: "var(--c-coral-50)"  },
  SUCCESS:    { icon: CheckCircle2,color: "var(--c-teal-600)",   bg: "var(--c-teal-50)"   },
  INFO:       { icon: Info,        color: "var(--color-text-info)", bg: "var(--color-background-info)" },
  DEFAULT:    { icon: Bell,        color: "var(--color-text-secondary)", bg: "var(--color-background-secondary)" }
};

// â”€â”€â”€ Main Page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export default function NotificationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "UNREAD" | "INVITATIONS">("ALL");
  const [processing, setProcessing] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/signin');
    else if (status === 'authenticated') fetchNotifications();
  }, [status, fetchNotifications, router]);

  const handleMarkAsRead = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, { method: 'POST' });
      if (res.ok) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    // Optimistic UI update
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    try {
      // Assuming a bulk endpoint exists or calling multiple
      notifications.filter(n => !n.read).forEach(n => handleMarkAsRead(n.id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleAccept = async (notifId: string) => {
    setProcessing(notifId);
    try {
      const res = await fetch(`/api/notifications/${notifId}/accept`, { method: 'POST' });
      if (res.ok) {
        fetchNotifications();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setProcessing(null);
    }
  };

  const handleDecline = async (notifId: string) => {
    setProcessing(notifId);
    try {
      const res = await fetch(`/api/notifications/${notifId}/decline`, { method: 'POST' });
      if (res.ok) {
        fetchNotifications();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setProcessing(null);
    }
  };

  const filteredNotifs = notifications.filter(n => {
    if (filter === "UNREAD") return !n.read;
    if (filter === "INVITATIONS") return n.type === "INVITATION";
    return true;
  });

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--color-background-tertiary)' }}>
      <Loader2 className="animate-spin" size={32} color="var(--c-purple-600)" />
      <p style={{ marginTop: '1rem', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-tertiary)' }}>Accès au flux d'alertes...</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background-tertiary)', color: 'var(--color-text-primary)', fontFamily: 'inherit' }}>
      
      {/* â”€â”€ Header â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <header style={{ 
        position: 'sticky', top: 0, zIndex: 100, 
        background: 'var(--color-background-primary)', 
        borderBottom: '0.5px solid var(--color-border-tertiary)',
        padding: '0 2rem', height: '80px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <button onClick={() => router.back()} style={{ 
            background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', 
            borderRadius: '12px', padding: '10px', cursor: 'pointer', color: 'var(--color-text-secondary)',
            display: 'flex', alignItems: 'center', transition: 'all 0.2s'
          }}>
            <ArrowLeft size={18} strokeWidth={2.5} />
          </button>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '-0.02em', margin: 0 }}>Centre de Notifications</h1>
            <p style={{ fontSize: '10px', fontWeight: 800, color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.15em', marginTop: '2px' }}>
              Flux de données en temps réel // Protocol v2.0
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button onClick={handleMarkAllRead} style={{ 
            background: 'transparent', border: '0.5px solid var(--color-border-tertiary)', 
            borderRadius: '10px', padding: '10px 20px', cursor: 'pointer', 
            fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em',
            display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary)',
            transition: 'all 0.2s'
          }}>
            <Check size={14} strokeWidth={3} /> Tout marquer comme lu
          </button>
          <button
            onClick={() => router.push('/profile')}
            title="Préférences de notification"
            style={{ 
              background: 'var(--color-background-secondary)', border: 'none', 
              borderRadius: '10px', padding: '10px', cursor: 'pointer', color: 'var(--color-text-tertiary)'
            }}
          >
            <Settings size={18} strokeWidth={2} />
          </button>
        </div>
      </header>

      <main style={{ maxWidth: '900px', margin: '0 auto', padding: '3rem 2rem' }}>
        
        {/* â”€â”€ Tabs â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div style={{ 
          display: 'flex', gap: '8px', marginBottom: '3rem', 
          background: 'var(--color-background-secondary)', padding: '6px', 
          borderRadius: '14px', border: '0.5px solid var(--color-border-tertiary)',
          width: 'fit-content'
        }}>
          {[
            { id: "ALL", label: "Toutes" },
            { id: "UNREAD", label: "Non lues" },
            { id: "INVITATIONS", label: "Invitations" }
          ].map((t) => (
            <button 
              key={t.id}
              onClick={() => setFilter(t.id as any)}
              style={{ 
                padding: '8px 24px', borderRadius: '10px', border: 'none',
                fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em',
                cursor: 'pointer', transition: 'all 0.2s',
                background: filter === t.id ? 'var(--color-background-primary)' : 'transparent',
                color: filter === t.id ? 'var(--c-purple-600)' : 'var(--color-text-tertiary)',
                boxShadow: filter === t.id ? '0 2px 8px rgba(0,0,0,0.05)' : 'none'
              }}
            >
              {t.label}
              {t.id === "UNREAD" && notifications.filter(n => !n.read).length > 0 && (
                <span style={{ 
                  marginLeft: '8px', padding: '2px 6px', background: 'var(--c-purple-600)', 
                  color: 'white', borderRadius: '6px', fontSize: '9px' 
                }}>
                  {notifications.filter(n => !n.read).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* â”€â”€ List â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredNotifs.length === 0 ? (
            <div style={{ 
              textAlign: 'center', padding: '8rem 2rem', 
              background: 'var(--color-background-primary)', 
              border: '0.5px solid var(--color-border-tertiary)', 
              borderRadius: '24px', borderStyle: 'dashed'
            }}>
              <div style={{ 
                width: '64px', height: '64px', background: 'var(--color-background-secondary)', 
                borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                margin: '0 auto 2rem', color: 'var(--color-border-secondary)'
              }}>
                <Bell size={32} strokeWidth={1.5} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '-0.02em', marginBottom: '8px' }}>Rien à signaler</h3>
              <p style={{ fontSize: '13px', color: 'var(--color-text-tertiary)', fontWeight: 500 }}>
                Votre flux de notifications est vide pour le moment.
              </p>
            </div>
          ) : (
            filteredNotifs.map((notif) => {
              const cfg = TYPE_CONFIG[notif.type] || TYPE_CONFIG.DEFAULT;
              const Icon = cfg.icon;
              
              return (
                <div 
                  key={notif.id} 
                  onClick={() => !notif.read && handleMarkAsRead(notif.id)}
                  style={{ 
                    background: 'var(--color-background-primary)', 
                    padding: '1.5rem 2rem', 
                    borderRadius: '20px', 
                    border: '0.5px solid var(--color-border-tertiary)',
                    display: 'flex', alignItems: 'flex-start', gap: '1.5rem',
                    transition: 'all 0.2s', cursor: 'pointer',
                    opacity: notif.read ? 0.7 : 1,
                    position: 'relative',
                    boxShadow: !notif.read ? '0 4px 12px rgba(0,0,0,0.03)' : 'none'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = 'var(--color-border-secondary)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--color-border-tertiary)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  {!notif.read && (
                    <div style={{ 
                      position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)',
                      width: '4px', height: '40px', background: 'var(--c-purple-600)', borderRadius: '2px' 
                    }} />
                  )}

                  <div style={{ 
                    padding: '12px', background: cfg.bg, color: cfg.color, 
                    borderRadius: '14px', flexShrink: 0, display: 'flex' 
                  }}>
                    <Icon size={20} strokeWidth={2.5} />
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', color: cfg.color }}>{notif.type}</span>
                        <div style={{ width: '3px', height: '3px', borderRadius: '50%', background: 'var(--color-border-secondary)' }} />
                        <h4 style={{ fontSize: '14px', fontWeight: 800, margin: 0, textTransform: 'uppercase', letterSpacing: '-0.01em' }}>{notif.title}</h4>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-tertiary)', fontSize: '11px', fontWeight: 700 }}>
                        <Clock size={12} />
                        {new Date(notif.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                      </div>
                    </div>
                    
                    <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6', margin: 0, fontWeight: 500 }}>
                      {notif.message}
                    </p>
                    
                    {notif.type === 'INVITATION' && !notif.read && (
                      <div style={{ display: 'flex', gap: '12px', marginTop: '1.5rem' }}>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleAccept(notif.id); }}
                          disabled={processing === notif.id}
                          style={{ 
                            padding: '10px 24px', background: 'var(--c-purple-600)', color: 'white', 
                            border: 'none', borderRadius: '10px', fontSize: '11px', fontWeight: 900, 
                            textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s'
                          }}
                        >
                          {processing === notif.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                          Accepter Invitation
                        </button>
                        <button style={{ 
                          padding: '10px 24px', background: 'var(--color-background-secondary)', color: 'var(--color-text-secondary)', 
                          border: '0.5px solid var(--color-border-tertiary)', borderRadius: '10px', fontSize: '11px', fontWeight: 900, 
                          textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer'
                        }}
                          onClick={(e) => { e.stopPropagation(); handleDecline(notif.id); }}
                          disabled={processing === notif.id}
                        >
                          Décliner
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      <footer style={{ 
        padding: '4rem 2rem', borderTop: '0.5px solid var(--color-border-tertiary)', 
        textAlign: 'center', opacity: 0.5 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
          <Zap size={14} color="var(--c-purple-600)" />
          <span style={{ fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>EventFlow Notification Node</span>
        </div>
        <p style={{ fontSize: '10px', fontWeight: 700 }}>SESSION_ID: {session?.user?.id?.slice(0,12)}... // UPLINK_ACTIVE</p>
      </footer>
    </div>
  );
}

