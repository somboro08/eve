'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Eye,
  Smartphone,
  Tablet,
  Monitor,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Zap,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import { FormConfig, FormField } from '../types/form-types';
import { evaluateFieldLogic } from '../utils/logic';
import { motion, AnimatePresence } from 'framer-motion';

interface FormPreviewProps {
  form: FormConfig;
  viewport: 'desktop' | 'tablet' | 'mobile';
}

const previewHex = (value: string | undefined, fallback: string) => value && /^#[\da-f]{6}$/i.test(value) ? value : fallback;
const previewText = (value: unknown) => String(value ?? '').replace(/<br\s*\/?\s*>/gi, '\n').replace(/<\/(?:p|div|li|h[1-6])\s*>/gi, '\n').replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#39;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>');
const previewTextColor = (value: string | undefined, background = '#ffffff') => {
  const color = previewHex(value, '#172033').slice(1);
  const bg = previewHex(background, '#ffffff').slice(1);
  const luminance = (hex: string) => {
    const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const a = luminance(color), b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5 ? `#${color}` : (b > 0.45 ? '#172033' : '#ffffff');
};

const RenderPreviewField = ({ field, value, onChange, style }: { field: FormField, value: any, onChange: (fieldId: string, value: any) => void, style: FormConfig['style'] }) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const inputBaseStyle = {
    width: '100%',
    padding: '10px 14px',
    background: previewHex(field.style?.backgroundColor, '#f8fafc'),
    border: `1px solid ${previewHex(field.style?.borderColor || style.borderColor, '#dbe2ea')}`,
    borderRadius: field.style?.borderRadius || style.borderRadius || '12px',
    outline: 'none',
    fontSize: field.style?.fontSize || style.fontSize || '16px',
    color: previewTextColor(field.style?.color || style.textColor, previewHex(field.style?.backgroundColor, '#f8fafc')),
    fontFamily: style.fontFamily,
  };

  const renderInput = () => {
    switch (field.type) {
      case 'text':
      case 'email':
      case 'phone':
      case 'url':
      case 'number':
      case 'address':
        return <input type={field.type === 'address' ? 'text' : field.type} placeholder={field.placeholder || 'Entrez votre texte...'} value={value || ''} onChange={(e) => onChange(field.id, e.target.value)} style={inputBaseStyle} />;
      case 'date':
        return <input type="date" value={value || ''} onChange={(e) => onChange(field.id, e.target.value)} style={inputBaseStyle} />;
      case 'time':
      case 'datetime':
        return <input type={field.type === 'datetime' ? 'datetime-local' : 'time'} value={value || ''} onChange={(e) => onChange(field.id, e.target.value)} style={inputBaseStyle} />;
      case 'textarea':
        return <textarea placeholder={field.placeholder || 'Entrez votre message...'} rows={field.advanced?.rows || 3} value={value || ''} onChange={(e) => onChange(field.id, e.target.value)} style={{ ...inputBaseStyle, resize: 'vertical' }} />;
      case 'select':
        return (
          <div style={{ position: 'relative' }}>
            <select
              style={{ ...inputBaseStyle, appearance: 'none', paddingRight: '30px' }}
              value={value || ''}
              onChange={(e) => onChange(field.id, e.target.value)}
            >
              <option value="">{field.placeholder || 'Sélectionnez une option'}</option>
              {field.options?.map((opt, i) => (
                <option key={i} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--color-text-tertiary)' }}>
              <ChevronRight size={14} style={{ transform: 'rotate(90deg)' }} />
            </div>
          </div>
        );
      case 'radio':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '4px' }}>
            {field.options?.map((opt, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => onChange(field.id, opt.value)}>
                <div style={{ width: '20px', height: '20px', border: `0.5px solid ${value === opt.value ? 'var(--color-border-primary)' : 'var(--color-border-tertiary)'}`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: value === opt.value ? 'var(--color-background-primary)' : 'transparent' }}>
                  {value === opt.value && <div style={{ width: '8px', height: '8px', background: 'var(--c-purple-600)', borderRadius: '50%' }} />}
                </div>
                <span style={{ fontSize: '14px', color: value === opt.value ? 'var(--color-text-primary)' : 'var(--color-text-secondary)' }}>{opt.label}</span>
              </div>
            ))}
          </div>
        );
      case 'checkbox':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '4px' }}>
            {field.options?.map((opt, i) => {
              const checked = Array.isArray(value) && value.includes(opt.value);
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => {
                  const current = Array.isArray(value) ? value : [];
                  const next = checked ? current.filter(v => v !== opt.value) : [...current, opt.value];
                  onChange(field.id, next);
                }}>
                  <div style={{ width: '20px', height: '20px', border: `0.5px solid ${checked ? 'var(--color-border-primary)' : 'var(--color-border-tertiary)'}`, borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: checked ? 'var(--color-background-primary)' : 'transparent' }}>
                    {checked && <Zap size={12} color="var(--c-purple-600)" />}
                  </div>
                  <span style={{ fontSize: '14px', color: checked ? 'var(--color-text-primary)' : 'var(--color-text-secondary)' }}>{opt.label}</span>
                </div>
              );
            })}
          </div>
        );
      case 'divider':
        return <div style={{
          height: '1px',
          background: 'var(--color-border-secondary)',
          width: '100%',
          margin: '2rem 0',
          borderRadius: 'var(--border-radius-md)'
        }} />;
      case 'section':
        return <h3 style={{ fontSize: '18px', fontWeight: 700, color: previewTextColor(style.textColor), borderBottom: `1px solid ${previewHex(style.borderColor, '#e2e8f0')}`, paddingBottom: '10px', marginTop: '2rem', marginBottom: '1rem' }}>{field.label}</h3>;
      case 'file':
      case 'image':
        return (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px',
            background: 'var(--color-background-secondary)',
            border: '0.5px solid var(--color-border-tertiary)',
            borderRadius: 'var(--border-radius-md)',
            margin: '1rem 0'
          }}>
            <input
              type="file"
              style={{ display: 'none' }}
              ref={fileInput}
            />
            <div style={{
              flex: 1,
              minWidth: '200px',
              padding: '8px 12px',
              background: 'var(--color-background-primary)',
              border: '0.5px solid var(--color-border-tertiary)',
              borderRadius: 'var(--border-radius-md)',
              color: 'var(--color-text-secondary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                {field.placeholder || 'Sélectionner un fichier'}
              </span>
              <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginLeft: '8px' }}>
                (cliquer pour sélectionner)
              </span>
            </div>
            <button
              style={{
                padding: '4px 8px',
                background: 'var(--c-purple-600)',
                color: '#ffffff',
                border: 'none',
                borderRadius: 'var(--border-radius-md)',
                fontSize: '10px',
                fontWeight: 500,
                cursor: 'pointer'
              }}
              onClick={() => fileInput.current?.click()}
            >
              <FileText size={12} /> Parcourir
            </button>
          </div>
        );
      case 'signature':
        return <input type="text" placeholder="Saisissez votre nom pour signer" value={value || ''} onChange={(e) => onChange(field.id, e.target.value)} style={inputBaseStyle} />;
      case 'calculation':
        return <output style={{ ...inputBaseStyle, display: 'block' }}>{value ?? field.defaultValue ?? '—'}</output>;
      case 'html':
        return <div style={{ color: '#475569', fontSize: '15px' }}>{field.description || field.defaultValue || field.label}</div>;
      case 'rating':
      case 'scale':
        return <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>{Array.from({ length: 5 }, (_, index) => index + 1).map(score => <button type="button" key={score} onClick={() => onChange(field.id, score)} style={{ minWidth: 40, minHeight: 40, border: `1px solid ${value === score ? previewHex(style.primaryColor, '#4c44cf') : '#dbe2ea'}`, borderRadius: '8px', background: value === score ? previewHex(style.primaryColor, '#4c44cf') : '#fff', color: value === score ? previewTextColor('#ffffff', previewHex(style.primaryColor, '#4c44cf')) : '#172033' }}>{score}</button>)}</div>;
      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {field.type !== 'divider' && field.type !== 'section' && (
        <label style={{ display: 'block', width: 'fit-content', maxWidth: '100%', padding: '6px 10px', borderRadius: '7px', background: previewHex(style.primaryColor, '#4c44cf'), fontSize: '13px', fontWeight: 700, color: previewTextColor('#ffffff', previewHex(style.primaryColor, '#4c44cf')), marginBottom: '4px' }}>
          {field.label} {field.required && <span style={{ color: 'var(--color-text-danger)' }}>*</span>}
        </label>
      )}
      {renderInput()}
      {field.description && field.type !== 'section' && (
        <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>{field.description}</p>
      )}
    </div>
  );
};

