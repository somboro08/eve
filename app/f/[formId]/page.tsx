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
  background: '#f8fafc',
  border: `1px solid ${safeHex(style.borderColor, '#dbe2ea')}`,
  borderRadius: safeRadius(style.borderRadius),
  outline: 'none',
  fontSize: safeFontSize(style.fontSize),
  color: readableColor(style.textColor, '#f8fafc'),
  fontFamily: safeFontFamily(style.fontFamily),
  transition: 'all 0.2s',
  boxShadow: 'none',
});

function safeHex(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const color = value.trim();
  if (/^#[\da-f]{6}$/i.test(color)) return color;
  if (/^#[\da-f]{3}$/i.test(color)) return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`;
  return fallback;
}

function colorLuminance(hex: string): number {
  const color = safeHex(hex, '#111827').slice(1);
  const channels = [0, 2, 4].map((index) => parseInt(color.slice(index, index + 2), 16) / 255);
  const [r, g, b] = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function readableColor(requested: unknown, background: string): string {
  const foreground = safeHex(requested, '#172033');
  const bgLuminance = colorLuminance(background);
  const fgLuminance = colorLuminance(foreground);
  const contrast = (Math.max(bgLuminance, fgLuminance) + 0.05) / (Math.min(bgLuminance, fgLuminance) + 0.05);
  if (contrast >= 4.5) return foreground;
  const darkContrast = (bgLuminance + 0.05) / 0.061;
  const lightContrast = 1.05 / (bgLuminance + 0.05);
  return darkContrast >= lightContrast ? '#111827' : '#ffffff';
}

function safeRadius(value: unknown): string {
  if (typeof value !== 'string' || !/^\d{1,2}px$/.test(value)) return '16px';
  return `${Math.min(parseInt(value, 10), 24)}px`;
}

function safeFontSize(value: unknown): string {
  if (typeof value !== 'string') return '16px';
  const size = Number.parseInt(value, 10);
  return Number.isFinite(size) ? `${Math.min(Math.max(size, 14), 20)}px` : '16px';
}

function safeSpacing(value: unknown): string {
  if (typeof value !== 'string' || !/^\d{1,2}(?:\.\d{1,2})?(px|rem)$/.test(value)) return '1.5rem';
  const amount = Number.parseFloat(value);
  const unit = value.endsWith('rem') ? 'rem' : 'px';
  return `${Math.min(Math.max(amount, unit === 'rem' ? 0.5 : 8), unit === 'rem' ? 3 : 48)}${unit}`;
}

function safePadding(value: unknown): string {
  if (typeof value !== 'string' || !/^\d{1,2}(?:\.\d{1,2})?(?:px|rem)(?:\s+\d{1,2}(?:\.\d{1,2})?(?:px|rem))?$/.test(value)) return '12px 16px';
  return value;
}

function safeFontFamily(value: unknown): string {
  const family = typeof value === 'string' ? value.toLowerCase() : '';
  if (family.includes('georgia') || family.includes('serif')) return 'Georgia, "Times New Roman", serif';
  if (family.includes('mono') || family.includes('courier')) return '"Courier New", monospace';
  if (family.includes('arial')) return 'Arial, Helvetica, sans-serif';
  if (family.includes('trebuchet')) return '"Trebuchet MS", sans-serif';
  return 'system-ui, -apple-system, "Segoe UI", sans-serif';
}

function displayText(value: unknown): string {
  return String(value ?? '')
    .replace(/<br\s*\/?\s*>/gi, '\n')
    .replace(/<\/(?:p|div|li|h[1-6])\s*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

// â”€â”€â”€ Field Renderer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const RenderFormField = ({ field, value, onChange, theme, style, formId }: { field: FormField, value: any, onChange: (fieldId: string, value: any) => void, theme: string, style: any, formId: string }) => {
  const fieldBackground = safeHex(field.style?.backgroundColor, '#f8fafc');
  const baseStyle = {
    ...inputBaseStyle(theme, style),
    background: fieldBackground,
    color: readableColor(field.style?.color || style.textColor, fieldBackground),
    borderColor: safeHex(field.style?.borderColor || style.borderColor, '#dbe2ea'),
    borderRadius: safeRadius(field.style?.borderRadius || style.borderRadius),
    fontSize: safeFontSize(field.style?.fontSize || style.fontSize),
    padding: safePadding(field.style?.padding),
  };
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const uploadFile = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const payload = new FormData();
      payload.append('file', file);
      payload.append('kind', field.type === 'image' ? 'image' : 'file');
      const response = await fetch(`/api/forms/${formId}/responses/files`, { method: 'POST', body: payload });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Le fichier n’a pas pu être envoyé.');
      onChange(field.id, { name: file.name, url: result.url });
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Le fichier n’a pas pu être envoyé.');
    } finally {
      setUploading(false);
    }
  };

  const renderInput = () => {
    switch (field.type) {
      case 'text':
      case 'email':
      case 'phone':
      case 'url':
      case 'number':
      case 'address':
        return <input
          type={field.type === 'number' ? 'number' : field.type === 'address' ? 'text' : field.type}
          placeholder={field.placeholder}
          value={value || ''}
          onChange={(e) => onChange(field.id, e.target.value)}
          style={baseStyle}
          required={field.required}
        />;

      case 'date':
      case 'time':
      case 'datetime':
        return <input
          type={field.type === 'datetime' ? 'datetime-local' : field.type}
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
              <option value="">{field.placeholder || 'Sélectionnez une option'}</option>
              {field.options?.map((opt, i) => <option key={i} value={opt.value}>{opt.label}</option>)}
            </select>
            <div style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--color-text-tertiary)' }}>
              <ChevronDown size={16} />
            </div>
          </div>
        );

      case 'radio':
      {
        const radioAccent = safeHex(style.primaryColor, '#4c44cf');
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '4px' }}>
            {field.options?.map((opt, i) => (
              <div
                key={i}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer',
                  padding: '12px 16px', borderRadius: style.borderRadius,
                  background: value === opt.value ? `${radioAccent}14` : 'transparent',
                  border: `1px solid ${value === opt.value ? radioAccent : safeHex(style.borderColor, '#dbe2ea')}`,
                  transition: 'all 0.2s'
                }}
                onClick={() => onChange(field.id, opt.value)}
              >
                <div style={{
                  width: '20px', height: '20px', borderRadius: '50%',
                  border: `1.5px solid ${value === opt.value ? radioAccent : '#cbd5e1'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: value === opt.value ? radioAccent : 'transparent'
                }}>
                  {value === opt.value && <div style={{ width: '8px', height: '8px', background: '#fff', borderRadius: '50%' }} />}
                </div>
                <span style={{ fontSize: '14px', fontWeight: value === opt.value ? 600 : 400, color: '#172033' }}>{opt.label}</span>
              </div>
            ))}
          </div>
        );
      }

      case 'checkbox':
      {
        const checkboxAccent = safeHex(style.primaryColor, '#4c44cf');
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
                    background: checked ? `${checkboxAccent}14` : 'transparent',
                    border: `1px solid ${checked ? checkboxAccent : safeHex(style.borderColor, '#dbe2ea')}`,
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
                    border: `1.5px solid ${checked ? checkboxAccent : '#cbd5e1'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: checked ? checkboxAccent : 'transparent'
                  }}>
                    {checked && <CheckCircle2 size={14} color="#fff" strokeWidth={3} />}
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: checked ? 600 : 400, color: '#172033' }}>{opt.label}</span>
                </div>
              );
            })}
          </div>
        );
      }

      case 'rating':
      case 'scale': {
        const min = field.advanced?.min ?? 1;
        const max = Math.min(field.advanced?.max ?? 5, 10);
        return (
          <div role="group" aria-label={field.label} style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {Array.from({ length: Math.max(1, max - min + 1) }, (_, index) => min + index).map((score) => (
              <button key={score} type="button" aria-pressed={Number(value) === score} onClick={() => onChange(field.id, score)} style={{ minWidth: '44px', minHeight: '44px', borderRadius: safeRadius(style.borderRadius), border: `1px solid ${Number(value) === score ? safeHex(style.primaryColor, '#4c44cf') : '#dbe2ea'}`, background: Number(value) === score ? safeHex(style.primaryColor, '#4c44cf') : '#ffffff', color: Number(value) === score ? readableColor('#ffffff', safeHex(style.primaryColor, '#4c44cf')) : '#172033', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}>{score}</button>
            ))}
          </div>
        );
      }

      case 'file':
      case 'image':
        return (
          <div>
            <input type="file" accept={field.type === 'image' ? 'image/jpeg,image/png,image/gif,image/webp' : field.advanced?.accept || '.pdf,image/jpeg,image/png,image/gif,image/webp'} onChange={(e) => uploadFile(e.target.files?.[0])} style={{ ...baseStyle, padding: '10px' }} required={field.required && !value?.url} />
            {uploading && <p style={{ margin: '6px 0 0', color: '#475569', fontSize: '13px' }}>Envoi du fichier…</p>}
            {value?.name && <p style={{ margin: '6px 0 0', color: '#334155', fontSize: '13px' }}>Fichier ajouté : {value.name}</p>}
            {uploadError && <p role="alert" style={{ margin: '6px 0 0', color: '#b42318', fontSize: '13px' }}>{uploadError}</p>}
          </div>
        );

      case 'signature':
        return <input type="text" value={value || ''} onChange={(e) => onChange(field.id, e.target.value)} placeholder="Saisissez votre nom pour signer" style={baseStyle} required={field.required} />;

      case 'calculation':
        return <output style={{ ...baseStyle, display: 'block', minHeight: '46px' }}>{value ?? field.defaultValue ?? '—'}</output>;

      case 'html':
        return <div style={{ color: '#475569', fontSize: '15px', lineHeight: 1.65 }}>{field.description || field.defaultValue || field.label}</div>;

      case 'section':
        return <h2 style={{ margin: '1rem 0 0', paddingBottom: '8px', borderBottom: `1px solid ${safeHex(style.borderColor, '#e2e8f0')}`, color: readableColor(style.textColor, '#ffffff'), fontSize: '20px', fontWeight: 700 }}>{field.label}</h2>;

      default:
        return <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>Ce type de champ ne peut pas encore recevoir de réponse.</p>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {field.type !== 'section' && field.type !== 'divider' && field.type !== 'html' && (
      <label style={{ display: 'block', width: 'fit-content', maxWidth: '100%', padding: '6px 10px', borderRadius: '7px', background: safeHex(style.primaryColor, '#4c44cf'), fontSize: '13px', fontWeight: 750, color: readableColor('#ffffff', safeHex(style.primaryColor, '#4c44cf')) }}>
        {field.label} {field.required && <span style={{ color: 'var(--color-text-danger)' }}>*</span>}
      </label>
      )}
      {renderInput()}
      {field.description && field.type !== 'html' && <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>{field.description}</p>}
    </div>
  );
};

