'use client';

import { useRef, useState } from 'react';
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
} from 'lucide-react';
import { FormConfig, FormField } from '../types/form-types';
import { evaluateFieldLogic } from '../utils/logic';
import { motion, AnimatePresence } from 'framer-motion';

interface FormPreviewProps {
  form: FormConfig;
  viewport: 'desktop' | 'tablet' | 'mobile';
}

const RenderPreviewField = ({ field, value, onChange }: { field: FormField, value: any, onChange: (fieldId: string, value: any) => void }) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const inputBaseStyle = {
    width: '100%',
    padding: '10px 14px',
    background: 'var(--color-background-secondary)',
    border: '0.5px solid var(--color-border-tertiary)',
    borderRadius: 'var(--border-radius-md)',
    outline: 'none',
    fontSize: '14px',
    color: 'var(--color-text-primary)'
  };

  const renderInput = () => {
    switch (field.type) {
      case 'text':
      case 'email':
      case 'phone':
      case 'url':
      case 'number':
        return <input type="text" placeholder={field.placeholder || 'Entrez votre texte...'} value={value || ''} onChange={(e) => onChange(field.id, e.target.value)} style={inputBaseStyle} />;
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
        return <h3 style={{ fontSize: '18px', fontWeight: 500, color: 'var(--color-text-primary)', borderBottom: '0.5px solid var(--color-border-tertiary)', paddingBottom: '12px', marginTop: '2rem', marginBottom: '1rem' }}>{field.label}</h3>;
      case 'file':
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
      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {field.type !== 'divider' && field.type !== 'section' && (
        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '4px' }}>
          {field.label} {field.required && <span style={{ color: 'var(--color-text-danger)' }}>*</span>}
        </label>
      )}
      {renderInput()}
      {field.description && field.type !== 'section' && (
        <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>{field.description}</p>
      )}
    </div>
  );
};

export default function FormPreview({ form, viewport }: FormPreviewProps) {
  const [activeStep, setActiveStep] = useState(form.intro.show ? -1 : 0);
  const [formData, setFormData] = useState<Record<string, any>>({});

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
  
  const getThemeBackground = () => {
    switch (theme) {
      case 'glass': return 'var(--color-background-primary)'; // Simplified to flat for now
      case 'neo': return 'var(--color-background-primary)'; // Simplified to flat for now
      case 'minimal': return 'var(--color-background-primary)';
      case 'cyber': return 'var(--color-background-primary)';
      default: return 'var(--color-background-primary)';
    }
  };

  const getThemeTextColor = () => {
    switch (theme) {
      case 'cyber': return "var(--c-pink-600)";
      default: return "var(--color-text-primary)";
    }
  };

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
      <div style={{ flex: 1, overflow: 'auto', padding: '3rem', display: 'flex', justifyContent: 'center', background: 'var(--color-background-tertiary)' }}>
        <motion.div 
          layout
          style={{ ...getViewportStyle(), background: getThemeBackground(), border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-xl)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
        >
          {activeStep === -1 ? (
            /* Intro Section */
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              {intro.images.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: `repeat(${intro.images.length === 1 ? 1 : intro.images.length === 2 ? 2 : 3}, 1fr)`, height: intro.images.length === 1 ? '320px' : intro.images.length === 2 ? '256px' : '384px' }}>
                  {intro.images.map((img, idx) => (
                    <div key={idx} style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
                      <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))}
                </div>
              )}
              
              <div style={{ padding: '3rem', display: 'flex', flexDirection: 'column', gap: '2rem', flex: 1 }}>
                <h1 
                  style={{ fontSize: '32px', fontWeight: 500, color: getThemeTextColor(), margin: 0 }}
                  dangerouslySetInnerHTML={{ __html: intro.title }}
                />
                <div 
                  style={{ fontSize: '18px', color: 'var(--color-text-secondary)', fontWeight: 400, lineHeight: '1.6', margin: 0 }}
                  dangerouslySetInnerHTML={{ __html: intro.description }}
                />

                <div 
                  style={{ fontSize: '15px', color: 'var(--color-text-tertiary)', lineHeight: '1.7', flex: 1 }}
                  dangerouslySetInnerHTML={{ __html: intro.content || '' }}
                />

                <button 
                  onClick={() => setActiveStep(0)}
                  style={{ 
                    alignSelf: 'flex-start',
                    padding: '12px 32px', 
                    background: 'var(--c-purple-600)', 
                    color: '#ffffff', 
                    borderRadius: 'var(--border-radius-md)', 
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
              <div style={{ padding: '3rem 3rem 2rem 3rem', borderBottom: '0.5px solid var(--color-border-tertiary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                  {form.showProgress && (
                    <div style={{ padding: '6px 12px', background: 'var(--color-background-info)', color: 'var(--color-text-info)', fontSize: '12px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', borderRadius: 'var(--border-radius-md)' }}>
                      Étape {activeStep + 1} sur {form.sections.length}
                    </div>
                  )}
                </div>
                
                <h1 style={{ fontSize: '28px', fontWeight: 500, color: getThemeTextColor(), margin: 0 }}>
                  {currentSection?.title || "Titre de l'étape"}
                </h1>
                <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', fontWeight: 400, lineHeight: '1.6', margin: '8px 0 0 0' }}>
                  {currentSection?.description || "Description de cette partie du formulaire."}
                </p>
              </div>

              <div style={{ flex: 1, padding: '3rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <AnimatePresence mode="popLayout">
                  {currentSection?.fields.map(field => {
                    const isVisible = evaluateLogic(field);
                    if (!isVisible) return null;

                    return (
                      <motion.div
                        key={field.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                      >
                        <RenderPreviewField 
                          field={field} 
                          value={formData[field.id]} 
                          onChange={handleFieldChange} 
                        />
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              <div style={{ padding: '2rem 3rem', background: 'var(--color-background-secondary)', borderTop: '0.5px solid var(--color-border-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
                  onClick={() => activeStep < form.sections.length - 1 && setActiveStep(activeStep + 1)}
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
                  {activeStep === form.sections.length - 1 ? 'Soumettre' : 'Continuer'} 
                  <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
