"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { 
  FileText, Image as ImageIcon, Video, 
  Plus, Search, Filter, Trash2, X, Save,
  Link, Copy, Check, Info, FileWarning,
  Presentation,
  FolderPlus,
  Download,Zap, File
} from "lucide-react";
import toast from "react-hot-toast"; // Assuming react-hot-toast is installed for notifications

interface Asset {
  id: string;
  name: string;
  type: string;
  url: string;
  description: string | null;
  code: string; // Add code field
}

export default function AssetsResourcePage() {
  const { id } = useParams();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("ALL");
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    file: null as File | null,
  });
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    fetchAssets();
  }, [id]);

  const fetchAssets = async () => {
    try {
      const res = await fetch(`/api/events/${id}/edit/assets`);
      if (!res.ok) throw new Error("Échec du chargement des actifs");
      const data = await res.json();
      setAssets(data);
    } catch (err) {
      console.error(err);
      setError("ERREUR: Impossible de charger les ressources.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    if (!formData.file) {
      setError("Veuillez sélectionner un fichier à télécharger.");
      setIsSubmitting(false);
      return;
    }

    const uploadFormData = new FormData();
    uploadFormData.append("file", formData.file);
    uploadFormData.append("name", formData.name);
    uploadFormData.append("description", formData.description);
    uploadFormData.append("type", formData.file.type.split('/')[0]); // Pass file type to API

    try {
      const res = await fetch(`/api/events/${id}/edit/assets`, {
        method: "POST",
        body: uploadFormData,
      });

      if (res.ok) {
        setShowModal(false);
        setFormData({ name: "", description: "", file: null });
        if (fileInputRef.current) fileInputRef.current.value = ""; // Clear file input
        fetchAssets();
        toast.success("Ressource téléchargée avec succès!");
      } else {
        const errorData = await res.json();
        throw new Error(errorData.message || "Échec du téléchargement.");
      }
    } catch (err: any) {
      setError(`ERREUR: ${err.message}`);
      toast.error(`Erreur: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (assetId: string) => {
    if (!confirm("Voulez-vous vraiment supprimer cette ressource ?")) return;
    try {
      const res = await fetch(`/api/events/${id}/edit/assets/${assetId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Échec de la suppression.");
      fetchAssets();
      toast.success("Ressource supprimée!");
    } catch (err: any) {
      setError(`ERREUR: ${err.message}`);
      toast.error(`Erreur: ${err.message}`);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success("Code copié!");
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image')) return <ImageIcon className="h-6 w-6" />;
    if (type.startsWith('video')) return <Video className="h-6 w-6" />;
    if (type.includes('pdf')) return <FileText className="h-6 w-6" />;
    if (type.includes('presentation')) return <Presentation className="h-6 w-6" />;
    return <FileText className="h-6 w-6" />;
  };

  const categories = [
    { id: 'ALL', label: 'Toutes', icon: <FolderPlus className="h-4 w-4" /> },
    { id: 'image', label: 'Images', icon: <ImageIcon className="h-4 w-4" /> },
    { id: 'video', label: 'Vidéos', icon: <Video className="h-4 w-4" /> },
    { id: 'application', label: 'Documents', icon: <FileText className="h-4 w-4" /> }, // PDF, etc.
  ];

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          asset.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          asset.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "ALL" || asset.type.startsWith(filterType);
    return matchesSearch && matchesType;
  });

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 animate-pulse">
      <Zap className="w-12 h-12 text-blue-600 mb-6" />
      <span className="text-xs font-bold uppercase tracking-[0.4em] text-blue-600">Chargement des ressources...</span>
    </div>
  );

  return (
    <div className="space-y-12 pb-24">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-8 bg-white border border-slate-200 rounded-[2.5rem] shadow-xl shadow-slate-200/50 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-50 rounded-xl">
              <FolderPlus className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-milonga font-bold tracking-tight text-slate-900">Bibliothèque de Ressources</h2>
          </div>
          <p className="text-xs text-slate-400 font-medium uppercase tracking-widest ml-11">Gestion centralisée des médias et documents</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-3 bg-blue-600 text-white px-10 py-4 rounded-2xl font-bold text-sm shadow-xl shadow-blue-200 hover:bg-blue-700 hover:shadow-blue-300 transition-all disabled:opacity-50 active:scale-95"
        >
          <Plus className="h-4 w-4 stroke-[3px]" />
          <span>Ajouter une Ressource</span>
        </button>
      </div>

      {error && (
        <div className="p-6 border border-red-100 bg-red-50 rounded-3xl flex items-center gap-4 animate-in slide-in-from-top-2">
          <div className="p-2 bg-white rounded-xl shadow-sm text-red-500">
            <FileWarning className="w-5 h-5" />
          </div>
          <span className="text-sm font-bold text-red-600">{error}</span>
        </div>
      )}

      {/* Filter & Search */}
      <div className="bg-white border border-slate-200 p-6 rounded-[2.5rem] shadow-lg shadow-slate-100/50 flex flex-col md:flex-row md:items-center justify-between gap-6">
         <div className="relative flex-1 max-w-md">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Rechercher par nom, description ou code..."
              className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-medium text-slate-900 focus:border-blue-500 outline-none transition-colors placeholder:text-slate-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
         </div>
         <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
            {categories.map((cat) => (
              <button 
               key={cat.id}
               onClick={() => setFilterType(cat.id)}
               className={`px-5 py-2.5 text-xs font-bold uppercase tracking-widest rounded-xl transition-all ${filterType === cat.id ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'}`}
              >
                {cat.label}
              </button>
            ))}
         </div>
         <button className="hidden md:flex items-center gap-2 px-6 py-3 border border-slate-200 text-slate-600 rounded-2xl text-xs font-bold hover:bg-slate-50 transition-all">
            <Download size={16} /> Exporter
         </button>
      </div>

      {/* Assets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredAssets.length === 0 ? (
          <div className="lg:col-span-4 py-32 text-center border-2 border-dashed border-slate-200 rounded-[3rem] bg-slate-50/50">
            <div className="p-6 bg-white rounded-full shadow-sm w-fit mx-auto mb-6">
              <FolderPlus className="h-12 w-12 text-slate-200" />
            </div>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-[0.3em] mb-8">Aucune ressource trouvée.</h3>
            <button onClick={() => setShowModal(true)} className="bg-white text-blue-600 border border-blue-100 px-8 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all shadow-lg shadow-blue-100/50">Télécharger la première ressource</button>
          </div>
        ) : (
          filteredAssets.map((asset) => (
            <div key={asset.id} className="bg-white border border-slate-200 rounded-[2.5rem] p-8 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/50 transition-all group relative overflow-hidden">
                <div className="flex justify-between items-start mb-6">
                    <div className="p-3 bg-slate-50 rounded-2xl group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      {getFileIcon(asset.type)}
                    </div>
                    <button onClick={() => handleDelete(asset.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                       <Trash2 size={16} />
                    </button>
                </div>
                <h4 className="text-lg font-bold text-slate-900 tracking-tight mb-2 truncate">{asset.name}</h4>
                <p className="text-sm text-slate-500 mb-4 line-clamp-2">{asset.description || "Aucune description."}</p>
                
                <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-slate-500">
                       <Link size={16} />
                       <span className="text-xs font-medium">{asset.code}</span>
                    </div>
                    <button 
                      onClick={() => handleCopyCode(asset.code)}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                      title="Copier le code"
                    >
                      {copiedCode === asset.code ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                </div>
                <a 
                  href={asset.url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="absolute inset-0 z-0" 
                  title={asset.name}
                ></a>
            </div>
          ))
        )}
      </div>

      {/* Modal Upload */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
          <div className="relative bg-white border border-slate-200 rounded-[3rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-10 border-b border-slate-50 bg-slate-50/30 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Télécharger une Ressource</h3>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mt-1">Ajoutez un fichier pour cet événement</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 bg-white rounded-xl shadow-sm text-slate-400 hover:text-slate-900 transition-all">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-10 space-y-8">
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Fichier à télécharger</label>
                  <input 
                    type="file" 
                    required
                    ref={fileInputRef}
                    onChange={(e) => setFormData({...formData, file: e.target.files?.[0] || null})}
                    className="w-full text-sm text-slate-500 file:mr-4 file:py-3 file:px-6 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 file:transition-all"
                  />
                  {formData.file && <p className="text-xs text-slate-500 mt-2">Sélectionné: {formData.file.name}</p>}
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Nom de la Ressource</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-medium text-slate-900 focus:border-blue-500 focus:bg-white outline-none transition-all placeholder:text-slate-400"
                    placeholder="Ex: Présentation de l'événement"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Description (Optionnel)</label>
                  <textarea 
                    rows={3}
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-base font-medium text-slate-900 focus:border-blue-500 focus:bg-white outline-none transition-all resize-none placeholder:text-slate-400"
                    placeholder="Décrivez l'utilité ou le contenu de cette ressource..."
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest hover:text-slate-900 transition-all">Annuler</button>
                <button type="submit" disabled={isSubmitting} className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl shadow-blue-200 hover:bg-blue-700 disabled:opacity-50 transition-all active:scale-95">
                  {isSubmitting ? "Téléchargement..." : "Télécharger"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
