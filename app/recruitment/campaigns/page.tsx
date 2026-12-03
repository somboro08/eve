'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, BriefcaseBusiness, FileText, Plus, Search, Users } from 'lucide-react';

type Campaign = {
  id: string; title: string; description: string | null; status: string; createdAt: string; formId: string | null;
  _count: { candidatures: number };
  collectionForms?: { form: { id: string; name: string; _count?: { responses: number } } }[];
};

const statuses = ['ALL', 'DRAFT', 'ACTIVE', 'CLOSED'];
const statusText: Record<string, string> = { DRAFT: 'Brouillon', ACTIVE: 'En recrutement', CLOSED: 'Clôturée' };

export default function RecruitmentCampaignsPage() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('ALL');

  useEffect(() => {
    fetch('/api/recruitment/campaigns', { cache: 'no-store' }).then(async (res) => {
      if (!res.ok) throw new Error('Chargement impossible');
      setCampaigns(await res.json());
    }).catch(() => setCampaigns([])).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => campaigns.filter((campaign) =>
    (status === 'ALL' || campaign.status === status) &&
    `${campaign.title} ${campaign.description || ''}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())
  ), [campaigns, query, status]);
  const active = campaigns.filter((campaign) => campaign.status === 'ACTIVE').length;
  const applicants = campaigns.reduce((sum, campaign) => sum + campaign._count.candidatures, 0);

  return <main className="min-h-screen bg-slate-50 text-slate-900">
    <div className="mx-auto max-w-7xl space-y-6 px-5 py-7 md:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
        <div className="flex items-start gap-3"><span className="mt-1 rounded-xl bg-indigo-50 p-2.5 text-indigo-700"><BriefcaseBusiness className="h-5 w-5"/></span><div><p className="text-xs font-bold uppercase tracking-[.16em] text-indigo-700">Espace recrutement</p><h1 className="mt-1 text-2xl font-bold tracking-tight">Campagnes</h1><p className="mt-1 text-sm text-slate-500">Publiez vos postes, suivez les candidatures et gérez les étapes de sélection.</p></div></div>
        <button onClick={() => router.push('/recruitment/campaigns/new')} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"><Plus className="h-4 w-4"/>Nouvelle campagne</button>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        {[{ label: 'Campagnes au total', value: campaigns.length }, { label: 'En recrutement', value: active }, { label: 'Candidatures reçues', value: applicants }].map((item) => <article key={item.label} className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm"><p className="text-sm font-medium text-slate-500">{item.label}</p><p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">{loading ? '—' : item.value}</p></article>)}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div><h2 className="font-bold">Toutes les campagnes</h2><p className="mt-0.5 text-sm text-slate-500">{filtered.length} résultat{filtered.length === 1 ? '' : 's'}</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher…" className="w-56 rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"/></label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-400">{statuses.map((s) => <option key={s} value={s}>{s === 'ALL' ? 'Tous les statuts' : statusText[s]}</option>)}</select>
          </div>
        </div>
        {loading ? <div className="px-5 py-12 text-center text-sm text-slate-500">Chargement des campagnes…</div> : filtered.length === 0 ? <div className="px-5 py-14 text-center"><BriefcaseBusiness className="mx-auto h-9 w-9 text-slate-300"/><h3 className="mt-3 font-semibold text-slate-900">{campaigns.length ? 'Aucun résultat' : 'Aucune campagne pour le moment'}</h3><p className="mt-1 text-sm text-slate-500">Créez une campagne pour organiser votre prochain recrutement.</p>{!campaigns.length && <button onClick={() => router.push('/recruitment/campaigns/new')} className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Créer une campagne</button>}</div> : <div className="divide-y divide-slate-100">
          {filtered.map((campaign) => {
            const forms = campaign.collectionForms?.length ? campaign.collectionForms : campaign.formId ? [{ form: { id: campaign.formId, name: 'Formulaire de candidature' } }] : [];
            return <article key={campaign.id} className="grid gap-4 px-5 py-4 transition-colors hover:bg-slate-50/80 md:grid-cols-[minmax(0,1.6fr)_150px_150px_auto] md:items-center">
              <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="truncate font-semibold text-slate-900">{campaign.title}</h3><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${campaign.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : campaign.status === 'CLOSED' ? 'bg-slate-100 text-slate-600' : 'bg-amber-50 text-amber-700'}`}>{statusText[campaign.status] || campaign.status}</span></div><p className="mt-1 line-clamp-1 text-sm text-slate-500">{campaign.description || 'Aucune description'}</p><div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500"><FileText className="h-3.5 w-3.5"/>{forms.length} formulaire{forms.length === 1 ? '' : 's'} associé{forms.length === 1 ? '' : 's'}</div></div>
              <div className="flex items-center gap-2 text-sm text-slate-600"><Users className="h-4 w-4 text-slate-400"/><span className="font-semibold text-slate-900">{campaign._count.candidatures}</span>candidatures</div>
              <div className="text-sm text-slate-500">Créée le {new Date(campaign.createdAt).toLocaleDateString('fr-FR')}</div>
              <div className="flex flex-wrap gap-2"><Link href={`/recruitment/campaigns/${campaign.id}/dashboard`} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700">Ouvrir<ArrowUpRight className="h-3.5 w-3.5"/></Link>{forms[0] && <Link href={`/forms/${forms[0].form.id}/dashboard`} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-white">Réponses</Link>}</div>
            </article>;
          })}
        </div>}
      </section>
    </div>
  </main>;
}
