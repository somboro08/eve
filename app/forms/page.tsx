'use client';

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  PlusCircle,
  Search,
  Copy,
  Edit,
  LayoutDashboard,
  Share2,
  Eye,
  FileText,
  Calendar,
  ChevronRight,
  Loader2,
  CheckCircle,
  Clock,
  ExternalLink,
  Plus,
  ArrowRight,
  Trash2,
  Filter,
  Download,
  Rocket,
  Users,
  BarChart3
} from "lucide-react";
import Link from "next/link";

interface Form {
  id: string;
  name: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  _count: {
    responses: number;
  };
}

export default function FormsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [forms, setForms] = useState<Form[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [copiedFormId, setCopiedFormId] = useState<string | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin');
    }
    if (status === 'authenticated') {
      fetchForms();
    }
  }, [status, router]);

  const fetchForms = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/forms');
      if (!response.ok) {
        throw new Error('Failed to fetch forms');
      }
      const data = await response.json();
      setForms(data);
    } catch (error) {
      console.error("Error fetching forms:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNewForm = async () => {
    setCreating(true);
    try {
      const response = await fetch('/api/forms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: 'Nouveau Formulaire' }),
      });

      if (!response.ok) {
        throw new Error('Failed to create form');
      }

      const newForm = await response.json();
      router.push(`/formbuilder?id=${newForm.id}`);
    } catch (error) {
      console.error("Error creating new form:", error);
    } finally {
      setCreating(false);
    }
  };

  const handleCopyLink = (formId: string) => {
    const publicUrl = `${window.location.origin}/f/${formId}`;
    navigator.clipboard.writeText(publicUrl).then(() => {
      setCopiedFormId(formId);
      setTimeout(() => setCopiedFormId(null), 2000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  const filteredForms = forms.filter(form => {
    const matchesSearch = form.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || form.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleExportCsv = () => {
    if (filteredForms.length === 0) return;

    const escapeCell = (value: string | number) => {
      const text = String(value ?? '');
      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = [
      ['Nom', 'Statut', 'Réponses', 'Créé le', 'Mis à jour le', 'Lien public'],
      ...filteredForms.map((form) => [
        form.name,
        form.status === 'published' ? 'Publié' : 'Brouillon',
        form._count?.responses ?? 0,
        new Date(form.createdAt).toLocaleDateString('fr-FR'),
        new Date(form.updatedAt).toLocaleDateString('fr-FR'),
        `${window.location.origin}/f/${form.id}`,
      ]),
    ];

    const csv = rows.map((row) => row.map(escapeCell).join(';')).join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `formulaires-eventflow-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-50 text-green-600 border-green-100';
      case 'draft':
      default:
        return 'bg-amber-50 text-amber-600 border-amber-100';
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-light text-gray-400 tracking-tight">Chargement de vos formulaires...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-blue-50 selection:text-blue-600">
      {/* Header Section */}
      <section className="pt-16 pb-12 px-6 border-b border-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
            <div>
              <h1 className="text-4xl font-light text-gray-900 tracking-tight mb-3">
                Mes <span className="text-blue-600 font-normal">Formulaires</span>
              </h1>
              <p className="text-base text-gray-400 font-light tracking-tight max-w-xl">
                Créez, gérez et analysez vos formulaires personnalisés pour collecter des données efficacement.
              </p>
            </div>
            <button
              onClick={handleCreateNewForm}
              disabled={creating}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white text-sm font-normal rounded-2xl hover:bg-blue-700 transition-all shadow-sm shadow-blue-100 disabled:opacity-50"
            >
              {creating ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} strokeWidth={1.5} />}
              Nouveau formulaire
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            <div className="bg-white border border-gray-100 p-4 rounded-2xl flex items-center gap-4">
              <div className="p-2.5 border border-gray-50 rounded-xl text-blue-600">
                <FileText className="w-4 h-4 stroke-[1.5px]" />
              </div>
              <div>
                <p className="text-[10px] font-light text-gray-400 uppercase tracking-wider mb-0.5">Total</p>
                <p className="text-base font-normal text-gray-900 tracking-tight">{forms.length}</p>
              </div>
            </div>
            <div className="bg-white border border-gray-100 p-4 rounded-2xl flex items-center gap-4">
              <div className="p-2.5 border border-gray-50 rounded-xl text-green-600">
                <CheckCircle className="w-4 h-4 stroke-[1.5px]" />
              </div>
              <div>
                <p className="text-[10px] font-light text-gray-400 uppercase tracking-wider mb-0.5">Publiés</p>
                <p className="text-base font-normal text-gray-900 tracking-tight">{forms.filter(f => f.status === 'published').length}</p>
              </div>
            </div>
            <div className="bg-white border border-gray-100 p-4 rounded-2xl flex items-center gap-4">
              <div className="p-2.5 border border-gray-50 rounded-xl text-purple-600">
                <Users className="w-4 h-4 stroke-[1.5px]" />
              </div>
              <div>
                <p className="text-[10px] font-light text-gray-400 uppercase tracking-wider mb-0.5">Réponses</p>
                <p className="text-base font-normal text-gray-900 tracking-tight">{forms.reduce((acc, form) => acc + (form._count?.responses || 0), 0)}</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 w-5 h-5" />
            <input
              type="text"
              placeholder="Rechercher un formulaire par son nom..."
              className="w-full pl-14 pr-6 py-4 bg-transparent border border-gray-100 rounded-2xl outline-none focus:border-blue-200 transition-all text-sm font-light text-gray-600 placeholder:text-gray-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex flex-col lg:flex-row gap-6 items-start mb-10">
          <div className="flex flex-wrap gap-3 flex-1">
            <div className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl flex items-center gap-2">
              <Filter size={14} className="text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-transparent text-xs font-light text-gray-600 outline-none cursor-pointer"
              >
                <option value="all">Tous les statuts</option>
                <option value="published">Publiés</option>
                <option value="draft">Brouillons</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredForms.length === 0}
            className="flex items-center gap-2 px-4 py-2 text-xs font-light text-gray-400 hover:text-blue-600 transition-colors disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download size={14} /> Exporter la liste
          </button>
        </div>

        {/* Grid of Form Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredForms.map((form) => (
            <div
              key={form.id}
              className="group p-6 border border-gray-50 rounded-3xl hover:border-blue-100 transition-all duration-300 flex flex-col bg-white"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="p-3 border border-gray-50 rounded-2xl w-fit text-gray-400 group-hover:text-blue-600 group-hover:border-blue-50 transition-colors">
                  <FileText className="w-5 h-5 stroke-[1.5px]" />
                </div>
                <span className={`px-3 py-1 border rounded-full text-[10px] font-medium tracking-wide uppercase ${getStatusStyle(form.status)}`}>
                  {form.status === 'published' ? 'Publié' : 'Brouillon'}
                </span>
              </div>

              <h3 className="text-xl font-light text-gray-900 mb-2 tracking-tight line-clamp-1 group-hover:text-blue-600 transition-colors">
                {form.name}
              </h3>

              <p className="text-sm text-gray-400 font-light leading-relaxed mb-6 flex-1 line-clamp-2">
                Créé le {new Date(form.createdAt).toLocaleDateString()} • {form._count?.responses || 0} réponses collectées.
              </p>

              <div className="space-y-3 mb-8">
                <div className="flex items-center gap-3 text-xs font-light text-gray-500">
                  <Calendar className="w-3.5 h-3.5 text-gray-300" />
                  <span>Mis à jour le {new Date(form.updatedAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-light text-gray-500">
                  <Users className="w-3.5 h-3.5 text-gray-300" />
                  <span>{form._count?.responses || 0} participants</span>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                <div className="flex gap-1">
                  <Link href={`/formbuilder?id=${form.id}`}>
                    <button className="p-2 text-gray-300 hover:text-blue-600 transition-colors" title="Modifier">
                      <Edit size={16} strokeWidth={1.5} />
                    </button>
                  </Link>
                  <button
                    onClick={() => handleCopyLink(form.id)}
                    className="p-2 text-gray-300 hover:text-green-500 transition-colors"
                    title="Copier le lien"
                  >
                    {copiedFormId === form.id ? <CheckCircle size={16} strokeWidth={1.5} className="text-green-500" /> : <Copy size={16} strokeWidth={1.5} />}
                  </button>
                </div>
                <Link
                  href={`/forms/${form.id}/dashboard`}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                  aria-label={`Voir les réponses et statistiques de ${form.name}`}
                >
                  <BarChart3 size={16} />
                  Réponses
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {filteredForms.length === 0 && (
          <div className="py-24 text-center border border-dashed border-gray-100 rounded-3xl">
            <div className="p-4 bg-gray-50 rounded-full w-fit mx-auto mb-6">
              <FileText className="w-8 h-8 text-gray-200" />
            </div>
            <h3 className="text-lg font-light text-gray-900 mb-2">Aucun formulaire trouvé</h3>
            <p className="text-sm text-gray-400 font-light max-w-xs mx-auto mb-8">
              Ajustez vos filtres ou créez un nouveau formulaire pour commencer.
            </p>
            <button
              onClick={handleCreateNewForm}
              className="px-6 py-3 border border-blue-600 text-blue-600 text-xs font-bold uppercase tracking-widest rounded-2xl hover:bg-blue-50 transition-all"
            >
              Créer un formulaire
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-6 py-12 border-t border-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Système Opérationnel</span>
          </div>
          <p className="text-[10px] font-light text-gray-300 uppercase tracking-[0.2em]">Form_Engine v1.2.0 // EventFlow Pro</p>
        </div>
      </footer>
    </div>
  );
}
