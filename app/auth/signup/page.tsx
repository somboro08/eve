'use client'

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Building2, CheckCircle, ChevronLeft, ChevronRight, Loader2, Lock as LockIcon, Mail, User } from 'lucide-react';

type RegistrationFormData = {
  email?: string;
  password?: string;
  confirmPassword?: string;
  role?: 'INDIVIDUAL' | 'ORGANIZATION';
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  phoneNumber?: string;
  organizationName?: string;
  industry?: string;
  website?: string;
  contactPersonName?: string;
  contactPersonEmail?: string;
  orgPhoneNumber?: string;
};

export default function SignupPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<RegistrationFormData>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleNextStep = () => {
    setError('');
    if (currentStep === 1) {
      if (!formData.email || !formData.password || !formData.confirmPassword) {
        setError('Tous les champs sont requis.');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Les mots de passe ne correspondent pas.');
        return;
      }
      if (formData.password.length < 8) {
        setError('Mot de passe trop court (min. 8 caractères).');
        return;
      }
    }
    if (currentStep === 2) {
      if (!formData.role) {
        setError('Veuillez sélectionner un type de compte.');
        return;
      }
    }
    setCurrentStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setError('');
    setCurrentStep(prev => prev - 1);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRoleSelect = (role: 'INDIVIDUAL' | 'ORGANIZATION') => {
    setFormData({ ...formData, role });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        window.dispatchEvent(new Event('eventflow:navigation-start'));
        router.push('/auth/signin?callbackUrl=%2Fprofile');
      } else {
        const data = await response.json();
        setError(data.message || "Erreur lors de l' inscription.");
      }
    } catch (err: any) {
      setError('Erreur de connexion au serveur.');
    } finally {
      setLoading(false);
    }
  };

  const stepTitles = ['Créez votre compte', 'Quel type de compte ?', 'Parlez-nous de vous'];

  return (
    <main className="auth-page">
      <div className="auth-card">
        <Link href="/" className="auth-brand">EventFlow Pro</Link>
        <div className="auth-steps" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={currentStep} aria-label={`Étape ${currentStep} sur 3`}>
          {[1, 2, 3].map((n) => <i key={n} data-on={n <= currentStep} />)}
        </div>
        <p className="eyebrow">Étape {currentStep} sur 3</p>
        <h1 className="auth-title" style={{ marginTop: '.25rem' }}>{stepTitles[currentStep - 1]}</h1>
        <p className="auth-sub">
          {currentStep === 1 && 'Quelques secondes suffisent pour commencer.'}
          {currentStep === 2 && 'Vous pourrez modifier ces informations plus tard.'}
          {currentStep === 3 && (formData.role === 'ORGANIZATION' ? 'Présentez votre organisation.' : 'Dites-nous comment vous appeler.')}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div role="alert" className="auth-error"><AlertCircle size={20} aria-hidden className="mt-0.5 flex-none" /> {error}</div>}

          {currentStep === 1 && (
            <>
              <div>
                <label htmlFor="email" className="auth-label">Adresse e-mail</label>
                <div className="auth-input">
                  <Mail size={20} aria-hidden />
                  <input id="email" className="field" type="email" name="email" autoComplete="email" value={formData.email || ''} onChange={handleChange} placeholder="vous@exemple.com" />
                </div>
              </div>
              <div>
                <label htmlFor="password" className="auth-label">Mot de passe</label>
                <div className="auth-input">
                  <LockIcon size={20} aria-hidden />
                  <input id="password" className="field" type="password" name="password" autoComplete="new-password" value={formData.password || ''} onChange={handleChange} placeholder="8 caractères minimum" />
                </div>
              </div>
              <div>
                <label htmlFor="confirmPassword" className="auth-label">Confirmer le mot de passe</label>
                <div className="auth-input">
                  <LockIcon size={20} aria-hidden />
                  <input id="confirmPassword" className="field" type="password" name="confirmPassword" autoComplete="new-password" value={formData.confirmPassword || ''} onChange={handleChange} placeholder="Retapez votre mot de passe" />
                </div>
              </div>
              <button type="button" onClick={handleNextStep} className="btn btn-primary btn-lg w-full">Continuer <ChevronRight size={20} aria-hidden /></button>
            </>
          )}

          {currentStep === 2 && (
            <>
              <div className="auth-roles" role="group" aria-label="Type de compte">
                <button type="button" className="auth-role" aria-pressed={formData.role === 'INDIVIDUAL'} onClick={() => handleRoleSelect('INDIVIDUAL')}>
                  <User size={28} aria-hidden /> Particulier
                </button>
                <button type="button" className="auth-role" aria-pressed={formData.role === 'ORGANIZATION'} onClick={() => handleRoleSelect('ORGANIZATION')}>
                  <Building2 size={28} aria-hidden /> Organisation
                </button>
              </div>
              <div className="auth-actions">
                <button type="button" onClick={handlePrevStep} className="btn btn-lg"><ChevronLeft size={20} aria-hidden /> Retour</button>
                <button type="button" onClick={handleNextStep} className="btn btn-primary btn-lg">Continuer <ChevronRight size={20} aria-hidden /></button>
              </div>
            </>
          )}

          {currentStep === 3 && (
            <>
              {formData.role === 'INDIVIDUAL' ? (
                <div className="auth-grid-2">
                  <div>
                    <label htmlFor="firstName" className="auth-label">Prénom</label>
                    <input id="firstName" className="field" style={{ minHeight: '3rem' }} type="text" name="firstName" required autoComplete="given-name" value={formData.firstName || ''} onChange={handleChange} />
                  </div>
                  <div>
                    <label htmlFor="lastName" className="auth-label">Nom</label>
                    <input id="lastName" className="field" style={{ minHeight: '3rem' }} type="text" name="lastName" required autoComplete="family-name" value={formData.lastName || ''} onChange={handleChange} />
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <label htmlFor="organizationName" className="auth-label">Nom de l’organisation</label>
                    <input id="organizationName" className="field" style={{ minHeight: '3rem' }} type="text" name="organizationName" required autoComplete="organization" value={formData.organizationName || ''} onChange={handleChange} />
                  </div>
                  <div>
                    <label htmlFor="contactPersonName" className="auth-label">Nom du contact principal</label>
                    <input id="contactPersonName" className="field" style={{ minHeight: '3rem' }} type="text" name="contactPersonName" required autoComplete="name" value={formData.contactPersonName || ''} onChange={handleChange} />
                  </div>
                </>
              )}
              <div className="auth-actions">
                <button type="button" onClick={handlePrevStep} className="btn btn-lg"><ChevronLeft size={20} aria-hidden /> Retour</button>
                <button type="submit" disabled={loading} className="btn btn-primary btn-lg">
                  {loading ? <Loader2 size={20} className="animate-spin" aria-hidden /> : <CheckCircle size={20} aria-hidden />}
                  {loading ? 'Création…' : 'Créer mon compte'}
                </button>
              </div>
            </>
          )}
        </form>

        <p className="auth-footer">Déjà inscrit ? <Link href="/auth/signin">Se connecter</Link></p>
      </div>
    </main>
  );
}
