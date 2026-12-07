'use client'

import { Suspense, useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle, Github, Loader2, Lock, Mail } from 'lucide-react';

function SigninContent() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const authError = searchParams.get('error');
  const oauthErrorMessage = authError === 'OAuthAccountNotLinked'
    ? 'Cette adresse e-mail est déjà liée à une autre méthode de connexion. Connectez-vous avec celle-ci.'
    : authError
      ? 'La connexion a été interrompue. Réessayez.'
      : '';
  const requestedCallbackUrl = searchParams.get('callbackUrl');
  const callbackUrl = (() => {
    if (!requestedCallbackUrl) return '/dashboard';
    const origin = typeof window === 'undefined' ? 'https://eventflow.invalid' : window.location.origin;
    try {
      const destination = new URL(requestedCallbackUrl, origin);
      if (destination.origin !== origin || destination.pathname.startsWith('/api/auth/')) return '/dashboard';
      return `${destination.pathname}${destination.search}${destination.hash}`;
    } catch {
      return '/dashboard';
    }
  })();
  const [providerLoading, setProviderLoading] = useState<'github' | 'google' | null>(null);

  const handleProviderSignin = async (provider: 'github' | 'google') => {
    setError('');
    setProviderLoading(provider);
    window.dispatchEvent(new Event('eventflow:navigation-start'));
    try {
      const callbackTarget = new URL(callbackUrl, window.location.origin).toString();
      const result = await signIn(provider, { callbackUrl: callbackTarget, redirect: false });
      if (result?.error || !result?.url) {
        setError('La connexion avec ce fournisseur a échoué. Réessayez.');
        setProviderLoading(null);
        window.dispatchEvent(new Event('eventflow:navigation-finish'));
        return;
      }
      window.location.assign(result.url);
    } catch {
      setError('Impossible de démarrer la connexion. Réessayez.');
      setProviderLoading(null);
      window.dispatchEvent(new Event('eventflow:navigation-finish'));
    }
  };

  const handleEmailSignin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const callbackTarget = new URL(callbackUrl, window.location.origin).toString();
      const result = await signIn('credentials', { redirect: false, email: email.trim(), password, callbackUrl: callbackTarget });
      if (!result?.ok) {
        setError(result?.error ? 'E-mail ou mot de passe incorrect.' : 'La connexion a échoué. Réessayez.');
        setLoading(false);
        return;
      }
      window.dispatchEvent(new Event('eventflow:navigation-start'));
      router.replace(callbackUrl);
      router.refresh();
    } catch {
      setError('Impossible de contacter le serveur. Réessayez.');
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <Link href="/" className="auth-brand">EventFlow Pro</Link>
        <h1 className="auth-title">Connexion</h1>
        <p className="auth-sub">Heureux de vous revoir. Connectez-vous pour accéder à votre espace.</p>

        <form onSubmit={handleEmailSignin} className="auth-form">
          {(error || oauthErrorMessage) && (
            <div role="alert" className="auth-error"><AlertCircle size={20} aria-hidden className="mt-0.5 flex-none" /> {error || oauthErrorMessage}</div>
          )}

          <div>
            <label htmlFor="email" className="auth-label">Adresse e-mail</label>
            <div className="auth-input">
              <Mail size={20} aria-hidden />
              <input id="email" className="field" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="auth-label">Mot de passe</label>
            <div className="auth-input">
              <Lock size={20} aria-hidden />
              <input id="password" className="field" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Votre mot de passe" />
            </div>
          </div>

          <button type="submit" disabled={loading || !!providerLoading} aria-busy={loading} className="btn btn-primary btn-lg w-full">
            {loading && <Loader2 size={20} className="animate-spin" aria-hidden />}
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>

        <div className="auth-divider">ou continuer avec</div>
        <div className="auth-socials">
          <button type="button" disabled={!!providerLoading || loading} className="btn btn-lg" onClick={() => handleProviderSignin('github')}>
            {providerLoading === 'github' ? <Loader2 size={20} className="animate-spin" aria-hidden /> : <Github size={20} aria-hidden />} GitHub
          </button>
          <button type="button" disabled={!!providerLoading || loading} className="btn btn-lg" onClick={() => handleProviderSignin('google')}>
            {providerLoading === 'google' && <Loader2 size={20} className="animate-spin" aria-hidden />}
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.5 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.4 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.4a12 12 0 0 0 0 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"/></svg>
            Google
          </button>
        </div>

        <p className="auth-footer">Pas encore de compte ? <Link href="/auth/signup">Créer un compte</Link></p>
      </div>
    </main>
  );
}

export default function SigninPage() {
  return (
    <Suspense
      fallback={
        <div className="auth-page"><Loader2 size={32} className="animate-spin text-brand-600" aria-label="Chargement" /></div>
      }
    >
      <SigninContent />
    </Suspense>
  );
}
