import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, Terminal, ExternalLink, Edit3, CheckCircle, Loader2 } from 'lucide-react';
import { normalizeGeneratedFormConfig } from './formbuilder/utils/ai-form-config';

const ChatGemini = () => {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [createdForm, setCreatedForm] = useState<{ id: string, name: string } | null>(null);

  const handleSend = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setCreatedForm(null);
    setResponse("");

    try {
      const aiRes = await fetch('/api/ai/generate-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: input })
      });

      if (aiRes.status === 401) {
        throw new Error("Connectez-vous pour utiliser la génération IA.");
      }
      if (!aiRes.ok) {
        const payload = await aiRes.json().catch(() => null);
        throw new Error(payload?.error || "La génération IA a échoué.");
      }

      const { text } = await aiRes.json();

      // Nettoyer le JSON (enlever les balises markdown)
      const jsonMatch = typeof text === "string" ? text.match(/\{[\s\S]*\}/) : null;
      if (!jsonMatch) {
        throw new Error("Format JSON non trouvé");
      }

      const formConfig = normalizeGeneratedFormConfig(JSON.parse(jsonMatch[0]));

      // Étape 2: Créer le formulaire via l'API
      const createRes = await fetch('/api/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formConfig.title })
      });

      if (!createRes.ok) throw new Error("Erreur lors de la création initiale");
      const form = await createRes.json();

      // Étape 3: Mettre à jour avec le contenu complet
      const updateRes = await fetch(`/api/forms/${form.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: { ...formConfig, id: form.id } })
      });

      if (!updateRes.ok) throw new Error("Erreur lors de la mise à jour du contenu");

      setResponse(`J'ai créé le formulaire "${formConfig.title}" avec ${formConfig.sections.reduce((acc: number, s: any) => acc + s.fields.length, 0)} champs.`);
      setCreatedForm({ id: form.id, name: formConfig.title });

    } catch (error) {
      console.error("Erreur détaillée:", error);
      setResponse("Erreur : " + (error instanceof Error ? error.message : "Inconnue"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section style={{ padding: '5rem 1.5rem', background: 'var(--color-background-primary)' }}>
      <div style={{ maxWidth: '860px', margin: '0 auto' }}>
        <div style={{ background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-xl)', overflow: 'hidden' }}>

          {/* Header */}
          <div style={{ padding: '1.5rem', borderBottom: '0.5px solid var(--color-border-tertiary)', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 600, color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ display: 'inline-flex', padding: '7px', borderRadius: '8px', background: 'var(--color-background-info)' }}>
                  <Sparkles size={18} color="var(--c-purple-600)" />
                </span>
                EventFlow AI
              </h2>
              <p style={{ margin: '6px 0 0', fontSize: '15px', color: 'var(--color-text-secondary)' }}>
                Générez des formulaires complexes par simple prompt.
              </p>
            </div>
            <span style={{ padding: '4px 10px', background: 'var(--color-background-info)', color: 'var(--color-text-info)', borderRadius: '999px', fontSize: '12px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
              Gemini · EventFlow
            </span>
          </div>

          {/* Response area */}
          <div style={{ padding: '1.5rem', minHeight: '260px', display: 'flex', flexDirection: 'column', justifyContent: 'center', background: 'var(--color-background-tertiary)', gap: '1.25rem' }}>
            {response || createdForm ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', animation: 'fadeIn 0.3s ease' }}>
                <div style={{ background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', padding: '1.25rem', borderRadius: 'var(--border-radius-lg)' }}>
                  <p style={{ margin: 0, fontSize: '16px', lineHeight: 1.7, color: 'var(--color-text-secondary)' }}>
                    {response}
                  </p>

                  {createdForm && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: '12px', marginTop: '1rem' }}>
                      <Link
                        href={`/f/${createdForm.id}`}
                        target="_blank"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px 16px', background: 'var(--c-purple-600)', color: '#ffffff', fontWeight: 500, fontSize: '16px', borderRadius: 'var(--border-radius-md)', textDecoration: 'none' }}
                      >
                        <ExternalLink size={16} />
                        Tester le formulaire
                      </Link>
                      <Link
                        href={`/formbuilder?id=${createdForm.id}`}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px 16px', background: 'var(--color-background-secondary)', color: 'var(--color-text-primary)', border: '0.5px solid var(--color-border-secondary)', fontWeight: 500, fontSize: '16px', borderRadius: 'var(--border-radius-md)', textDecoration: 'none' }}
                      >
                        <Edit3 size={16} />
                        Ouvrir l'éditeur
                      </Link>
                    </div>
                  )}
                </div>

                {createdForm && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center', fontSize: '15px', color: 'var(--color-text-success)' }}>
                    <CheckCircle size={15} />
                    Prêt à l'emploi
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <div style={{ width: '56px', height: '56px', background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: 'var(--color-text-tertiary)' }}>
                  <Terminal size={24} />
                </div>
                <p style={{ margin: 0, color: 'var(--color-text-tertiary)', fontStyle: 'italic', maxWidth: '420px', marginLeft: 'auto', marginRight: 'auto', fontSize: '16px' }}>
                  « Crée un formulaire d'inscription pour un séminaire Tech avec nom, email et choix de l'atelier. »
                </p>
              </div>
            )}

            {loading && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', padding: '1rem 0' }}>
                <Loader2 size={24} color="var(--c-purple-600)" className="animate-spin" />
                <p style={{ margin: 0, color: 'var(--color-text-tertiary)', fontSize: '14px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Génération en cours…
                </p>
              </div>
            )}
          </div>

          {/* Input zone */}
          <div style={{ padding: '1.25rem', borderTop: '0.5px solid var(--color-border-tertiary)', background: 'var(--color-background-primary)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Décrivez votre formulaire…"
                aria-label="Décrivez le formulaire à générer"
                style={{ flex: '1 1 220px', minWidth: 0, padding: '14px 16px', fontSize: '16px', color: 'var(--color-text-primary)', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', outline: 'none' }}
                onFocus={(e) => e.currentTarget.style.borderColor = 'var(--color-border-info)'}
                onBlur={(e) => e.currentTarget.style.borderColor = 'var(--color-border-tertiary)'}
                onKeyDown={(e) => e.key === 'Enter' && !loading && handleSend()}
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                style={{ padding: '14px 24px', background: 'var(--c-purple-600)', color: '#ffffff', border: 'none', borderRadius: 'var(--border-radius-md)', fontWeight: 500, fontSize: '16px', cursor: loading || !input.trim() ? 'not-allowed' : 'pointer', opacity: loading || !input.trim() ? 0.5 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : "Générer"}
              </button>
            </div>
          </div>
        </div>

        <p style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--color-text-tertiary)', fontSize: '13px', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          Propulsé par Google Gemini & EventFlow Engine
        </p>
      </div>
    </section>
  );
};

export default ChatGemini;
