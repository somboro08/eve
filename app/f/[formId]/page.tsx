'use client';

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { FormConfig, FormField } from "@/app/formbuilder/types/form-types";
import { evaluateFieldLogic } from "@/app/formbuilder/utils/logic";
import { Loader2, CheckCircle, ChevronLeft, ChevronRight, Zap, Sparkles, CheckCircle2, CircleDot, CheckSquare, ChevronDown, Rocket } from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

// â”€â”€â”€ Styles â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const inputBaseStyle = (theme: string, style: any): React.CSSProperties => ({
  width: '100%',
  padding: '12px 16px',
  background: theme === 'glass' ? 'rgba(255,255,255,0.05)' : 'var(--color-background-secondary)',
  border: theme === 'neo' ? `2px solid ${style.primaryColor}` : `0.5px solid ${style.borderColor}`,
  borderRadius: style.borderRadius,
  outline: 'none',
  fontSize: '14px',
  color: style.textColor,
  fontFamily: style.fontFamily,
  transition: 'all 0.2s',
  boxShadow: theme === 'neo' ? `4px 4px 0px ${style.primaryColor}20` : 'none',
});

// â”€â”€â”€ Field Renderer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const RenderFormField = ({ field, value, onChange, theme, style }: { field: FormField, value: any, onChange: (fieldId: string, value: any) => void, theme: string, style: any }) => {
  const baseStyle = inputBaseStyle(theme, style);

  const renderInput = () => {
    switch (field.type) {
      case 'text':
      case 'email':
      case 'phone':
      case 'number':
        return <input 
          type={field.type === 'number' ? 'number' : field.type} 
          placeholder={field.placeholder} 
          value={value || ''} 
          onChange={(e) => onChange(field.id, e.target.value)} 
          style={baseStyle} 
          required={field.required} 
        />;
      
      case 'textarea':
        return <textarea 
          placeholder={field.placeholder} 
          rows={4} 
          value={value || ''} 
          onChange={(e) => onChange(field.id, e.target.value)} 
          style={{ ...baseStyle, resize: 'vertical' }} 
          required={field.required} 
        />;

      case 'select':
        return (
          <div style={{ position: 'relative' }}>
            <select 
              value={value || ''} 
              onChange={(e) => onChange(field.id, e.target.value)} 
              style={{ ...baseStyle, appearance: 'none', paddingRight: '40px' }} 
              required={field.required}
            >
              <option value="">{field.placeholder || 'SÃ©lectionnez une option'}</option>
              {field.options?.map((opt, i) => <option key={i} value={opt.value}>{opt.label}</option>)}
            </select>
            <div style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--color-text-tertiary)' }}>
              <ChevronDown size={16} />
            </div>
          </div>
        );

      case 'radio':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '4px' }}>
            {field.options?.map((opt, i) => (
              <div 
                key={i} 
                style={{ 
                  display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer',
                  padding: '12px 16px', borderRadius: style.borderRadius,
                  background: value === opt.value ? `${style.primaryColor}10` : 'transparent',
                  border: `0.5px solid ${value === opt.value ? style.primaryColor : style.borderColor}`,
                  transition: 'all 0.2s'
                }} 
                onClick={() => onChange(field.id, opt.value)}
              >
                <div style={{ 
                  width: '20px', height: '20px', borderRadius: '50%', 
                  border: `1.5px solid ${value === opt.value ? style.primaryColor : 'var(--color-border-tertiary)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: value === opt.value ? style.primaryColor : 'transparent'
                }}>
                  {value === opt.value && <div style={{ width: '8px', height: '8px', background: '#fff', borderRadius: '50%' }} />}
                </div>
                <span style={{ fontSize: '14px', fontWeight: value === opt.value ? 600 : 400 }}>{opt.label}</span>
              </div>
            ))}
          </div>
        );

      case 'checkbox':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '4px' }}>
            {field.options?.map((opt, i) => {
              const checked = (value || []).includes(opt.value);
              return (
                <div 
                  key={i} 
                  style={{ 
                    display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer',
                    padding: '12px 16px', borderRadius: style.borderRadius,
                    background: checked ? `${style.primaryColor}10` : 'transparent',
                    border: `0.5px solid ${checked ? style.primaryColor : style.borderColor}`,
                    transition: 'all 0.2s'
                  }} 
                  onClick={() => {
                    const current = Array.isArray(value) ? value : [];
                    const next = checked ? current.filter((v: any) => v !== opt.value) : [...current, opt.value];
                    onChange(field.id, next);
                  }}
                >
                  <div style={{ 
                    width: '20px', height: '20px', borderRadius: '4px',
                    border: `1.5px solid ${checked ? style.primaryColor : 'var(--color-border-tertiary)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: checked ? style.primaryColor : 'transparent'
                  }}>
                    {checked && <CheckCircle2 size={14} color="#fff" strokeWidth={3} />}
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: checked ? 600 : 400 }}>{opt.label}</span>
                </div>
              );
            })}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: style.textColor, textTransform: theme === 'cyber' ? 'uppercase' : 'none', letterSpacing: theme === 'cyber' ? '0.1em' : 'normal' }}>
        {field.label} {field.required && <span style={{ color: 'var(--color-text-danger)' }}>*</span>}
      </label>
      {renderInput()}
      {field.description && <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>{field.description}</p>}
    </div>
  );
};

