"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { 
  ChevronDown, 
  LogOut, 
  Layout, 
  User, 
  Star,
  Settings,
  Loader2,
} from "lucide-react";

interface AuthButtonsProps {
  onMobileMenuClose?: () => void;
}

export default function AuthButtons({ onMobileMenuClose }: AuthButtonsProps) {
  const { data: session, status } = useSession();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleDropdown = () => {
    setIsDropdownOpen((prev) => !prev);
  };

  const closeDropdown = () => {
    setIsDropdownOpen(false);
    onMobileMenuClose?.();
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    window.dispatchEvent(new Event("eventflow:navigation-start"));
    try {
      await signOut({ callbackUrl: "/", redirect: false });
      window.location.assign("/");
    } catch {
      setIsSigningOut(false);
      window.dispatchEvent(new Event("eventflow:navigation-finish"));
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        closeDropdown();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  if (status === "loading") {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '8px', 
        padding: '6px 12px', 
        background: 'var(--color-background-secondary)', 
        borderRadius: 'var(--border-radius-md)', 
        border: '0.5px solid var(--color-border-tertiary)' 
      }}>
        <div style={{ width: '6px', height: '6px', background: 'var(--color-text-info)', borderRadius: '50%' }}></div>
        <span style={{ fontSize: '14px', color: 'var(--color-text-tertiary)' }}>Connexion...</span>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      {session ? (
        <>
          <button
            onClick={toggleDropdown}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '6px 12px 6px 6px',
              border: '0.5px solid var(--color-border-tertiary)',
              borderRadius: 'var(--border-radius-md)',
              background: isDropdownOpen ? 'var(--color-background-secondary)' : 'var(--color-background-primary)',
              cursor: 'pointer',
              transition: 'background 0.2s ease'
            }}
          >
            {session.user?.image ? (
              <img 
                src={session.user.image} 
                alt={session.user.name || ""} 
                 style={{ height: '28px', width: '28px', borderRadius: '6px', objectFit: 'cover', border: '0.5px solid var(--color-border-tertiary)' }}
              />
            ) : (
              <div style={{ 
                height: '28px', 
                width: '28px', 
                borderRadius: '6px', 
                background: 'var(--color-background-secondary)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                color: 'var(--color-text-secondary)',
                border: '0.5px solid var(--color-border-tertiary)'
              }}>
                <User size={16} />
              </div>
            )}
            <div className="hidden sm:block" style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-primary)', lineHeight: 1 }}>
                {session.user?.name?.split(' ')[0] || "Utilisateur"}
              </div>
            </div>
            <ChevronDown size={14} style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', color: 'var(--color-text-tertiary)' }} />
          </button>

          {isDropdownOpen && (
            <div style={{ 
              position: 'absolute', 
              right: 0, 
              marginTop: '8px', 
              width: '240px', 
              background: 'var(--color-background-primary)', 
              border: '0.5px solid var(--color-border-tertiary)', 
              borderRadius: 'var(--border-radius-lg)', 
              padding: '8px', 
              zIndex: 50 
            }}>
              <div style={{ padding: '12px', marginBottom: '8px', background: 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-md)' }}>
                <div style={{ fontSize: '16px', fontWeight: 500, color: 'var(--color-text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{session.user?.name}</div>
                <div style={{ fontSize: '14px', color: 'var(--color-text-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{session.user?.email}</div>
              </div>
              
              <Link 
                href="/dashboard" 
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', fontSize: '16px', color: 'var(--color-text-secondary)', textDecoration: 'none', borderRadius: 'var(--border-radius-md)' }}
                onClick={closeDropdown}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-background-secondary)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <Layout size={16} strokeWidth={1.5} />
                Tableau de bord
              </Link>
              
              <Link 
                href="/recruitment/profile" 
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', fontSize: '16px', color: 'var(--color-text-secondary)', textDecoration: 'none', borderRadius: 'var(--border-radius-md)' }}
                onClick={closeDropdown}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-background-secondary)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Star size={16} strokeWidth={1.5} color="var(--color-text-warning)" />
                  Mon espace pro
                </div>
                <span style={{ fontSize: '12px', background: 'var(--color-background-info)', color: 'var(--color-text-info)', padding: '2px 6px', borderRadius: '4px', fontWeight: 500 }}>ACTIF</span>
              </Link>

              <Link 
                href="/profile" 
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', fontSize: '16px', color: 'var(--color-text-secondary)', textDecoration: 'none', borderRadius: 'var(--border-radius-md)' }}
                onClick={closeDropdown}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-background-secondary)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <Settings size={16} strokeWidth={1.5} />
                Paramètres
              </Link>

              <div style={{ height: '0.5px', background: 'var(--color-border-tertiary)', margin: '8px 4px' }} />
              
              <button
                onClick={() => { void handleSignOut(); closeDropdown(); }}
                disabled={isSigningOut}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '10px 12px', fontSize: '16px', color: 'var(--color-text-danger)', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: 'var(--border-radius-md)', textAlign: 'left' }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-background-danger)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                {isSigningOut ? <Loader2 size={16} className="animate-spin" /> : <LogOut size={16} strokeWidth={1.5} />}
                {isSigningOut ? 'Déconnexion…' : 'Déconnexion'}
              </button>
            </div>
          )}
        </>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Link
            href="/auth/signin"
            className="hidden sm:inline-flex"
            style={{ padding: '8px 16px', fontSize: '16px', fontWeight: 500, color: 'var(--color-text-secondary)', textDecoration: 'none' }}
          >
            Se connecter
          </Link>
          <Link
            href="/auth/signup"
            style={{ 
              padding: '8px 16px', 
              background: 'var(--color-text-info)', 
              color: '#ffffff', 
              fontSize: '16px',
              fontWeight: 500, 
              borderRadius: 'var(--border-radius-md)', 
              textDecoration: 'none',
              border: 'none',
              whiteSpace: 'nowrap'
            }}
          >
            S'inscrire
          </Link>
        </div>
      )}
    </div>
  );
}
