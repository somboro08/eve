'use client';

import { useEffect, useState } from 'react';
import { Monitor, RefreshCw, Smartphone, Tablet } from 'lucide-react';
import type { FormConfig } from '../types/form-types';
import { evaluateFieldLogic } from '../utils/logic';
import {
  FormBrand,
  FormFooter,
  FormHeaderCard,
  FormNav,
  FormPage,
  FormSuccess,
  Question,
  StepHeader,
} from '@/components/forms/FormParts';
import { validateFields } from '@/components/forms/form-utils';
import { ChevronRight } from 'lucide-react';

type Viewport = 'desktop' | 'tablet' | 'mobile';

interface FormPreviewProps {
  form: FormConfig;
  viewport?: Viewport;
}

const VIEWPORTS: { id: Viewport; label: string; icon: typeof Monitor; width: string }[] = [
  { id: 'desktop', label: 'Ordinateur', icon: Monitor, width: '100%' },
  { id: 'tablet', label: 'Tablette', icon: Tablet, width: '768px' },
  { id: 'mobile', label: 'Mobile', icon: Smartphone, width: '390px' },
];

/** Aperçu fidèle : exactement le même rendu que la page publique /f/[formId]. */
export default function FormPreview({ form, viewport: initialViewport = 'desktop' }: FormPreviewProps) {
  const [viewport, setViewport] = useState<Viewport>(initialViewport);
  const [step, setStep] = useState(form.intro.show ? -1 : 0);
  const [data, setData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  useEffect(() => {
    setStep(form.intro.show ? -1 : 0);
  }, [form.intro.show]);

  const sections = form.sections;
  const safeStep = Math.min(Math.max(step, 0), Math.max(0, sections.length - 1));
  const section = sections[safeStep];
  const isLast = safeStep >= sections.length - 1;
  const visible = section?.fields.filter((f) => evaluateFieldLogic(f, data)) ?? [];

  const reset = () => {
    setData({});
    setErrors({});
    setDone(false);
    setStep(form.intro.show ? -1 : 0);
  };

  const next = () => {
    const found = validateFields(visible, data);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (isLast) setDone(true);
    else setStep(safeStep + 1);
  };

  const width = VIEWPORTS.find((v) => v.id === viewport)?.width ?? '100%';

  return (
    <div className="fb-preview">
      <div className="fb-preview__bar">
        <div className="fb-segmented" role="tablist" aria-label="Taille d’affichage">
          {VIEWPORTS.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" role="tab" aria-selected={viewport === id} aria-label={label} title={label} onClick={() => setViewport(id)}>
              <Icon size={20} aria-hidden />
              <span className="fb-hide-sm">{label}</span>
            </button>
          ))}
        </div>
        <button type="button" className="fb-iconbtn" onClick={reset} title="Réinitialiser l’aperçu" aria-label="Réinitialiser l’aperçu">
          <RefreshCw size={20} aria-hidden />
        </button>
      </div>

      <div className="fb-preview__stage">
        <div className="fb-preview__frame" style={{ width, maxWidth: '100%' }}>
          <FormPage form={form} embedded>
            <FormBrand />
            {done ? (
              <>
                <FormHeaderCard form={form} />
                <FormSuccess message={form.thankYouMessage} onAgain={reset} />
              </>
            ) : step === -1 && form.intro.show ? (
              <>
                <FormHeaderCard form={form} />
                <div className="gf-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
                  <p className="gf-desc">Prenez quelques instants pour répondre aux questions de ce formulaire.</p>
                  <button type="button" className="gf-btn gf-btn--primary" onClick={() => setStep(0)}>
                    {form.intro.buttonText || 'Commencer'} <ChevronRight size={20} aria-hidden />
                  </button>
                </div>
              </>
            ) : (
              <form noValidate onSubmit={(e) => { e.preventDefault(); next(); }}>
                {safeStep === 0 && <FormHeaderCard form={form} />}
                <StepHeader title={section?.title} description={section?.description} step={safeStep} total={sections.length} />
                <div className="gf-grid">
                  {visible.map((field) => (
                    <Question
                      key={field.id}
                      field={field}
                      value={data[field.id]}
                      error={errors[field.id]}
                      onChange={(id, value) => {
                        setData((p) => ({ ...p, [id]: value }));
                        setErrors((p) => { const { [id]: _x, ...rest } = p; return rest; });
                      }}
                    />
                  ))}
                  {visible.length === 0 && (
                    <p className="gf-card gf-desc gf-col">Cette étape ne contient pas encore de question.</p>
                  )}
                </div>
                <FormNav
                  step={safeStep}
                  total={sections.length}
                  isLast={isLast}
                  canGoBack={safeStep > 0}
                  showProgress={form.showProgress !== false}
                  onBack={() => setStep(safeStep - 1)}
                />
              </form>
            )}
            <FormFooter />
          </FormPage>
        </div>
      </div>
    </div>
  );
}
