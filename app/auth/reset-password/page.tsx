'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--color-background-tertiary)' }}>
          <Loader2 size={32} color="var(--c-purple-600)" style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [tokenValid, setTokenValid] = useState(false);
  const [checkingToken, setCheckingToken] = useState(true);

  useEffect(() => {
    if (!token) {
      setError('Jeton de réinitialisation de mot de passe manquant.');
      setCheckingToken(false);
      return;
    }
    // In a real application, you would make an API call here to validate the token
    // For now, we assume token presence implies it's from the email link
    setTokenValid(true);
    setCheckingToken(false);
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    if (newPassword !== confirmNewPassword) {
      setError('Les mots de passe ne correspondent pas.');
      setLoading(false);
      return;
    }

    if (newPassword.length < 8) { // Example password policy
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message || 'Votre mot de passe a été réinitialisé avec succès ! Vous pouvez maintenant vous connecter.');
        setNewPassword('');
        setConfirmNewPassword('');
        setTimeout(() => router.push('/auth/signin'), 3000);
      } else {
        setError(data.error || 'Échec de la réinitialisation du mot de passe.');
      }
    } catch (err) {
      console.error('Error in reset password request:', err);
      setError('Une erreur inattendue est survenue.');
    } finally {
      setLoading(false);
    }
  };

  const inputBaseStyle: React.CSSProperties = {
    width: '100%', 
    background: 'var(--color-background-secondary)', 
    border: '0.5px solid var(--color-border-tertiary)', 
    borderRadius: 'var(--border-radius-md)', 
    padding: '10px 12px 10px 40px', 
    fontSize: '14px', 
    color: 'var(--color-text-primary)', 
    outline: 'none', 
    transition: 'border-color 0.2s' 
  };

  if (checkingToken) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--color-background-tertiary)', padding: '1.5rem' }}>
        <Loader2 size={32} color="var(--c-purple-600)" style={{ animation: 'spin 1s linear infinite' }} />
        <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', marginLeft: '1rem' }}>Vérification du jeton...</p>
        <style jsx>{` @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } `}</style>
      </div>
    );
  }

  if (!tokenValid || error) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--color-background-tertiary)', padding: '1.5rem' }}>
        <div style={{ maxWidth: '480px', width: '100%', background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', border: '0.5px solid var(--color-border-tertiary)', padding: '2.5rem', textAlign: 'center' }}>
          <div style={{ padding: '0.75rem', background: 'var(--color-background-danger)', borderRadius: 'var(--border-radius-md)', width: 'fit-content', margin: '0 auto 1rem auto' }}>
            <AlertCircle size={32} color="var(--color-text-danger)" />
          </div>
          <h2 style={{ fontSize: '28px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '1rem' }}>
            Erreur de réinitialisation
          </h2>
          <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
            {error || 'Le jeton de réinitialisation est invalide ou a expiré.'}
          </p>
          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <Link href="/auth/forgot-password" style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-info)', textDecoration: 'none' }}>
              Demander un nouveau lien de réinitialisation ↗
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--color-background-tertiary)', padding: '1.5rem' }}>
      <div style={{ maxWidth: '480px', width: '100%', background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', border: '0.5px solid var(--color-border-tertiary)', padding: '2.5rem' }}>
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '1rem', textAlign: 'center' }}>
            Réinitialiser le mot de passe
          </h2>
          <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', marginBottom: '2rem', textAlign: 'center' }}>
            Entrez votre nouveau mot de passe ci-dessous.
          </p>
        </div>
        <form style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }} onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label htmlFor="new-password" style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Nouveau mot de passe</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                id="new-password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                required
                style={inputBaseStyle}
                placeholder="Minimum 8 caractères"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label htmlFor="confirm-new-password" style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Confirmer le nouveau mot de passe</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                id="confirm-new-password"
                name="confirmNewPassword"
                type="password"
                autoComplete="new-password"
                required
                style={inputBaseStyle}
                placeholder="Confirmer le nouveau mot de passe"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          {message && (
            <div style={{ background: 'var(--color-background-success)', border: '0.5px solid var(--color-border-success)', color: 'var(--color-text-success)', padding: '0.75rem', borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', gap: '0.75rem' }} role="alert">
              <CheckCircle size={16} /> <span style={{ fontWeight: 500 }}>SUCCÈS :</span> {message}
            </div>
          )}

          {error && (
            <div style={{ background: 'var(--color-background-danger)', border: '0.5px solid var(--color-border-danger)', color: 'var(--color-text-danger)', padding: '0.75rem', borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', gap: '0.75rem' }} role="alert">
              <AlertCircle size={16} /> <span style={{ fontWeight: 500 }}>ERREUR :</span> {error}
            </div>
          )}

          <div>
            <button
              type="submit"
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
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                  Réinitialisation en cours...
                  <style jsx>{` @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } `}</style>
                </>
              ) : (
                'Réinitialiser le mot de passe ↗'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
