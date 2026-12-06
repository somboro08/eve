'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import type { FormConfig } from '@/app/formbuilder/types/form-types';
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

/** Page publique d'un sondage : même rendu que les formulaires, sur une seule page. */
export default function PublicSurveyPage() {
  const { surveyId } = useParams<{ surveyId: string }>();
  const [config, setConfig] = useState<FormConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [data, setData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!surveyId) return;
    (async () => {
      try {
        const response = await fetch(`/api/surveys/${surveyId}`);
        if (!response.ok) throw new Error('Ce sondage est introuvable.');
        const survey = await response.json();
        if (survey.status !== 'published') throw new Error('Ce sondage n’est pas disponible pour le moment.');
        setConfig(survey.content);
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : 'Impossible de charger ce sondage.');
      } finally {
        setLoading(false);
      }
    })();
  }, [surveyId]);

  if (loading) {
    return (
      <div className="gf-page" style={{ display: 'grid', placeItems: 'center' }}>
        <Loader2 size={36} className="animate-spin" color="#5B3FD9" aria-label="Chargement" />
      </div>
    );
  }

  if (!config) {
    return (
      <main className="gf-page" style={{ display: 'grid', placeItems: 'center' }}>
        <div className="gf-card" style={{ maxWidth: '30rem', textAlign: 'center' }}>
          <h1 className="gf-section-title">Sondage indisponible</h1>
          <p className="gf-desc" style={{ marginTop: '0.5rem' }}>{loadError || 'Vérifiez le lien ou contactez l’organisateur.'}</p>
        </div>
      </main>
    );
  }

  const sections = config.sections ?? [];
  const visibleBySection = sections.map((s) => s.fields.filter((f) => evaluateFieldLogic(f, data)));

  const handleChange = (id: string, value: any) => {
    setData((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => { const { [id]: _removed, ...rest } = prev; return rest; });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validateFields(visibleBySection.flat(), data);
    setErrors(found);
    const firstId = Object.keys(found)[0];
    if (firstId) {
      document.getElementById(`q-${firstId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setStatus('submitting');
    setSubmitError('');
    try {
      const response = await fetch(`/api/surveys/${surveyId}/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: data }),
      });
      if (!response.ok) throw new Error('Votre réponse n’a pas pu être envoyée. Réessayez.');
      setStatus('success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (config.redirectUrl) window.setTimeout(() => { window.location.href = config.redirectUrl as string; }, 2500);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Erreur lors de l’envoi.');
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <FormPage form={config}>
        <FormBrand />
        <FormHeaderCard form={config} />
        <FormSuccess message={config.thankYouMessage || 'Votre réponse a bien été enregistrée.'} />
        <FormFooter />
      </FormPage>
    );
  }

  return (
    <FormPage form={config}>
      <FormBrand />
      <FormHeaderCard form={config} />
      <form noValidate onSubmit={handleSubmit}>
        {sections.map((section, i) => (
          <div key={section.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {sections.length > 1 && <StepHeader title={section.title} description={section.description} step={i} total={1} />}
            <div className="gf-grid">
              {visibleBySection[i].map((field) => (
                <Question key={field.id} field={field} value={data[field.id]} error={errors[field.id]} onChange={handleChange} />
              ))}
            </div>
          </div>
        ))}
        {status === 'error' && submitError && <p role="alert" className="gf-card gf-error" style={{ margin: 0 }}>{submitError}</p>}
        <FormNav step={0} total={1} isLast canGoBack={false} submitting={status === 'submitting'} showProgress={false} submitLabel="Envoyer" onBack={() => {}} />
      </form>
      <FormFooter />
    </FormPage>
  );
}
