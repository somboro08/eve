'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BarChart3, ExternalLink, FilePlus2, FileText, Loader2, Plus, Search } from 'lucide-react';

type Collection = { id: string; label: string | null; purpose: string; form: { id: string; name: string; status: string; _count?: { responses: number } } };
const PURPOSES = [
  { id: 'APPLICATION', label: 'Candidature' },
  { id: 'SCREENING', label: 'Présélection' },
  { id: 'ASSESSMENT', label: 'Évaluation complémentaire' },
  { id: 'FOLLOW_UP', label: 'Suivi / bilan' },
  { id: 'OTHER', label: 'Autre collecte' },
];

export default function CollectionFormsPanel({ kind, opportunityId }: { kind: 'campaign' | 'program'; opportunityId: string }) {
  const router = useRouter();
  const endpoint = `/api/${kind === 'campaign' ? 'recruitment/campaigns' : 'programs'}/${opportunityId}/forms`;
  const [collections, setCollections] = useState<Collection[]>([]);
  const [forms, setForms] = useState<{ id: string; name: string; status: string }[]>([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('');
  const [purpose, setPurpose] = useState('APPLICATION');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [linkedRes, formsRes] = await Promise.all([fetch(endpoint, { cache: 'no-store' }), fetch('/api/forms', { cache: 'no-store' })]);
      if (!linkedRes.ok || !formsRes.ok) throw new Error('Impossible de charger les formulaires.');
      const [linked, owned] = await Promise.all([linkedRes.json(), formsRes.json()]);
      setCollections(linked);
      setForms(owned);
      setSelected((current) => current || owned[0]?.id || '');
    } catch (e) { setError(e instanceof Error ? e.message : 'Erreur de chargement.'); }
    finally { setLoading(false); }
  }, [endpoint]);

  useEffect(() => { void reload(); }, [reload]);

  const availableForms = useMemo(() => forms.filter((form) => form.name.toLowerCase().includes(query.toLowerCase()) && !collections.some((item) => item.form.id === form.id)), [forms, collections, query]);

  async function attach(formId = selected) {
    if (!formId) return;
    setSaving(true); setError('');
    try {
      const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ formId, purpose }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Le formulaire n’a pas pu être rattaché.');
      await reload();
    } catch (e) { setError(e instanceof Error ? e.message : 'Erreur lors du rattachement.'); }
    finally { setSaving(false); }
  }

  async function createForm() {
    setSaving(true); setError('');
    try {
      const response = await fetch('/api/forms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: `Nouvelle collecte — ${kind === 'campaign' ? 'recrutement' : 'programme'}` }) });
      const form = await response.json();
      if (!response.ok) throw new Error(form.error || 'Le formulaire n’a pas pu être créé.');
      const attachRes = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ formId: form.id, purpose }) });
      if (!attachRes.ok) throw new Error('Le formulaire existe, mais son rattachement a échoué.');
      router.push(`/formbuilder?id=${form.id}`);
    } catch (e) { setError(e instanceof Error ? e.message : 'Erreur de création.'); setSaving(false); }
  }

  return <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
      <div><h2 className="text-base font-bold text-slate-900">Formulaires et collectes</h2><p className="mt-1 text-sm text-slate-500">Associez plusieurs formulaires et consultez leurs résultats séparément.</p></div>
      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">{collections.length} collecte{collections.length === 1 ? '' : 's'}</span>
    </div>
    <div className="space-y-3 p-5">
      {loading ? <div className="flex items-center gap-2 py-3 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin"/>Chargement…</div> : collections.length === 0 ? <div className="rounded-xl border border-dashed border-slate-200 px-4 py-5 text-sm text-slate-500">Aucun formulaire associé pour le moment.</div> : collections.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3"><span className="rounded-lg bg-slate-100 p-2 text-slate-600"><FileText className="h-4 w-4"/></span><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-900">{item.label || item.form.name}</p><p className="mt-0.5 text-xs text-slate-500">{PURPOSES.find((p) => p.id === item.purpose)?.label || item.purpose} · {item.form._count?.responses ?? 0} réponses · {item.form.status === 'published' ? 'Publié' : 'Brouillon'}</p></div></div>
        <div className="flex items-center gap-2"><Link href={`/forms/${item.form.id}/dashboard`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"><BarChart3 className="h-3.5 w-3.5"/>Réponses</Link><Link href={`/formbuilder?id=${item.form.id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"><ExternalLink className="h-3.5 w-3.5"/>Éditer</Link></div>
      </div>)}
      <div className="grid gap-2 pt-1 md:grid-cols-[minmax(180px,1fr)_190px_auto_auto]">
        <label className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un formulaire…" className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"/></label>
        <select value={purpose} onChange={(e) => setPurpose(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400">{PURPOSES.map((p) => <option value={p.id} key={p.id}>{p.label}</option>)}</select>
        <select value={selected} onChange={(e) => setSelected(e.target.value)} className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400"><option value="">Choisir un formulaire</option>{availableForms.map((form) => <option key={form.id} value={form.id}>{form.name}</option>)}</select>
        <div className="flex gap-2"><button onClick={() => void attach()} disabled={!selected || saving} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"><Plus className="h-4 w-4"/>Associer</button><button onClick={() => void createForm()} disabled={saving} title="Créer un formulaire dans le Form Builder" className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"><FilePlus2 className="h-4 w-4"/><span className="hidden lg:inline">Créer</span></button></div>
      </div>
      {availableForms.length === 0 && query && <p className="text-xs text-slate-500">Aucun formulaire libre ne correspond. Vous pouvez en créer un avec le bouton « Créer ».</p>}
      {error && <p role="alert" className="text-sm font-medium text-rose-700">{error}</p>}
    </div>
  </section>;
}
