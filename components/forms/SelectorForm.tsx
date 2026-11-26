'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { 
  Plus, 
  Search, 
  Eye, 
  Loader2,
  X,
  CheckCircle2,
  ArrowLeft,
  Mail
} from 'lucide-react';

interface FormItem {
  id: string;
  name: string;
  title: string;
  status: 'published' | 'draft';
  _count: { responses: number };
  createdAt: string;
}

interface SelectorFormProps {
  onSelect: (formId: string, formName: string) => void;
  initialFocus?: boolean;
  placeholder?: string;
}

export default function SelectorForm({ onSelect, initialFocus = false, placeholder = 'Rechercher un formulaire...' }: SelectorFormProps) {
  const [forms, setForms] = useState<FormItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin');
      return;
    }
    if (status === 'authenticated') {
      fetchForms();
    }
  }, [status, router]);

  const fetchForms = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/forms', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setForms(data as FormItem[]);
      }
    } catch (error) {
      console.error("Error fetching forms:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = async () => {
    setShowCreate(true);
    const res = await fetch('/api/forms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Nouveau formulaire' }),
    });
    if (res.ok) {
      const newForm = await res.json();
      setForms(prev => [newForm, ...prev]);
      onSelect(newForm.id, newForm.name);
      router.push(`/forms/${newForm.id}/builder`);
    }
  };

  const filteredForms = forms.filter(form => {
    const matchesSearch = form.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const handleSelect = (form: FormItem) => {
    onSelect(form.id, form.name);
    router.push(`/forms/${form.id}/builder`);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl w-full max-w-md p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            <Eye size={24} className="text-blue-600" /> Mes Formulaires
          </h2>
          <button
            onClick={() => router.push('/forms')}
            className="text-sm text-gray-500 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft size={16} /> Retour
          </button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 w-4 h-4" />
          <input
            type="text"
            placeholder={placeholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-12 py-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500 text-sm"
            disabled={loading}
            aria-label="Rechercher un formulaire"
          />
          {loading && (
            <div className="mt-3 flex items-center justify-center gap-2 text-sm text-gray-500">
              <Loader2 size={16} className="animate-spin" /> Chargement...
            </div>
          )}
        </div>

        {/* Forms List */}
        <div className="space-y-3">
          {filteredForms.length === 0 && !searchTerm && (
            <div className="px-6 py-8 text-center text-gray-500">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Eye size={32} color="currentColor" />
              </div>
              <p> Aucun formulaire trouvé</p>
              <p className="text-sm mt-2">Créez votre premier formulaire ci-dessus.</p>
            </div>
          )}

          {filteredForms.map((form) => (
            <div
              key={form.id}
              onClick={() => handleSelect(form)}
              className="p-4 bg-gray-50 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div
                  style={{
                    padding: '6px', background: form.status === 'published' ? 'var(--c-purple-50)' : 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}
                >
                  {form.status === 'published' ? (
                    <CheckCircle2 size={14} color="var(--c-purple-600)" />
                  ) : (
                    <X size={14} color="var(--color-text-tertiary)" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900 line-clamp-1">{form.name}</p>
                  <p className="text-xs text-gray-500 line-clamp-1">{form.title}</p>
                </div>
              </div>
              <p className="mt-1 text-xs text-gray-400">
                {form._count?.responses || 0} réponses{' '}
                {form.createdAt && <span className="text-[10px] capitalize">{new Date(form.createdAt).toLocaleDateString('fr-FR')}</span>}
              </p>
            </div>
          ))}

          {/* Create New Form */}
          {showCreate && (
            <div key="create" className="p-4 bg-gray-50 rounded-lg border border-dashed border-gray-300 text-center cursor-pointer hover:border-blue-500 transition-all">
              <Plus size={24} className="text-gray-400 mb-2 block" />
              <p className="text-sm text-gray-600">Nouveau formulaire</p>
            </div>
          )}

          {!showCreate && (
            <button
              type="button"
              onClick={() => setShowCreate((o) => !o)}
              className="w-full py-3 px-4 text-left text-sm text-gray-600 hover:text-blue-600 transition-colors rounded-lg border border-gray-200"
            >
              <Plus size={14} className="mr-2" /> Créer un nouveau formulaire
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
