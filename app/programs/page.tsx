'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, BarChart3, CalendarDays, FileText, Lightbulb, Plus, Search, Settings2, Target, Trophy, Users } from 'lucide-react';
import { getPrograms, getProgramStats } from './actions';
import { ProgramType } from '@prisma/client';

type Program = any;
const statusLabels: Record<string, string> = { DRAFT: 'Brouillon', PUBLISHED: 'Publié', IN_PROGRESS: 'En cours', CLOSED: 'Clôturé', ARCHIVED: 'Archivé' };
const typeLabels: Record<string, string> = { CALL_FOR_APPLICATIONS: 'Appel à candidatures', CALL_FOR_PROJECTS: 'Appel à projets', COMPETITION: 'Concours', INCUBATION_ACCELERATION: 'Incubation / accélération', CERTIFICATION: 'Certification', SCHOLARSHIP: 'Bourse', AWARD_PRIZE: 'Prix / distinction' };

export default function ProgramsDashboard() {
  const router = useRouter();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    Promise.all([getPrograms(), getProgramStats()]).then(([items, summary]) => { setPrograms(items); setStats(summary); }).catch((error) => console.error('Chargement des programmes impossible', error)).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => programs.filter((program) =>
    (typeFilter === 'ALL' || program.type === typeFilter) &&
    (statusFilter === 'ALL' || program.status === statusFilter) &&
    `${program.title} ${program.description || ''}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())
  ), [programs, query, typeFilter, statusFilter]);

  return <main className="min-h-screen bg-slate-50 text-slate-900"><div className="mx-auto max-w-7xl space-y-6 px-5 py-7 md:px-8">
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
      <div className="flex items-start gap-3"><span className="mt-1 rounded-xl bg-blue-50 p-2.5 text-blue-700"><Lightbulb className="h-5 w-5"/></span><div><p className="text-xs font-bold uppercase tracking-[.16em] text-blue-700">Innovation & accompagnement</p><h1 className="mt-1 text-2xl font-bold tracking-tight">Programmes</h1><p className="mt-1 text-sm text-slate-500">Gérez vos concours, appels à projets, bourses et programmes d’accompagnement.</p></div></div>
      <button onClick={() => router.push('/programs/new')} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"><Plus className="h-4 w-4"/>Créer un programme</button>
    </header>

    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[{ label: 'Programmes', value: stats?.totalPrograms ?? 0, icon: Target }, { label: 'En cours / publiés', value: stats?.activePrograms ?? 0, icon: Lightbulb }, { label: 'Candidatures', value: stats?.totalApplications ?? 0, icon: Users }, { label: 'Candidatures traitées', value: `${stats?.completionRate ?? 0}%`, icon: BarChart3 }].map((item) => <article key={item.label} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm"><span className="rounded-lg bg-slate-100 p-2.5 text-slate-600"><item.icon className="h-4 w-4"/></span><div><p className="text-sm font-medium text-slate-500">{item.label}</p><p className="mt-1 text-xl font-bold tabular-nums text-slate-900">{loading ? '—' : item.value}</p></div></article>)}
    </section>

    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4"><div><h2 className="font-bold">Tous les programmes</h2><p className="mt-0.5 text-sm text-slate-500">{filtered.length} résultat{filtered.length === 1 ? '' : 's'}</p></div><div className="flex flex-wrap items-center gap-2"><label className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher…" className="w-52 rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"/></label><select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"><option value="ALL">Tous les types</option>{Object.entries(typeLabels).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"><option value="ALL">Tous les statuts</option>{Object.entries(statusLabels).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></div></div>
      {loading ? <div className="px-5 py-12 text-center text-sm text-slate-500">Chargement des programmes…</div> : filtered.length === 0 ? <div className="px-5 py-14 text-center"><Target className="mx-auto h-9 w-9 text-slate-300"/><h3 className="mt-3 font-semibold">{programs.length ? 'Aucun résultat' : 'Aucun programme créé'}</h3><p className="mt-1 text-sm text-slate-500">Structurez un appel, définissez son calendrier et suivez les candidatures ici.</p>{!programs.length && <button onClick={() => router.push('/programs/new')} className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Créer un programme</button>}</div> : <div className="divide-y divide-slate-100">{filtered.map((program) => {
        const collectionCount = program.collectionForms?.length || (program.formId ? 1 : 0);
        const Icon = program.type === 'COMPETITION' ? Trophy : program.type === 'CALL_FOR_PROJECTS' ? Target : FileText;
        return <article key={program.id} className="grid gap-4 px-5 py-4 transition-colors hover:bg-slate-50/80 md:grid-cols-[minmax(0,1.6fr)_140px_140px_auto] md:items-center"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="rounded-lg bg-blue-50 p-1.5 text-blue-700"><Icon className="h-4 w-4"/></span><h3 className="truncate font-semibold text-slate-900">{program.title}</h3><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${program.status === 'IN_PROGRESS' || program.status === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-700' : program.status === 'CLOSED' || program.status === 'ARCHIVED' ? 'bg-slate-100 text-slate-600' : 'bg-amber-50 text-amber-700'}`}>{statusLabels[program.status] || program.status}</span></div><p className="mt-1 line-clamp-1 text-sm text-slate-500">{program.description || typeLabels[program.type] || 'Programme sans description'}</p><div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500"><span className="inline-flex items-center gap-1"><Icon className="h-3.5 w-3.5"/>{typeLabels[program.type] || program.type}</span><span className="inline-flex items-center gap-1"><FileText className="h-3.5 w-3.5"/>{collectionCount} formulaire{collectionCount === 1 ? '' : 's'}</span></div></div><div className="flex items-center gap-2 text-sm text-slate-600"><Users className="h-4 w-4 text-slate-400"/><span className="font-semibold text-slate-900">{program._count.applications}</span>candidatures</div><div className="flex items-center gap-2 text-sm text-slate-500"><CalendarDays className="h-4 w-4 text-slate-400"/>{program.endDate ? new Date(program.endDate).toLocaleDateString('fr-FR') : 'Échéance à définir'}</div><div className="flex flex-wrap gap-2"><Link href={`/programs/${program.id}/applications`} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700">Candidatures<ArrowUpRight className="h-3.5 w-3.5"/></Link><Link href={`/programs/${program.id}/configuration`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-white"><Settings2 className="h-3.5 w-3.5"/>Configurer</Link>{program.collectionForms?.[0]?.form?.id && <Link href={`/forms/${program.collectionForms[0].form.id}/dashboard`} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-white">Réponses</Link>}</div></article>;
      })}</div>}
    </section>
  </div></main>;
}
