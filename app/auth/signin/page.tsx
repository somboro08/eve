'use client'

import { Suspense, useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Github, Mail, Lock, Shield, Zap, Chrome, AlertCircle } from 'lucide-react';

function SigninContent() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard'; // Default to dashboard

  const handleEmailSignin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await signIn('credentials', {
      redirect: false,
      email,
      password,
    });

    if (result?.error) {
      setError('Identifiants invalides ou accès refusé.');
      setLoading(false);
    } else {
      router.push(callbackUrl);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background-tertiary)', color: 'var(--color-text-primary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
      {/* Top Status Bar */}
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '2px', background: 'var(--color-background-secondary)', zIndex: 50 }}>
        <div 
          style={{ height: '100%', background: 'var(--color-text-info)', width: loading ? '100%' : '0%', transition: 'width 0.5s ease-in-out' }}
        />
      </div>

      <div style={{ width: '100%', maxWidth: '480px' }}>
        {/* Header Console */}
        <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
          <div style={{ display: 'inline-block', padding: '12px', border: '0.5px solid var(--color-border-tertiary)', borderRadius: '50%', marginBottom: '1.5rem' }}>
            <Shield size={28} color="var(--color-text-info)" />
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '8px' }}>Authentification requise</h1>
          <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Portail sécurisé - Veuillez vous connecter</p>
        </div>

        {/* Main Login Card */}
        <div style={{ background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', padding: '2.5rem', borderRadius: 'var(--border-radius-lg)', position: 'relative' }}>
          
          <form onSubmit={handleEmailSignin} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {error && (
              <div style={{ border: '0.5px solid var(--color-border-danger)', background: 'var(--color-background-danger)', padding: '0.75rem', fontSize: '12px', color: 'var(--color-text-danger)', display: 'flex', alignItems: 'center', gap: '0.75rem', borderRadius: 'var(--border-radius-md)' }}>
                <AlertCircle size={16} /> <span style={{ fontWeight: 500 }}>ERREUR :</span> {error}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Adresse e-mail</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre@email.com"
                    style={{ 
                      width: '100%', 
                      background: 'var(--color-background-secondary)', 
                      border: '0.5px solid var(--color-border-tertiary)', 
                      borderRadius: 'var(--border-radius-md)', 
                      padding: '10px 12px 10px 40px', 
                      fontSize: '14px', 
                      color: 'var(--color-text-primary)', 
                      outline: 'none', 
                      transition: 'border-color 0.2s' 
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Mot de passe</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Entrez votre mot de passe"
                    style={{ 
                      width: '100%', 
                      background: 'var(--color-background-secondary)', 
                      border: '0.5px solid var(--color-border-tertiary)', 
                      borderRadius: 'var(--border-radius-md)', 
                      padding: '10px 12px 10px 40px', 
                      fontSize: '14px', 
                      color: 'var(--color-text-primary)', 
                      outline: 'none', 
                      transition: 'border-color 0.2s' 
                    }}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', 
                padding: '12px', 
                background: 'var(--c-purple-600)', 
                color: '#ffffff', 
                fontSize: '14px', 
                fontWeight: 500, 
                borderRadius: 'var(--border-radius-md)', 
                border: 'none', 
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '12px',
                transition: 'background 0.2s'
              }}
            >
              {loading ? (
                <>
                  <Zap size={16} style={{ animation: 'spin 1s linear infinite' }} />
                  Authentification...
                  <style jsx>{` @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } `}</style>
                </>
              ) : (
                'Accéder au système ↗'
              )}
            </button>
          </form>

          {/* OAuth Module */}
          <div style={{ marginTop: '2.5rem' }}>
            <div style={{ position: 'relative', marginBottom: '2rem' }}>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center' }}>
                <div style={{ width: '100%', borderTop: '0.5px solid var(--color-border-tertiary)' }} />
              </div>
              <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
                <span style={{ padding: '0 1rem', background: 'var(--color-background-primary)', color: 'var(--color-text-tertiary)', fontSize: '11px', fontWeight: 500, textTransform: 'uppercase' }}>Ou via</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <button
                onClick={() => signIn('github')}
                style={{
                  width: '100%', 
                  display: 'inline-flex', 
                  justifyContent: 'center', 
                  alignItems: 'center', 
                  gap: '12px', 
                  padding: '12px', 
                  border: '0.5px solid var(--color-border-tertiary)', 
                  borderRadius: 'var(--border-radius-md)', 
                  background: 'var(--color-background-secondary)', 
                  fontSize: '13px', 
                  fontWeight: 500, 
                  color: 'var(--color-text-secondary)', 
                  cursor: 'pointer', 
                  transition: 'all 0.2s' 
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-border-secondary)'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--color-border-tertiary)'}
              >
                <Github size={18} />
                GitHub
              </button>

              <button
                onClick={() => signIn('google')}
                style={{
                  width: '100%', 
                  display: 'inline-flex', 
                  justifyContent: 'center', 
                  alignItems: 'center', 
                  gap: '12px', 
                  padding: '12px', 
                  border: '0.5px solid var(--color-border-tertiary)', 
                  borderRadius: 'var(--border-radius-md)', 
                  background: 'var(--color-background-secondary)', 
                  fontSize: '13px', 
                  fontWeight: 500, 
                  color: 'var(--color-text-secondary)', 
                  cursor: 'pointer', 
                  transition: 'all 0.2s' 
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-border-secondary)'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--color-border-tertiary)'}
              >
                <Chrome size={18} />
                Google
              </button>
            </div>
          </div>
        </div>

        {/* Footer Module */}
        <div style={{ marginTop: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Link href="/auth/signup" style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)', textDecoration: 'none' }}>
            Créer un nouveau compte ↗
          </Link>
          <p style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', opacity: 0.8 }}>Accès autorisé uniquement</p>
        </div>
      </div>
    </div>
  );
}

export default function SigninPage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-background-tertiary)', color: 'var(--color-text-secondary)' }}>
          Chargement...
        </div>
      }
    >
      <SigninContent />
    </Suspense>
  );
}
