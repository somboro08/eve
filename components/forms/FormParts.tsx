'use client';

import { useId } from 'react';
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, Loader2, Send } from 'lucide-react';
import type { FormConfig, FormField } from '@/app/formbuilder/types/form-types';
import FormFieldInput, { type UploadFn } from './FormFieldInput';
import { displayText, formVars } from './form-utils';

/** Conteneur d'une page de formulaire (fond teinté, colonne centrée). */
export function FormPage({ form, embedded, children }: { form: FormConfig; embedded?: boolean; children: React.ReactNode }) {
  return (
    <main className={`gf-page${embedded ? ' gf-page--embedded' : ''}`} style={formVars(form.style)}>
      <div className="gf-wrap">{children}</div>
    </main>
  );
}

export function FormBrand() {
  return (
    <div className="gf-brand" aria-label="EventFlow Pro">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/eventflowLogo.svg" alt="" width={68} height={24} />
      <span>EventFlow Pro</span>
    </div>
  );
}

/** Carte d'en-tête : bandeau de couleur (ou image), titre et description. */
export function FormHeaderCard({ form }: { form: FormConfig }) {
  const intro = form.intro;
  const banner = intro?.images?.[0];
  return (
    <header className="gf-card gf-card--header">
      <div className={`gf-bar${banner ? ' gf-bar--image' : ''}`} aria-hidden>
        {banner && /* eslint-disable-next-line @next/next/no-img-element */ <img src={banner} alt="" />}
      </div>
      <div className="gf-card__body">
        <h1 className="gf-title">{displayText(intro?.title || form.title)}</h1>
        {(intro?.description || (form as any).description) && <p className="gf-desc">{displayText(intro?.description || (form as any).description)}</p>}
        {intro?.content && <p className="gf-desc">{displayText(intro.content)}</p>}
      </div>
    </header>
  );
}

export function StepHeader({ title, description, step, total }: { title?: string; description?: string; step: number; total: number }) {
  if (!title && !description && total <= 1) return null;
  return (
    <section className="gf-card gf-card--step">
      {total > 1 && <p className="gf-eyebrow">Étape {step + 1} sur {total}</p>}
      {title && <h2 className="gf-section-title">{displayText(title)}</h2>}
      {description && <p className="gf-desc">{displayText(description)}</p>}
    </section>
  );
}

interface QuestionProps {
  field: FormField;
  value: any;
  error?: string;
  onChange: (fieldId: string, value: any) => void;
  onUpload?: UploadFn;
}

/** Une question = une carte. Même rendu dans l'aperçu et sur la page publique. */
export function Question({ field, value, error, onChange, onUpload }: QuestionProps) {
  const uid = useId();
  const inputId = `q-${field.id}`;
  const labelId = `${uid}-label`;
  const helpId = `${uid}-help`;
  const errorId = `${uid}-error`;
  const span = Math.min(12, Math.max(1, field.position?.width || 12));
  const style = { ['--span' as string]: span } as React.CSSProperties;

  if (field.type === 'divider') return <hr className="gf-divider gf-col" style={style} />;

  if (field.type === 'section') {
    return (
      <section className="gf-card gf-card--step gf-col" style={style}>
        <h2 className="gf-section-title">{displayText(field.label)}</h2>
        {field.description && <p className="gf-desc">{displayText(field.description)}</p>}
      </section>
    );
  }

  if (field.type === 'html') {
    return <div className="gf-richtext gf-col" style={style}>{displayText(field.description || field.defaultValue || field.label)}</div>;
  }

  const groupLike = ['radio', 'checkbox', 'rating', 'scale'].includes(field.type);
  const describedBy = [field.description ? helpId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined;
  const LabelTag = groupLike ? 'div' : 'label';

  return (
    <div className={`gf-card gf-question gf-col${error ? ' gf-question--error' : ''}`} style={style}>
      <LabelTag id={labelId} className="gf-label" {...(groupLike ? {} : { htmlFor: inputId })}>
        {displayText(field.label)}
        {field.required && <span className="gf-required" aria-hidden> *</span>}
        {field.required && <span className="gf-sr"> (obligatoire)</span>}
      </LabelTag>
      {field.description && <p id={helpId} className="gf-help">{displayText(field.description)}</p>}
      <div className="gf-answer" id={groupLike ? inputId : undefined} tabIndex={groupLike ? -1 : undefined}>
        <FormFieldInput field={field} value={value} onChange={onChange} inputId={inputId} labelId={labelId} invalid={!!error} describedBy={describedBy} onUpload={onUpload} />
      </div>
      {error && (
        <p id={errorId} role="alert" className="gf-error"><AlertCircle size={18} aria-hidden /> {error}</p>
      )}
    </div>
  );
}

interface NavProps {
  step: number;
  total: number;
  isLast: boolean;
  canGoBack: boolean;
  submitting?: boolean;
  showProgress?: boolean;
  submitLabel?: string;
  onBack: () => void;
  /** Si fourni, « Suivant »/« Envoyer » ne soumet pas le <form> : l'appelant gère le clic. */
  onNext?: () => void;
}

export function FormNav({ step, total, isLast, canGoBack, submitting, showProgress = true, submitLabel = 'Envoyer', onBack, onNext }: NavProps) {
  const pct = Math.round(((step + 1) / Math.max(1, total)) * 100);
  return (
    <div className="gf-nav">
      {showProgress && total > 1 && (
        <div className="gf-nav__progress">
          <div role="progressbar" aria-label="Progression du formulaire" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="gf-progress"><i style={{ width: `${pct}%` }} /></div>
          <span>{pct} %</span>
        </div>
      )}
      <div className="gf-nav__buttons">
        {canGoBack ? (
          <button type="button" className="gf-btn gf-btn--ghost" onClick={onBack}><ChevronLeft size={20} aria-hidden /> Précédent</button>
        ) : <span />}
        <button type={onNext ? 'button' : 'submit'} onClick={onNext} disabled={submitting} className="gf-btn gf-btn--primary">
          {submitting ? <Loader2 size={20} className="animate-spin" aria-hidden /> : isLast ? <Send size={18} aria-hidden /> : null}
          {submitting ? 'Envoi en cours…' : isLast ? submitLabel : 'Suivant'}
          {!isLast && !submitting && <ChevronRight size={20} aria-hidden />}
        </button>
      </div>
    </div>
  );
}

export function FormSuccess({ message, onAgain }: { message?: string; onAgain?: () => void }) {
  return (
    <section className="gf-card gf-success" role="status">
      <CheckCircle2 size={56} aria-hidden />
      <h2 className="gf-section-title">Réponse envoyée</h2>
      <p className="gf-desc">{displayText(message || 'Merci pour votre réponse.')}</p>
      {onAgain ? (
        <button type="button" className="gf-btn gf-btn--ghost" onClick={onAgain}>Envoyer une autre réponse</button>
      ) : (
        <p className="gf-help">Vous pouvez fermer cette page.</p>
      )}
    </section>
  );
}

export function FormFooter({ note }: { note?: string }) {
  return (
    <footer className="gf-footer">
      {note && <p>{note}</p>}
      <p>
        L’organisateur est responsable des questions et de l’usage des réponses. Ne partagez pas de données sensibles qui ne sont pas demandées.
      </p>
      <p><strong>Propulsé par EventFlow</strong></p>
    </footer>
  );
}
