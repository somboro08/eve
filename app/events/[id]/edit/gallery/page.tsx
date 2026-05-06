"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { 
  Image as ImageIcon, Video, Plus, Trash2, 
  Edit2, ExternalLink, Loader2, AlertCircle, X, CheckCircle2,
  Upload, Camera, Play
} from "lucide-react";

interface GalleryItem {
  id: string;
  url: string;
  type: string; // "image" or "video"
  description: string | null;
}

export default function GalleryManagementPage() {
  const { id } = useParams(); // Event ID
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [newUrl, setNewUrl] = useState("");
  const [newType, setNewType] = useState("image"); // Default type
  const [newDescription, setNewDescription] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingGalleryItemId, setEditingGalleryItemId] = useState<string | null>(null);
  const [editedUrl, setEditedUrl] = useState("");
  const [editedType, setEditedType] = useState("");
  const [editedDescription, setEditedDescription] = useState("");

  const fetchGalleryItems = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/events/${id}/edit/gallery`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to fetch gallery items.");
      }
      const data: GalleryItem[] = await response.json();
      setGalleryItems(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while fetching gallery items.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchGalleryItems();
    }
  }, [id]);

  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    setError(null);

    try {
      const response = await fetch(`/api/events/${id}/edit/gallery`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          url: newUrl, 
          type: newType,
          description: newDescription,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to add gallery item.");
      }

      setNewUrl("");
      setNewType("image");
      setNewDescription("");
      fetchGalleryItems(); // Refresh the list
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while adding gallery item.");
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteGalleryItem = async (galleryItemId: string) => {
    if (!confirm("ACTION CRITIQUE: SUPPRIMER CET ÉLÉMENT ?")) return;

    setError(null);
    try {
      const response = await fetch(`/api/gallery/${galleryItemId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete gallery item.");
      }

      fetchGalleryItems(); // Refresh the list
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while deleting gallery item.");
    }
  };

  const handleEditClick = (item: GalleryItem) => {
    setEditingGalleryItemId(item.id);
    setEditedUrl(item.url);
    setEditedType(item.type);
    setEditedDescription(item.description || "");
  };

  const handleSaveEdit = async (galleryItemId: string) => {
    setError(null);
    try {
      const response = await fetch(`/api/gallery/${galleryItemId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          url: editedUrl, 
          type: editedType,
          description: editedDescription,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update gallery item.");
      }

      setEditingGalleryItemId(null);
      setEditedUrl("");
      setEditedType("");
      setEditedDescription("");
      fetchGalleryItems(); // Refresh the list
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while updating gallery item.");
    }
  };

  const handleCancelEdit = () => {
    setEditingGalleryItemId(null);
    setEditedUrl("");
    setEditedType("");
    setEditedDescription("");
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 bg-background-tertiary">
        <Loader2 className="w-10 h-10 text-c-purple-600 mb-4 animate-spin" />
        <span className="text-sm font-medium text-text-secondary">Synchronisation de la galerie...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16 font-sans text-text-primary">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-6 bg-background-primary border-px-05 border-border-tertiary rounded-lg relative">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-background-info rounded-md flex items-center justify-center">
              <Camera className="w-5 h-5 text-text-info" />
            </div>
            <h2 className="text-xl font-medium tracking-tight text-text-primary">Médiathèque</h2>
          </div>
          <p className="text-xs text-text-secondary font-medium uppercase tracking-wide ml-11">Gestion de la galerie et des visuels</p>
        </div>
        <button 
          className="flex items-center gap-2 bg-c-purple-600 text-white px-5 py-2.5 rounded-md font-medium text-sm hover:bg-c-purple-800 transition-colors disabled:opacity-50"
        >
          <Plus size={15} strokeWidth={2} />
          <span>Nouveau Média ↗</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-background-danger border-px-05 border-border-danger rounded-md flex items-center justify-between gap-4 animate-fade-in-up">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-background-primary rounded-md text-text-danger flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-text-danger">{error}</span>
          </div>
          <button onClick={() => setError(null)} className="p-1 text-text-tertiary hover:text-text-primary transition-colors rounded-md">
            <X size={18} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add New Item Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-background-primary border-px-05 border-border-tertiary p-6 rounded-lg space-y-6">
            <h3 className="text-lg font-medium">Ajouter un élément</h3>
            <form onSubmit={handleAddGalleryItem} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="galleryUrl" className="block text-xs font-medium text-text-secondary uppercase tracking-wide">
                  URL du média
                </label>
                <input
                  type="url"
                  id="galleryUrl"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  required
                  className="w-full bg-background-secondary border-px-05 border-border-tertiary rounded-md py-2 px-3 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-all placeholder:text-text-tertiary"
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="galleryType" className="block text-xs font-medium text-text-secondary uppercase tracking-wide">
                  Type de contenu
                </label>
                <select
                  id="galleryType"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="w-full bg-background-secondary border-px-05 border-border-tertiary rounded-md py-2 px-3 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-all"
                >
                  <option value="image">Image</option>
                  <option value="video">Vidéo</option>
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="galleryDescription" className="block text-xs font-medium text-text-secondary uppercase tracking-wide">
                  Description (optionnelle)
                </label>
                <textarea
                  id="galleryDescription"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-background-secondary border-px-05 border-border-tertiary rounded-md py-2 px-3 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-all resize-none placeholder:text-text-tertiary"
                  placeholder="Note ou légende..."
                ></textarea>
              </div>
              <button
                type="submit"
                disabled={isAdding}
                className="w-full flex justify-center py-2.5 px-4 bg-c-purple-600 text-white rounded-md text-sm font-medium hover:bg-c-purple-800 disabled:opacity-50 transition-colors"
              >
                {isAdding ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus size={15} className="mr-2" />}
                Ajouter à la galerie ↗
              </button>
            </form>
          </div>
        </div>

        {/* Existing Items Grid */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-sm font-medium uppercase tracking-wider text-text-tertiary flex items-center">
              <ImageIcon className="h-4 w-4 mr-2" />
              Éléments de la galerie ({galleryItems.length})
            </h3>
          </div>

          {galleryItems.length === 0 ? (
            <div className="p-16 text-center border-px-05 border-dashed border-border-tertiary rounded-lg bg-background-secondary">
               <ImageIcon className="w-10 h-10 text-text-tertiary mx-auto mb-4" strokeWidth={1.5} />
               <p className="text-text-tertiary text-sm italic">Aucun média enregistré pour cet événement.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {galleryItems.map((item) => (
                <div key={item.id} className="bg-background-primary border-px-05 border-border-tertiary rounded-lg overflow-hidden group hover:border-border-secondary transition-all">
                  {editingGalleryItemId === item.id ? (
                    <div className="p-4 space-y-3 bg-background-secondary">
                      <input
                        type="url"
                        value={editedUrl}
                        onChange={(e) => setEditedUrl(e.target.value)}
                        className="w-full bg-background-primary border-px-05 border-border-tertiary rounded-md py-1.5 px-3 text-xs font-medium text-text-primary focus:border-border-secondary outline-none"
                      />
                      <select
                        value={editedType}
                        onChange={(e) => setEditedType(e.target.value)}
                        className="w-full bg-background-primary border-px-05 border-border-tertiary rounded-md py-1.5 px-3 text-xs font-medium text-text-primary outline-none"
                      >
                          <option value="image">Image</option>
                          <option value="video">Vidéo</option>
                      </select>
                      <textarea
                        value={editedDescription}
                        onChange={(e) => setEditedDescription(e.target.value)}
                        rows={2}
                        className="w-full bg-background-primary border-px-05 border-border-tertiary rounded-md py-1.5 px-3 text-xs font-medium text-text-primary outline-none resize-none"
                      ></textarea>
                      <div className="flex gap-2">
                          <button onClick={() => handleSaveEdit(item.id)} className="flex-1 px-3 py-1.5 bg-text-success text-white rounded-md text-xs font-medium hover:bg-green-700">Sauver</button>
                          <button onClick={handleCancelEdit} className="flex-1 px-3 py-1.5 bg-background-primary text-text-secondary border-px-05 border-border-tertiary rounded-md text-xs font-medium hover:bg-background-tertiary">Annuler</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="aspect-video relative bg-background-secondary flex items-center justify-center overflow-hidden">
                        {item.type === "image" ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.url} alt={item.description || ""} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                        ) : (
                          <div className="relative w-full h-full flex items-center justify-center">
                             <video src={item.url} className="w-full h-full object-cover" />
                             <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-all">
                                <Play className="w-10 h-10 text-white opacity-80" />
                             </div>
                          </div>
                        )}
                        
                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button onClick={() => handleEditClick(item)} className="p-1.5 bg-background-primary/90 text-text-tertiary hover:text-text-info rounded-md border-px-05 border-border-tertiary shadow-sm">
                              <Edit2 size={14} />
                           </button>
                           <button onClick={() => handleDeleteGalleryItem(item.id)} className="p-1.5 bg-background-primary/90 text-text-tertiary hover:text-text-danger rounded-md border-px-05 border-border-tertiary shadow-sm">
                              <Trash2 size={14} />
                           </button>
                        </div>
                      </div>
                      
                      <div className="p-4 space-y-1">
                        <div className="flex items-center justify-between">
                           <span className={`text-[10px] font-medium uppercase px-1.5 py-0.5 rounded border-px-05 ${item.type === 'video' ? 'bg-background-warning text-text-warning border-border-warning/30' : 'bg-background-info text-text-info border-border-info/30'}`}>
                              {item.type}
                           </span>
                           <Link href={item.url} target="_blank" className="text-text-tertiary hover:text-text-primary transition-colors">
                              <ExternalLink size={12} />
                           </Link>
                        </div>
                        <p className="text-sm font-medium text-text-primary truncate">{item.description || "Sans description"}</p>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