// â”€â”€â”€ Themes Configuration â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const getThemeStyles = (theme: string, configStyle: any) => {
  const radius = safeRadius(configStyle.borderRadius);
  const accent = safeHex(configStyle.primaryColor, '#4c44cf');
  return {
    bg: safeHex(configStyle.backgroundColor, '#f4f6fb'),
    text: readableColor(configStyle.textColor, '#ffffff'),
    accent,
    accentText: readableColor('#ffffff', accent),
    card: {
      background: '#ffffff',
      border: `1px solid ${safeHex(configStyle.borderColor, '#e2e8f0')}`,
      borderRadius: theme === 'neo' ? '8px' : radius,
      boxShadow: theme === 'minimal' ? 'none' : '0 16px 48px rgba(15, 23, 42, 0.08)',
    },
    button: { borderRadius: theme === 'neo' ? '8px' : radius, fontWeight: 700 },
  };
};

function PublicFormFooter({ backgroundColor }: { backgroundColor: string }) {
  return (
    <footer style={{ width: '100%', maxWidth: '780px', margin: '1.5rem auto 0', padding: '0 1rem', textAlign: 'center', color: readableColor('#64748b', backgroundColor) }}>
      <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.6 }}>
        Votre progression est sauvegardée pour vous permettre de reprendre ce formulaire sur cet appareil. L’organisateur est responsable des questions et de l’utilisation des réponses. En répondant, vous confirmez l’exactitude des informations transmises. Évitez de partager des données sensibles qui ne sont pas demandées.
      </p>
      <p style={{ margin: '10px 0 0', fontSize: '12px', fontWeight: 600 }}>Propulsé par EventFlow</p>
    </footer>
  );
}

