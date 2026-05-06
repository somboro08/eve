'use client'

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from "next/image";
import { User, Building2, ChevronLeft, Mail, Lock as LockIcon, CheckCircle, Github, Terminal, Cpu, Shield, AlertCircle, Rocket, ChevronRight } from 'lucide-react';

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
        router.push('/api/auth/signin?callbackUrl=/profile');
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

  const stepColor = currentStep === 1 ? 'var(--c-purple-600)' : currentStep === 2 ? 'var(--c-teal-600)' : 'var(--c-amber-600)';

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
    <div style={{ minHeight: '100vh', background: 'var(--color-background-tertiary)', color: 'var(--color-text-primary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
      {/* Progress Bar */}
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '2px', background: 'var(--color-background-secondary)', zIndex: 50 }}>
        <div 
          style={{ height: '100%', background: stepColor, width: `${(currentStep / 3) * 100}%`, transition: 'width 0.5s ease-in-out' }}
        />
      </div>

      <div style={{ width: '100%', maxWidth: '480px' }}>
        {/* Header Console */}
        <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
          <div style={{ display: 'inline-block', padding: '12px', border: '0.5px solid var(--color-border-tertiary)', borderRadius: '50%', marginBottom: '1.5rem' }}>
            <Terminal size={28} color="var(--color-text-info)" />
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '8px' }}>Créer un compte</h1>
          <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Processus d'accès sécurisé</p>
        </div>

        {/* Main Terminal Card */}
        <div style={{ background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', padding: '2.5rem', borderRadius: 'var(--border-radius-lg)', position: 'relative' }}>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {error && (
              <div style={{ border: '0.5px solid var(--color-border-danger)', background: 'var(--color-background-danger)', padding: '0.75rem', fontSize: '12px', color: 'var(--color-text-danger)', display: 'flex', alignItems: 'center', gap: '0.75rem', borderRadius: 'var(--border-radius-md)' }}>
                <AlertCircle size={16} /> <span style={{ fontWeight: 500 }}>ERREUR :</span> {error}
              </div>
            )}

            {currentStep === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Adresse e-mail</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      name="email"
                      type="email"
                      required
                      value={formData.email || ''}
                      onChange={handleChange}
                      placeholder="votre@email.com"
                      style={inputBaseStyle}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Mot de passe</label>
                  <div style={{ position: 'relative' }}>
                    <LockIcon size={16} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      name="password"
                      type="password"
                      required
                      value={formData.password || ''}
                      onChange={handleChange}
                      placeholder="8 caractères minimum"
                      style={inputBaseStyle}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Confirmer le mot de passe</label>
                  <div style={{ position: 'relative' }}>
                    <Shield size={16} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      name="confirmPassword"
                      type="password"
                      required
                      value={formData.confirmPassword || ''}
                      onChange={handleChange}
                      placeholder="Confirmez votre mot de passe"
                      style={inputBaseStyle}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNextStep}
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
                  Continuer <ChevronRight size={16} />
                </button>
              </div>
            )}

            {currentStep === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <button
                    type="button"
                    onClick={() => handleRoleSelect('INDIVIDUAL')}
                    style={{
                      padding: '2rem 1rem',
                      border: `0.5px solid ${formData.role === 'INDIVIDUAL' ? 'var(--color-border-primary)' : 'var(--color-border-tertiary)'}`, 
                      borderRadius: 'var(--border-radius-md)',
                      background: formData.role === 'INDIVIDUAL' ? 'var(--color-background-secondary)' : 'var(--color-background-primary)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '1rem',
                      cursor: 'pointer',
                      color: formData.role === 'INDIVIDUAL' ? 'var(--color-text-info)' : 'var(--color-text-secondary)',
                      fontSize: '13px',
                      fontWeight: 500,
                      transition: 'all 0.2s'
                    }}
                  >
                    <User size={24} />
                    Particulier
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoleSelect('ORGANIZATION')}
                    style={{
                      padding: '2rem 1rem',
                      border: `0.5px solid ${formData.role === 'ORGANIZATION' ? 'var(--color-border-primary)' : 'var(--color-border-tertiary)'}`, 
                      borderRadius: 'var(--border-radius-md)',
                      background: formData.role === 'ORGANIZATION' ? 'var(--color-background-secondary)' : 'var(--color-background-primary)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '1rem',
                      cursor: 'pointer',
                      color: formData.role === 'ORGANIZATION' ? 'var(--color-text-info)' : 'var(--color-text-secondary)',
                      fontSize: '13px',
                      fontWeight: 500,
                      transition: 'all 0.2s'
                    }}
                  >
                    <Building2 size={24} />
                    Organisation
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    style={{ flex: 1, padding: '12px', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', background: 'transparent', color: 'var(--color-text-secondary)', fontSize: '14px', fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s' }}
                  >
                    <ChevronLeft size={16} style={{ marginRight: '8px' }} /> Retour
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    style={{ flex: 2, padding: '12px', background: 'var(--c-teal-600)', color: '#ffffff', fontSize: '14px', fontWeight: 500, borderRadius: 'var(--border-radius-md)', border: 'none', cursor: 'pointer', transition: 'background 0.2s' }}
                  >
                    Continuer <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {formData.role === 'INDIVIDUAL' ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Prénom</label>
                      <input
                        name="firstName"
                        required
                        value={formData.firstName || ''}
                        onChange={handleChange}
                        style={{ ...inputBaseStyle, paddingLeft: '12px' }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Nom</label>
                      <input
                        name="lastName"
                        required
                        value={formData.lastName || ''}
                        onChange={handleChange}
                        style={{ ...inputBaseStyle, paddingLeft: '12px' }}
                      />
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Nom de l'organisation</label>
                      <input
                        name="organizationName"
                        required
                        value={formData.organizationName || ''}
                        onChange={handleChange}
                        style={{ ...inputBaseStyle, paddingLeft: '12px' }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Nom du contact principal</label>
                      <input
                        name="contactPersonName"
                        required
                        value={formData.contactPersonName || ''}
                        onChange={handleChange}
                        style={{ ...inputBaseStyle, paddingLeft: '12px' }}
                      />
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    style={{ flex: 1, padding: '12px', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', background: 'transparent', color: 'var(--color-text-secondary)', fontSize: '14px', fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s' }}
                  >
                    <ChevronLeft size={16} style={{ marginRight: '8px' }} /> Retour
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    style={{ flex: 2, padding: '12px', background: 'var(--c-amber-600)', color: '#ffffff', fontSize: '14px', fontWeight: 500, borderRadius: 'var(--border-radius-md)', border: 'none', cursor: 'pointer', transition: 'background 0.2s' }}
                  >
                    {loading ? 'Inscription en cours...' : "Finaliser l'inscription ↗"}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Footer Link */}
        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <Link href="/api/auth/signin" style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)', textDecoration: 'none' }}>
            Déjà un compte ? Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
}