// â”€â”€â”€ Themes Configuration â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const getThemeStyles = (theme: string, configStyle: any) => {
  switch (theme) {
    case 'cyber':
      return {
        bg: '#050505',
        card: { background: '#0a0a0a', border: `1px solid ${configStyle.primaryColor}`, borderRadius: '0px', boxShadow: `5px 5px 0px ${configStyle.primaryColor}` },
        button: { borderRadius: '0px', textTransform: 'uppercase', letterSpacing: '0.2em', fontWeight: 900 }
      };
    case 'neo':
      return {
        bg: '#f0f0f0',
        card: { background: '#fff', border: '3px solid #000', borderRadius: '0px', boxShadow: '8px 8px 0px #000' },
        button: { borderRadius: '0px', border: '3px solid #000', boxShadow: '4px 4px 0px #000' }
      };
    case 'glass':
      return {
        bg: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
        card: { background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px' },
        button: { borderRadius: '12px', background: `linear-gradient(90deg, ${configStyle.primaryColor}, #9333ea)` }
      };
    case 'minimal':
      return {
        bg: '#fff',
        card: { background: '#fff', border: 'none', borderRadius: '0px', boxShadow: 'none' },
        button: { borderRadius: '4px', background: '#000' }
      };
    default: // modern
      return {
        bg: 'var(--color-background-tertiary)',
        card: { background: '#ffffff', border: '0.5px solid var(--color-border-tertiary)', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' },
        button: { borderRadius: '8px' }
      };
  }
};

// â”€â”€â”€ Main Public Form â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export default function PublicFormPage() {
  const { formId } = useParams();
  const [formConfig, setFormConfig] = useState<FormConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [userEmail, setUserEmail] = useState("");
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  
  // Step management: -1 for Intro, 0 for Form
  const [currentStep, setCurrentStep] = useState<number>(-1);

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const response = await fetch(`/api/forms/${formId}`);
        const data = await response.json();
        const config = data.content as FormConfig;
        setFormConfig(config);
        
        // If intro is disabled, start directly at step 0 (form)
        if (!config.intro?.show) {
          setCurrentStep(0);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchForm();
  }, [formId]);

  // Logic Engine
  const shouldShowField = (field: FormField): boolean => evaluateFieldLogic(field, formData);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const totalSections = formConfig?.sections.length ?? 0;
    if (totalSections > 0 && currentStep < totalSections - 1) {
      setCurrentStep(Math.max(0, currentStep + 1));
      return;
    }
    setSubmissionStatus('submitting');
    try {
      // Only submit answers for fields that are currently visible.
      const answers: Record<string, any> = { respondentEmail: userEmail };
      formConfig?.sections.forEach((section) => {
        section.fields.forEach((field) => {
          if (evaluateFieldLogic(field, formData)) {
            answers[field.id] = formData[field.id];
          }
        });
      });

      const response = await fetch(`/api/forms/${formId}/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });
      if (response.ok) setSubmissionStatus('success');
      else setSubmissionStatus('error');
    } catch {
      setSubmissionStatus('error');
    }
  };

  if (loading || !formConfig) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-background-tertiary)' }}>
      <Loader2 size={32} color="var(--c-purple-600)" className="animate-spin" />
    </div>
  );

  const themeStyles = getThemeStyles(formConfig.theme, formConfig.style);
  const sections = formConfig.sections ?? [];
  const safeStep = Math.min(Math.max(currentStep, 0), Math.max(0, sections.length - 1));
  const currentSection = sections[safeStep];
  const isLastStep = safeStep >= sections.length - 1;
  const visibleFields = currentSection?.fields.filter(field => shouldShowField(field)) ?? [];

  if (submissionStatus === 'success') return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: themeStyles.bg, fontFamily: formConfig.style.fontFamily }}>
      <div style={{ ...themeStyles.card, padding: '4rem', maxWidth: '600px', width: '100%', textAlign: 'center' }}>
        <CheckCircle size={64} color="var(--color-text-success)" style={{ margin: '0 auto 2rem' }} />
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: formConfig.style.textColor, marginBottom: '1rem', textTransform: formConfig.theme === 'cyber' ? 'uppercase' : 'none' }}>Success!</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '3rem', fontSize: '16px' }}>{formConfig.thankYouMessage}</p>
        <button onClick={() => window.location.reload()} style={{ fontSize: '14px', fontWeight: 700, color: formConfig.style.primaryColor, background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
          Envoyer une autre rÃ©ponse
        </button>
      </div>
    </div>
  );

  // â”€â”€â”€ Introduction Screen â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (currentStep === -1 && formConfig.intro?.show) {
    return (
      <div style={{ minHeight: '100vh', padding: '4rem 1rem', background: themeStyles.bg, color: formConfig.style.textColor, fontFamily: formConfig.style.fontFamily, display: 'flex', alignItems: 'center' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ ...themeStyles.card, overflow: 'hidden' }}
          >
            {formConfig.intro.images && formConfig.intro.images.length > 0 && (
              <div style={{ 
                width: '100%', 
                display: 'grid', 
                gridTemplateColumns: formConfig.intro.images.length === 1 ? '1fr' : 'repeat(auto-fit, minmax(250px, 1fr))',
                 gridAutoRows: '300px',
                gap: '2px',
                background: 'var(--color-border-tertiary)' 
              }}>
                {formConfig.intro.images.map((img, idx) => (
                  <div key={idx} style={{ position: 'relative', overflow: 'hidden' }}>
                    <img src={img} alt={`Hero ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
              </div>
            )}
            <div style={{ padding: '4rem' }}>
               <h1 style={{ fontSize: '42px', fontWeight: 900, marginBottom: '1.5rem', letterSpacing: '-0.04em', lineHeight: '1.1', textTransform: formConfig.theme === 'cyber' ? 'uppercase' : 'none' }} dangerouslySetInnerHTML={{ __html: formConfig.intro.title }} />
              <div style={{ fontSize: '18px', color: 'var(--color-text-secondary)', lineHeight: '1.7', marginBottom: '3rem' }} dangerouslySetInnerHTML={{ __html: formConfig.intro.description }} />
              
              {formConfig.intro.content && (
                <div style={{ fontSize: '15px', color: 'var(--color-text-secondary)', lineHeight: '1.6', marginBottom: '3rem', borderTop: `0.5px solid ${formConfig.style.borderColor}`, paddingTop: '2rem' }} dangerouslySetInnerHTML={{ __html: formConfig.intro.content }} />
              )}

              <button 
                onClick={() => setCurrentStep(0)}
                style={{ 
                  ...themeStyles.button,
                  padding: '16px 40px', 
                  background: formConfig.style.primaryColor, 
                  color: '#ffffff', 
                  fontSize: '15px', 
                  fontWeight: 800,
                  border: 'none', 
                  cursor: 'pointer',
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  boxShadow: `0 10px 20px ${formConfig.style.primaryColor}30`
                }}
              >
                {formConfig.intro.buttonText || 'Commencer'} <ChevronRight size={18} />
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // â”€â”€â”€ Form Screen â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  return (
    <div style={{ minHeight: '100vh', padding: '4rem 1rem', background: themeStyles.bg, color: formConfig.style.textColor, fontFamily: formConfig.style.fontFamily }}>
      <div style={{ maxWidth: '640px', margin: '0 auto' }}>
        <div style={themeStyles.card}>
          <div style={{ padding: '3rem', borderBottom: `0.5px solid ${formConfig.style.borderColor}` }}>
            {sections.length > 1 && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 12px', marginBottom: '1rem', borderRadius: '999px', border: `0.5px solid ${formConfig.style.borderColor}`, fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                Étape {safeStep + 1} sur {sections.length}
              </div>
            )}
             <h1 style={{ fontSize: '32px', fontWeight: 900, margin: 0, letterSpacing: '-0.04em', textTransform: formConfig.theme === 'cyber' ? 'uppercase' : 'none' }}>
              {formConfig.title}
            </h1>
            {sections.length > 1 && currentSection ? (
              <>
                <h2 style={{ fontSize: '18px', fontWeight: 700, margin: '16px 0 0 0' }}>
                  {currentSection.title}
                </h2>
                {currentSection.description && (
                  <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '8px', lineHeight: '1.6' }}>
                    {currentSection.description}
                  </p>
                )}
              </>
            ) : (
              <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', marginTop: '12px', lineHeight: '1.6' }}>
                Veuillez remplir les informations ci-dessous pour valider votre inscription.
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} style={{ padding: '3rem', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {/* Email is mandatory for tracking */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, textTransform: formConfig.theme === 'cyber' ? 'uppercase' : 'none' }}>
                Votre Email <span style={{ color: 'var(--color-text-danger)' }}>*</span>
              </label>
              <input 
                type="email" 
                required 
                placeholder="votre@email.com" 
                value={userEmail} 
                onChange={e => setUserEmail(e.target.value)} 
                style={inputBaseStyle(formConfig.theme, formConfig.style)} 
              />
            </div>

            <AnimatePresence mode="popLayout">
              {visibleFields.map(field => (
                <motion.div 
                  key={field.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <RenderFormField 
                    field={field} 
                    value={formData[field.id]} 
                    onChange={(id, val) => setFormData(prev => ({ ...prev, [id]: val }))}
                    theme={formConfig.theme}
                    style={formConfig.style}
                  />
                </motion.div>
              ))}
            </AnimatePresence>

            <div style={{ marginTop: '1rem', paddingTop: '2rem', borderTop: `0.5px solid ${formConfig.style.borderColor}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              {safeStep > 0 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep(safeStep - 1)}
                  style={{
                    ...themeStyles.button,
                    padding: '14px 22px',
                    background: 'transparent',
                    color: formConfig.style.textColor,
                    border: `0.5px solid ${formConfig.style.borderColor}`,
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <ChevronLeft size={16} /> Précédent
                </button>
              ) : (
                <span />
              )}

              {isLastStep ? (
                <button 
                  type="submit" 
                  disabled={submissionStatus === 'submitting'}
                  style={{ 
                    ...themeStyles.button,
                    padding: '16px 28px', 
                    background: formConfig.style.primaryColor, 
                    color: '#ffffff', fontSize: '14px', fontWeight: 800,
                    border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                    transition: 'all 0.2s', opacity: submissionStatus === 'submitting' ? 0.7 : 1
                  }}
                >
                  {submissionStatus === 'submitting' ? <Loader2 className="animate-spin" size={18} /> : <Rocket size={18} />}
                  {submissionStatus === 'submitting' ? 'ENVOI EN COURS...' : 'SOUMETTRE L\'INSCRIPTION'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCurrentStep(safeStep + 1)}
                  style={{
                    ...themeStyles.button,
                    padding: '16px 28px',
                    background: formConfig.style.primaryColor,
                    color: '#ffffff',
                    fontSize: '14px',
                    fontWeight: 800,
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                  }}
                >
                  Continuer <ChevronRight size={18} />
                </button>
              )}
            </div>
          </form>
        </div>

        <div style={{ marginTop: '3rem', textAlign: 'center', opacity: 0.6 }}>
          <p style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            <Sparkles size={12} style={{ display: 'inline', marginRight: '8px' }} />
            PropulsÃ© par EventFlow Pro
          </p>
        </div>
      </div>
    </div>
  );
}