function PublicFormHeader({ form, accent, borderColor }: { form: FormConfig; accent: string; borderColor: string }) {
  const intro = form.intro;
  const bannerImage = intro?.images?.[0];
  return (
    <div style={{ width: '100%', marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-start', padding: '0 0 8px 2px' }}>
        <div aria-label="EventFlow Pro" style={{ height: 24, display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 8 }}>
          <img src="/eventflowLogo.svg" alt="" style={{ display: 'block', width: 68, height: 24, objectFit: 'contain' }} />
          <span style={{ color: '#071144', fontSize: 14, lineHeight: '24px', fontWeight: 700 }}>EventFlow Pro</span>
        </div>
      </div>
      <header style={{ width: '100%', background: '#fff', border: `1px solid ${borderColor}`, borderRadius: 16, overflow: 'hidden', boxShadow: '0 10px 30px rgba(15,23,42,.06)' }}>
        <div aria-hidden="true" style={{ position: 'relative', height: 24, overflow: 'hidden', background: `linear-gradient(100deg, ${accent}, ${accent}cc)` }}>
          {bannerImage && <img src={bannerImage} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
        </div>
        <div style={{ padding: '15px 22px 18px' }}>
          <p style={{ margin: 0, color: accent, fontSize: 11, lineHeight: 1.4, fontWeight: 800, letterSpacing: '.1em', textTransform: 'uppercase' }}>{displayText(form.title)}</p>
          <h1 style={{ margin: '5px 0 0', fontSize: 'clamp(1.25rem, 4vw, 1.7rem)', lineHeight: 1.2, fontWeight: 800, color: '#172033' }}>{displayText(intro?.title || form.title)}</h1>
          {intro?.description && <p style={{ margin: '7px 0 0', fontSize: 14, lineHeight: 1.55, color: '#475569', whiteSpace: 'pre-line' }}>{displayText(intro.description)}</p>}
          {intro?.content && <p style={{ margin: '6px 0 0', fontSize: 13, lineHeight: 1.5, color: '#64748b', whiteSpace: 'pre-line' }}>{displayText(intro.content)}</p>}
        </div>
      </header>
    </div>
  );
}

// â”€â”€â”€ Main Public Form â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export default function PublicFormPage() {
  const { formId } = useParams();
  const [formConfig, setFormConfig] = useState<FormConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [respondentToken, setRespondentToken] = useState('');
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [draftSaving, setDraftSaving] = useState(false);

  // Step management: -1 for Intro, 0 for Form
  const [currentStep, setCurrentStep] = useState<number>(-1);

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const response = await fetch(`/api/forms/${formId}`);
        if (!response.ok) throw new Error('Ce formulaire est introuvable ou n’est plus disponible.');
        const data = await response.json();
        if (!data.content || !Array.isArray(data.content.sections)) {
          throw new Error('Ce formulaire ne peut pas être affiché pour le moment.');
        }
        const config = data.content as FormConfig;
        setFormConfig(config);
        if (!config.intro?.show) setCurrentStep(0);

        const storageKey = `eventflow-form-${formId}-respondent`;
        let token = localStorage.getItem(storageKey);
        if (!token) {
          token = crypto.randomUUID();
          localStorage.setItem(storageKey, token);
        }
        setRespondentToken(token);
        const localDraftKey = `eventflow-form-${formId}-draft`;
        const localDraft = localStorage.getItem(localDraftKey);
        let localSavedStep: number | null = null;
        if (localDraft) {
          try {
            const saved = JSON.parse(localDraft);
            if (saved.answers && typeof saved.answers === 'object') setFormData(saved.answers);
            if (Number.isInteger(saved.currentStep)) {
              localSavedStep = saved.currentStep;
              setCurrentStep(saved.currentStep);
            }
          } catch { localStorage.removeItem(localDraftKey); }
        }
        const draftResponse = await fetch(`/api/forms/${formId}/responses?draftToken=${encodeURIComponent(token)}`);
        if (draftResponse.ok) {
          const draft = await draftResponse.json();
          if (draft.answers && typeof draft.answers === 'object') {
            const { _resumeStep, ...savedAnswers } = draft.answers;
            setFormData(previous => ({ ...savedAnswers, ...previous }));
            if (localSavedStep === null && Number.isInteger(_resumeStep)) setCurrentStep(_resumeStep);
            else if (Object.keys(savedAnswers).length) setCurrentStep(config.intro?.show ? 0 : 0);
          }
        }

      } catch (err) {
        console.error(err);
        setLoadError(err instanceof Error ? err.message : 'Impossible de charger ce formulaire.');
      } finally {
        setDraftLoaded(true);
        setLoading(false);
      }
    };
    fetchForm();
  }, [formId]);

  useEffect(() => {
    if (!draftLoaded || !respondentToken || !formConfig || submissionStatus === 'success' || submissionStatus === 'submitting') return;
    const timeout = window.setTimeout(async () => {
      const answers: Record<string, any> = {};
      formConfig.sections.forEach(section => section.fields.forEach(field => {
        if (evaluateFieldLogic(field, formData) && formData[field.id] !== undefined) answers[field.id] = formData[field.id];
      }));
      localStorage.setItem(`eventflow-form-${formId}-draft`, JSON.stringify({ answers, currentStep }));
      setDraftSaving(true);
      try {
        const response = await fetch(`/api/forms/${formId}/responses`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ answers, respondentToken, currentStep, draft: true }),
        });
        if (!response.ok) console.warn('La sauvegarde serveur du brouillon a échoué.');
      } catch (error) {
        console.warn('Brouillon conservé sur cet appareil, sauvegarde serveur indisponible.', error);
      } finally {
        setDraftSaving(false);
      }
    }, 700);
    return () => window.clearTimeout(timeout);
  }, [draftLoaded, respondentToken, formConfig, formData, currentStep, formId, submissionStatus]);

  // Logic Engine
  const shouldShowField = (field: FormField): boolean => evaluateFieldLogic(field, formData);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentSectionIndex = Math.min(Math.max(currentStep, 0), Math.max(0, (formConfig?.sections.length ?? 1) - 1));
    const currentFields = formConfig?.sections[currentSectionIndex]?.fields ?? [];
    const missingFile = currentFields.find((field) => field.required && ['file', 'image'].includes(field.type) && !formData[field.id]?.url);
    if (missingFile) {
      setLoadError(`Ajoutez un fichier pour « ${missingFile.label} » avant de continuer.`);
      setSubmissionStatus('error');
      return;
    }
    setLoadError('');
    const totalSections = formConfig?.sections.length ?? 0;
    if (totalSections > 0 && currentStep < totalSections - 1) {
      setCurrentStep(Math.max(0, currentStep + 1));
      return;
    }
    setSubmissionStatus('submitting');
    try {
      // Only submit answers for fields that are currently visible.
      const answers: Record<string, any> = {};
      formConfig?.sections.forEach((section) => {
        section.fields.forEach((field) => {
          if (evaluateFieldLogic(field, formData)) {
            answers[field.id] = formData[field.id];
          }
        });
      });
      const emailField = formConfig?.sections.flatMap((section) => section.fields).find((field) => field.type === 'email');
      if (emailField && formData[emailField.id]) answers.respondentEmail = formData[emailField.id];

      const response = await fetch(`/api/forms/${formId}/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers, respondentToken }),
      });
      if (response.ok) {
        localStorage.removeItem(`eventflow-form-${formId}-respondent`);
        localStorage.removeItem(`eventflow-form-${formId}-draft`);
        setSubmissionStatus('success');
      }
      else {
        const result = await response.json().catch(() => null);
        setLoadError(result?.error || 'Votre réponse n’a pas pu être envoyée. Réessayez.');
        setSubmissionStatus('error');
      }
    } catch {
      setLoadError('Connexion interrompue. Vérifiez votre connexion puis réessayez.');
      setSubmissionStatus('error');
    }
  };

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-background-tertiary)' }}>
      <Loader2 size={32} color="var(--c-purple-600)" className="animate-spin" />
    </div>
  );

  if (!formConfig) return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '2rem', background: '#f4f6fb', color: '#172033', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: '480px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '24px', marginBottom: '8px' }}>Formulaire indisponible</h1>
        <p style={{ color: '#475569' }}>{loadError || 'Ce formulaire est introuvable ou n’est plus disponible.'}</p>
      </div>
    </main>
  );

  const themeStyles = getThemeStyles(formConfig.theme, formConfig.style);
  const sections = formConfig.sections ?? [];
  const safeStep = Math.min(Math.max(currentStep, 0), Math.max(0, sections.length - 1));
  const currentSection = sections[safeStep];
  const isLastStep = safeStep >= sections.length - 1;
  const visibleFields = currentSection?.fields.filter(field => shouldShowField(field)) ?? [];
  const handleContinue = () => {
    const missingField = visibleFields.find((field) => {
      const value = formData[field.id];
      return field.required && (value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0) || (['file', 'image'].includes(field.type) && !value?.url));
    });
    if (missingField) {
      setLoadError(`Le champ « ${missingField.label} » est obligatoire.`);
      setSubmissionStatus('error');
      return;
    }
    setLoadError('');
    setSubmissionStatus('idle');
    setCurrentStep(safeStep + 1);
  };

  if (submissionStatus === 'success') return (
    <main className="public-form-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 1rem 40px', background: `${themeStyles.accent}12`, color: themeStyles.text, fontFamily: safeFontFamily(formConfig.style.fontFamily) }}>
      <div style={{ maxWidth: '640px', width: '100%' }}>
      <PublicFormHeader form={formConfig} accent={themeStyles.accent} borderColor={safeHex(formConfig.style.borderColor, '#e2e8f0')} />
      <div style={{ ...themeStyles.card, padding: 'clamp(2rem, 6vw, 4rem)', width: '100%', textAlign: 'center', color: themeStyles.text }}>
        <CheckCircle size={64} color="var(--color-text-success)" style={{ margin: '0 auto 2rem' }} />
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: themeStyles.text, marginBottom: '1rem' }}>Réponse envoyée</h1>
        <p style={{ color: '#475569', marginBottom: '2rem', fontSize: '16px' }}>{formConfig.thankYouMessage || 'Merci pour votre réponse.'}</p>
        {formConfig.allowMultiple ? (
          <button onClick={() => {
            const token = crypto.randomUUID();
            localStorage.setItem(`eventflow-form-${formId}-respondent`, token);
            localStorage.removeItem(`eventflow-form-${formId}-draft`);
            setRespondentToken(token);
            setDraftLoaded(true);
            setFormData({});
            setSubmissionStatus('idle');
            setCurrentStep(formConfig.intro?.show ? -1 : 0);
          }} style={{ fontSize: '14px', fontWeight: 700, color: themeStyles.accent, background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
            Envoyer une autre réponse
          </button>
        ) : (
          <p style={{ margin: 0, color: '#64748b', fontSize: '13px' }}>Vous pouvez fermer cette page.</p>
        )}
      </div>
      </div>
      <PublicFormFooter backgroundColor={themeStyles.bg} />
    </main>
  );

  // â”€â”€â”€ Introduction Screen â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (currentStep === -1 && formConfig.intro?.show) {
    return (
      <main className="public-form-page" style={{ minHeight: '100vh', padding: '24px 1rem 40px', background: `${themeStyles.accent}12`, color: themeStyles.text, fontFamily: safeFontFamily(formConfig.style.fontFamily), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
          <PublicFormHeader form={formConfig} accent={themeStyles.accent} borderColor={safeHex(formConfig.style.borderColor, '#e2e8f0')} />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ ...themeStyles.card, overflow: 'hidden', color: themeStyles.text }}
          >
            <div style={{ padding: 'clamp(1.5rem, 5vw, 4rem)' }}>
              <p style={{ margin: '0 0 20px', fontSize: 15, color: '#475569', lineHeight: 1.6 }}>Prenez quelques instants pour répondre aux questions de ce formulaire.</p>
              <button
                onClick={() => setCurrentStep(0)}
                style={{
                  ...themeStyles.button,
                  padding: '16px 40px',
                  background: themeStyles.accent,
                  color: themeStyles.accentText,
                  fontSize: '15px',
                  fontWeight: 800,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)'
                }}
              >
                {formConfig.intro.buttonText || 'Commencer'} <ChevronRight size={18} />
              </button>
            </div>
          </motion.div>
        </div>
        <PublicFormFooter backgroundColor={themeStyles.bg} />
      </main>
    );
  }

  // â”€â”€â”€ Form Screen â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  return (
    <main className="public-form-page" style={{ minHeight: '100vh', padding: '24px 1rem 40px', background: `${themeStyles.accent}12`, color: themeStyles.text, fontFamily: safeFontFamily(formConfig.style.fontFamily) }}>
      <div style={{ maxWidth: '640px', margin: '0 auto' }}>
        <PublicFormHeader form={formConfig} accent={themeStyles.accent} borderColor={safeHex(formConfig.style.borderColor, '#e2e8f0')} />
        <div style={{ ...themeStyles.card, color: themeStyles.text }}>
          <div style={{ padding: 'clamp(1.5rem, 5vw, 3rem)', borderBottom: `1px solid ${safeHex(formConfig.style.borderColor, '#e2e8f0')}` }}>
            {formConfig.showProgress !== false && sections.length > 1 && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 12px', marginBottom: '1rem', borderRadius: '999px', border: `1px solid ${safeHex(formConfig.style.borderColor, '#e2e8f0')}`, fontSize: '12px', fontWeight: 700, letterSpacing: '0.04em', color: '#475569' }}>
                Étape {safeStep + 1} sur {sections.length}
              </div>
            )}
             <h1 style={{ fontSize: 'clamp(1.75rem, 5vw, 2.25rem)', fontWeight: 800, margin: 0, letterSpacing: '-0.04em', color: themeStyles.text }}>
              {formConfig.title}
            </h1>
            {currentSection && (currentSection.title || currentSection.description) ? (
              <>
                {currentSection.title && <h2 style={{ fontSize: '19px', fontWeight: 700, margin: '16px 0 0 0', color: themeStyles.text }}>
                  {currentSection.title}
                </h2>}
                {currentSection.description && (
                  <p style={{ fontSize: '15px', color: '#475569', marginTop: '8px', lineHeight: '1.6' }}>
                    {currentSection.description}
                  </p>
                )}
              </>
            ) : (
              <p style={{ fontSize: '15px', color: '#475569', marginTop: '12px', lineHeight: '1.6' }}>
                Veuillez remplir les informations ci-dessous pour valider votre inscription.
              </p>
            )}
          </div>

          <form className="public-form-fields" onSubmit={handleSubmit} style={{ padding: 'clamp(1rem, 4vw, 1.5rem)', display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', gap: safeSpacing(formConfig.style.spacing), background: `${themeStyles.accent}0b` }}>

            <div role="status" style={{ gridColumn: '1 / -1', marginTop: '-1rem', textAlign: 'right', color: '#64748b', fontSize: '12px' }}>
              {draftSaving ? 'Enregistrement de votre progression…' : 'Votre progression est enregistrée automatiquement sur cet appareil.'}
            </div>

            <AnimatePresence mode="popLayout">
              {visibleFields.map(field => (
                <motion.div
                  key={field.id}
                  data-form-field
                  style={{ gridColumn: `span ${Math.min(12, Math.max(1, field.position?.width || 12))}`, padding: 16, background: '#fff', border: `1px solid ${safeHex(formConfig.style.borderColor, '#e2e8f0')}`, borderLeft: `4px solid ${themeStyles.accent}`, borderRadius: safeRadius(formConfig.style.borderRadius), boxShadow: '0 3px 12px rgba(15,23,42,.035)' }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <RenderFormField
                    field={field}
                    value={formData[field.id]}
                    onChange={(id, val) => { setFormData(prev => ({ ...prev, [id]: val })); setSubmissionStatus('idle'); setLoadError(''); }}
                    theme={formConfig.theme}
                    style={formConfig.style}
                    formId={String(formId)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>

            <div style={{ gridColumn: '1 / -1', marginTop: '1rem', paddingTop: '16px', borderTop: `1px solid ${safeHex(formConfig.style.borderColor, '#e2e8f0')}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 9, color: '#475569', fontSize: 12, fontWeight: 700 }}>
                <span>Progression</span><span>Étape {safeStep + 1} sur {sections.length}</span>
              </div>
              <div role="progressbar" aria-label="Progression du formulaire" aria-valuenow={safeStep + 1} aria-valuemin={0} aria-valuemax={sections.length} style={{ height: 7, marginBottom: 16, overflow: 'hidden', borderRadius: 99, background: `${themeStyles.accent}24` }}>
                <div style={{ width: `${((safeStep + 1) / Math.max(1, sections.length)) * 100}%`, height: '100%', borderRadius: 99, background: themeStyles.accent, transition: 'width .25s ease' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              {safeStep > 0 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep(safeStep - 1)}
                  style={{
                    ...themeStyles.button,
                    padding: '14px 22px',
                    background: 'transparent',
                    color: themeStyles.text,
                    border: `1px solid ${safeHex(formConfig.style.borderColor, '#e2e8f0')}`,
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
                    background: themeStyles.accent,
                    color: themeStyles.accentText, fontSize: '15px', fontWeight: 700,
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
                  onClick={handleContinue}
                  style={{
                    ...themeStyles.button,
                    padding: '16px 28px',
                    background: themeStyles.accent,
                    color: themeStyles.accentText,
                    fontSize: '15px',
                    fontWeight: 700,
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
            </div>
            {submissionStatus === 'error' && (
              <p role="alert" style={{ gridColumn: '1 / -1', margin: 0, color: '#b42318', fontSize: '14px' }}>{loadError}</p>
            )}
          </form>
        </div>

        <PublicFormFooter backgroundColor={themeStyles.bg} />
      </div>
    </main>
  );
}

