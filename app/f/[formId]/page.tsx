'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Loader2, ChevronRight } from 'lucide-react';
import type { FormConfig, FormField } from '@/app/formbuilder/types/form-types';
import { evaluateFieldLogic } from '@/app/formbuilder/utils/logic';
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
import type { UploadFn } from '@/components/forms/FormFieldInput';

export default function PublicFormPage() {
  const { formId } = useParams();
  const [formConfig, setFormConfig] = useState<FormConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [respondentToken, setRespondentToken] = useState('');
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [draftSaving, setDraftSaving] = useState(false);

  // -1 : introduction, 0+ : étapes du formulaire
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
            setFormData((previous) => ({ ...savedAnswers, ...previous }));
            if (localSavedStep === null && Number.isInteger(_resumeStep)) setCurrentStep(_resumeStep);
            else if (Object.keys(savedAnswers).length) setCurrentStep(0);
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

  // Sauvegarde automatique du brouillon
  useEffect(() => {
    if (!draftLoaded || !respondentToken || !formConfig || submissionStatus === 'success' || submissionStatus === 'submitting') return;
    const timeout = window.setTimeout(async () => {
      const answers: Record<string, any> = {};
      formConfig.sections.forEach((section) => section.fields.forEach((field) => {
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

  const uploadFile: UploadFn = useCallback(async (file, field) => {
    const payload = new FormData();
    payload.append('file', file);
    payload.append('kind', field.type === 'image' ? 'image' : 'file');
    const response = await fetch(`/api/forms/${formId}/responses/files`, { method: 'POST', body: payload });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Le fichier n’a pas pu être envoyé.');
    return { name: file.name, url: result.url };
  }, [formId]);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const changeField = (id: string, value: any) => {
    setFormData((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => {
      if (!prev[id]) return prev;
      const { [id]: _removed, ...rest } = prev;
      return rest;
    });
    setSubmissionStatus('idle');
    setLoadError('');
  };

  if (loading) {
    return (
      <div className="gf-page" style={{ display: 'grid', placeItems: 'center' }}>
        <Loader2 size={36} className="animate-spin" color="#5B3FD9" aria-label="Chargement" />
      </div>
    );
  }

  if (!formConfig) {
    return (
      <main className="gf-page" style={{ display: 'grid', placeItems: 'center' }}>
        <div className="gf-card" style={{ maxWidth: '30rem', textAlign: 'center' }}>
          <h1 className="gf-section-title">Formulaire indisponible</h1>
          <p className="gf-desc" style={{ marginTop: '0.5rem' }}>{loadError || 'Ce formulaire est introuvable ou n’est plus disponible.'}</p>
        </div>
      </main>
    );
  }

  const sections = formConfig.sections ?? [];
  const safeStep = Math.min(Math.max(currentStep, 0), Math.max(0, sections.length - 1));
  const currentSection = sections[safeStep];
  const isLastStep = safeStep >= sections.length - 1;
  const visibleFields: FormField[] = currentSection?.fields.filter((field) => evaluateFieldLogic(field, formData)) ?? [];

  const submitAll = async () => {
    setSubmissionStatus('submitting');
    try {
      const answers: Record<string, any> = {};
      sections.forEach((section) => section.fields.forEach((field) => {
        if (evaluateFieldLogic(field, formData)) answers[field.id] = formData[field.id];
      }));
      const emailField = sections.flatMap((s) => s.fields).find((f) => f.type === 'email');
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
        scrollToTop();
      } else {
        const result = await response.json().catch(() => null);
        setLoadError(result?.error || 'Votre réponse n’a pas pu être envoyée. Réessayez.');
        setSubmissionStatus('error');
      }
    } catch {
      setLoadError('Connexion interrompue. Vérifiez votre connexion puis réessayez.');
      setSubmissionStatus('error');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validateFields(visibleFields, formData);
    setErrors(found);
    const firstId = Object.keys(found)[0];
    if (firstId) {
      setLoadError('');
      document.getElementById(`q-${firstId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      document.getElementById(`q-${firstId}`)?.focus({ preventScroll: true });
      return;
    }
    setLoadError('');
    if (!isLastStep) {
      setCurrentStep(safeStep + 1);
      scrollToTop();
      return;
    }
    void submitAll();
  };

  const restart = () => {
    const token = crypto.randomUUID();
    localStorage.setItem(`eventflow-form-${formId}-respondent`, token);
    localStorage.removeItem(`eventflow-form-${formId}-draft`);
    setRespondentToken(token);
    setDraftLoaded(true);
    setFormData({});
    setErrors({});
    setSubmissionStatus('idle');
    setCurrentStep(formConfig.intro?.show ? -1 : 0);
  };

  if (submissionStatus === 'success') {
    return (
      <FormPage form={formConfig}>
        <FormBrand />
        <FormHeaderCard form={formConfig} />
        <FormSuccess message={formConfig.thankYouMessage} onAgain={formConfig.allowMultiple ? restart : undefined} />
        <FormFooter />
      </FormPage>
    );
  }

  if (currentStep === -1 && formConfig.intro?.show) {
    return (
      <FormPage form={formConfig}>
        <FormBrand />
        <FormHeaderCard form={formConfig} />
        <div className="gf-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
          <p className="gf-desc">Prenez quelques instants pour répondre aux questions de ce formulaire.</p>
          <button type="button" className="gf-btn gf-btn--primary" onClick={() => { setCurrentStep(0); scrollToTop(); }}>
            {formConfig.intro.buttonText || 'Commencer'} <ChevronRight size={20} aria-hidden />
          </button>
        </div>
        <FormFooter />
      </FormPage>
    );
  }

  return (
    <FormPage form={formConfig}>
      <FormBrand />
      {safeStep === 0 && <FormHeaderCard form={formConfig} />}
      <form noValidate onSubmit={handleSubmit}>
        <StepHeader
          title={currentSection?.title}
          description={currentSection?.description}
          step={safeStep}
          total={sections.length}
        />
        <div className="gf-grid">
          {visibleFields.map((field) => (
            <Question
              key={field.id}
              field={field}
              value={formData[field.id]}
              error={errors[field.id]}
              onChange={changeField}
              onUpload={uploadFile}
            />
          ))}
        </div>

        {submissionStatus === 'error' && loadError && (
          <p role="alert" className="gf-card gf-error" style={{ margin: 0 }}>{loadError}</p>
        )}

        <FormNav
          step={safeStep}
          total={sections.length}
          isLast={isLastStep}
          canGoBack={safeStep > 0}
          submitting={submissionStatus === 'submitting'}
          showProgress={formConfig.showProgress !== false}
          submitLabel="Envoyer"
          onBack={() => { setCurrentStep(safeStep - 1); scrollToTop(); }}
        />
        <p role="status" className="gf-status">
          {draftSaving ? 'Enregistrement…' : 'Votre progression est enregistrée automatiquement sur cet appareil.'}
        </p>
      </form>
      <FormFooter />
    </FormPage>
  );
}