export default function FormPreview({ form, viewport }: FormPreviewProps) {
  const [activeStep, setActiveStep] = useState(form.intro.show ? -1 : 0);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [previewSubmitted, setPreviewSubmitted] = useState(false);

  useEffect(() => {
    setActiveStep(form.intro.show ? -1 : 0);
  }, [form.intro.show]);

  const { intro, theme } = form;

  const handleFieldChange = (fieldId: string, value: any) => {
    setFormData(prev => ({ ...prev, [fieldId]: value }));
  };

  const evaluateLogic = (field: FormField) => evaluateFieldLogic(field, formData);

  const getViewportStyle = () => {
    switch (viewport) {
      case 'desktop':
        return { width: '100%', maxWidth: '650px' };
      case 'tablet':
        return { width: '600px', maxWidth: '100%' };
      case 'mobile':
        return { width: '375px', maxWidth: '100%' };
    }
  };

  const currentSection = activeStep === -1 ? null : (form.sections[activeStep] || form.sections[0]);
  const accentColor = previewHex(form.style.primaryColor, '#4c44cf');
  const accentWash = `${accentColor}12`;

  const getThemeBackground = () => '#ffffff';
  const getThemeTextColor = () => previewTextColor(form.style.textColor, '#ffffff');

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Simulation Toolbar */}
      <div style={{ background: 'var(--color-background-primary)', borderBottom: '0.5px solid var(--color-border-tertiary)', padding: '1rem 1.5rem', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', color: 'var(--color-text-info)', fontSize: '12px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <Monitor size={16} style={{ marginRight: '8px' }} />
              Mode aperçu
            </div>

            <div style={{ display: 'flex', background: 'var(--color-background-secondary)', padding: '4px', borderRadius: 'var(--border-radius-md)' }}>
              <button style={{ padding: '8px', borderRadius: '6px', border: 'none', background: viewport === 'desktop' ? 'var(--color-background-primary)' : 'transparent', color: viewport === 'desktop' ? 'var(--color-text-info)' : 'var(--color-text-tertiary)' }}>
                <Monitor size={14} />
              </button>
              <button style={{ padding: '8px', borderRadius: '6px', border: 'none', background: viewport === 'tablet' ? 'var(--color-background-primary)' : 'transparent', color: viewport === 'tablet' ? 'var(--color-text-info)' : 'var(--color-text-tertiary)' }}>
                <Tablet size={14} />
              </button>
              <button style={{ padding: '8px', borderRadius: '6px', border: 'none', background: viewport === 'mobile' ? 'var(--color-background-primary)' : 'transparent', color: viewport === 'mobile' ? 'var(--color-text-info)' : 'var(--color-text-tertiary)' }}>
                <Smartphone size={14} />
              </button>
            </div>
          </div>

          <button
            onClick={() => setFormData({})}
            style={{ padding: '8px', background: 'transparent', border: 'none', color: 'var(--color-text-tertiary)', cursor: 'pointer' }}
            title="Réinitialiser"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Preview Area */}
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: '12px 16px 24px', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', background: accentWash }}>
        <div style={{ ...getViewportStyle(), display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
        <div aria-label="EventFlow Pro" style={{ height: 24, display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 8 }}>
          <img src="/eventflowLogo.svg" alt="" style={{ display: 'block', width: 68, height: 24, objectFit: 'contain' }} />
          <span style={{ color: '#071144', fontSize: 14, lineHeight: '24px', fontWeight: 700 }}>EventFlow Pro</span>
        </div>
        <motion.div
          layout
          style={{ width: '100%', background: getThemeBackground(), color: getThemeTextColor(), fontFamily: form.style.fontFamily, border: `1px solid ${previewHex(form.style.borderColor, '#e2e8f0')}`, borderRadius: form.theme === 'neo' ? '8px' : form.style.borderRadius, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 14px 40px rgba(15,23,42,.08)' }}
        >
          <header style={{ background: '#fff', borderBottom: `1px solid ${previewHex(form.style.borderColor, '#e2e8f0')}` }}>
            <div aria-hidden="true" style={{ position: 'relative', height: 24, overflow: 'hidden', background: `linear-gradient(90deg, ${accentColor}, ${accentColor}bb)` }}>
              {intro.images?.[0] && <img src={intro.images[0]} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
            </div>
            <div style={{ padding: '8px 24px 18px' }}>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: accentColor }}>{previewText(form.title)}</p>
              <h2 style={{ margin: '6px 0 0', fontSize: 21, lineHeight: 1.25, fontWeight: 750, color: previewTextColor(form.style.textColor) }}>{previewText(intro.title || form.title)}</h2>
              {intro.description && <p style={{ margin: '8px 0 0', color: '#475569', fontSize: 14, lineHeight: 1.55, whiteSpace: 'pre-line' }}>{previewText(intro.description)}</p>}
              {intro.content && <p style={{ margin: '7px 0 0', color: '#64748b', fontSize: 13, lineHeight: 1.5, whiteSpace: 'pre-line' }}>{previewText(intro.content)}</p>}
            </div>
          </header>
          {previewSubmitted ? (
            <div style={{ minHeight: 300, padding: 32, display: 'grid', placeContent: 'center', justifyItems: 'center', textAlign: 'center', background: accentWash }}>
              <CheckCircle2 size={52} color={accentColor} />
              <h2 style={{ margin: '16px 0 8px', color: previewTextColor(form.style.textColor), fontSize: 24 }}>Réponse envoyée</h2>
              <p style={{ margin: '0 0 20px', color: '#64748b' }}>{form.thankYouMessage || 'Merci pour votre réponse.'}</p>
              <button type="button" onClick={() => { setPreviewSubmitted(false); setFormData({}); setActiveStep(form.intro.show ? -1 : 0); }} style={{ border: 0, borderRadius: 9, padding: '11px 16px', background: accentColor, color: previewTextColor('#fff', accentColor), fontWeight: 700, cursor: 'pointer' }}>Recommencer l’aperçu</button>
            </div>
          ) : activeStep === -1 ? (
            /* Intro Section */
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}>
                <button
                  onClick={() => setActiveStep(0)}
                  style={{
                    alignSelf: 'flex-start',
                    padding: '12px 32px',
                    background: previewHex(form.style.primaryColor, '#4c44cf'),
                    color: previewTextColor('#ffffff', previewHex(form.style.primaryColor, '#4c44cf')),
                    borderRadius: form.style.borderRadius,
                    fontSize: '14px',
                    fontWeight: 500,
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  {intro.buttonText} <ChevronRight size={16} />
                </button>
              </div>
            </div>
          ) : (
            /* Main Form Sections */
            <>
              <div style={{ padding: '24px 24px 18px', borderBottom: '1px solid var(--color-border-tertiary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                  {form.showProgress && (
                    <div style={{ padding: '6px 12px', background: 'var(--color-background-info)', color: 'var(--color-text-info)', fontSize: '12px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', borderRadius: 'var(--border-radius-md)' }}>
                      Étape {activeStep + 1} sur {form.sections.length}
                    </div>
                  )}
                </div>

                <h1 style={{ fontSize: '28px', fontWeight: 700, color: getThemeTextColor(), margin: 0 }}>
                  {currentSection?.title || "Titre de l'étape"}
                </h1>
                <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', fontWeight: 400, lineHeight: '1.6', margin: '8px 0 0 0' }}>
                  {currentSection?.description || "Description de cette partie du formulaire."}
                </p>
              </div>

              <div style={{ flex: 1, padding: '20px 24px', display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', gap: form.style.spacing || '1rem', background: accentWash }}>
                <AnimatePresence mode="popLayout">
                  {currentSection?.fields.map(field => {
                    const isVisible = evaluateLogic(field);
                    if (!isVisible) return null;

                    return (
                      <motion.div
                        key={field.id}
                        style={{ gridColumn: `span ${Math.min(12, Math.max(1, field.position?.width || 12))}`, background: '#fff', border: `1px solid ${previewHex(form.style.borderColor, '#e2e8f0')}`, borderLeft: `4px solid ${accentColor}`, borderRadius: form.style.borderRadius || 12, padding: 16, boxShadow: '0 3px 12px rgba(15,23,42,.035)' }}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                      >
                        <RenderPreviewField
                          field={field}
                          value={formData[field.id]}
                          onChange={handleFieldChange}
                          style={form.style}
                        />
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              <div style={{ padding: '16px 24px', background: '#fff', borderTop: '1px solid var(--color-border-tertiary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', marginBottom: 12, color: '#475569', fontSize: 12, fontWeight: 650 }}>
                  <span>Progression du formulaire</span><span>Étape {activeStep + 1} sur {form.sections.length}</span>
                </div>
                <div role="progressbar" aria-valuenow={activeStep + 1} aria-valuemin={0} aria-valuemax={form.sections.length} style={{ height: 6, background: `${accentColor}24`, borderRadius: 99, overflow: 'hidden', marginBottom: 14 }}>
                  <div style={{ width: `${((activeStep + 1) / Math.max(1, form.sections.length)) * 100}%`, height: '100%', background: accentColor, borderRadius: 99, transition: 'width .25s ease' }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <button
                  disabled={activeStep === (form.intro.show ? -1 : 0)}
                  onClick={() => setActiveStep(activeStep - 1)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 20px',
                    fontSize: '13px',
                    fontWeight: 500,
                    color: 'var(--color-text-secondary)',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    opacity: activeStep === (form.intro.show ? -1 : 0) ? 0 : 1
                  }}
                >
                  <ChevronLeft size={16} /> Précédent
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (activeStep < form.sections.length - 1) setActiveStep(activeStep + 1);
                    else setPreviewSubmitted(true);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 24px',
                    borderRadius: 'var(--border-radius-md)',
                    fontSize: '14px',
                    fontWeight: 500,
                    background: activeStep === form.sections.length - 1 ? 'var(--c-teal-600)' : 'var(--c-purple-600)',
                    color: '#ffffff',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  {activeStep === form.sections.length - 1 ? 'Valider' : 'Suivant'}
                  <ChevronRight size={16} />
                </button>
                </div>
              </div>
            </>
          )}
        </motion.div>
        </div>
      </div>
    </div>
  );
}
