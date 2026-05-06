'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Loader2, CheckCircle, AlertCircle, ChevronLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message || 'Un e-mail de réinitialisation de mot de passe a été envoyé.');
        setEmail(''); // Clear email input
      } else {
        setError(data.error || "Échec de l'envoi de l'e-mail de réinitialisation.");
      }
    } catch (err) {
      console.error('Error in forgot password request:', err);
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

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--color-background-tertiary)', padding: '1.5rem' }}>
      <div style={{ maxWidth: '480px', width: '100%', background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', border: '0.5px solid var(--color-border-tertiary)', padding: '2.5rem' }}>
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '1rem', textAlign: 'center' }}>
            Mot de passe oublié ?
          </h2>
          <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', marginBottom: '2rem', textAlign: 'center' }}>
            Entrez votre adresse e-mail pour recevoir un lien de réinitialisation.
          </p>
        </div>
        <form style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }} onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label htmlFor="email-address" style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Adresse e-mail</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                style={inputBaseStyle}
                placeholder="votre@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                  Envoi en cours...
                  <style jsx>{` @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } `}</style>
                </>
              ) : (
                'Envoyer le lien de réinitialisation ↗'
              )}
            </button>
          </div>
        </form>
        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <Link href="/auth/signin" style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-secondary)', textDecoration: 'none' }}>
            <ChevronLeft size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
}
