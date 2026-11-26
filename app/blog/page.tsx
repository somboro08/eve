"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Calendar, 
  Clock, 
  ArrowRight, 
  Search, 
  ChevronRight,
  Bookmark,
  Share2,
  Tag
} from "lucide-react";

import { POSTS } from './posts';

export default function BlogPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("Tous");
  const [savedPosts, setSavedPosts] = useState<string[]>([]);
  const [shareNotice, setShareNotice] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("eventflow-saved-posts");
      if (stored) setSavedPosts(JSON.parse(stored));
    } catch {
      setSavedPosts([]);
    }
  }, []);

  const toggleSavedPost = (postId: string) => {
    setSavedPosts((prev) => {
      const next = prev.includes(postId)
        ? prev.filter((id) => id !== postId)
        : [...prev, postId];
      try {
        window.localStorage.setItem("eventflow-saved-posts", JSON.stringify(next));
      } catch {
        // localStorage unavailable: keep the in-memory state only.
      }
      return next;
    });
  };

  const sharePost = async (post: (typeof POSTS)[number]) => {
    const url = `${window.location.origin}/blog/${post.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, text: post.excerpt, url });
        setShareNotice("Article partagé.");
      } else {
        await navigator.clipboard.writeText(url);
        setShareNotice("Lien copié dans le presse-papiers.");
      }
    } catch {
      setShareNotice("Le partage a été annulé.");
    }
    window.setTimeout(() => setShareNotice(""), 2500);
  };

  const subscribeToNewsletter = () => {
    const email = newsletterEmail.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!valid) {
      setShareNotice("Veuillez saisir une adresse e-mail valide.");
      window.setTimeout(() => setShareNotice(""), 2500);
      return;
    }
    const subject = encodeURIComponent("Inscription à la newsletter EventFlow");
    const body = encodeURIComponent(`Bonjour,\n\nJe souhaite recevoir la newsletter EventFlow à l'adresse : ${email}\n\nMerci.`);
    window.location.href = `mailto:contact@eventflow.pro?subject=${subject}&body=${body}`;
  };

  const categories = ["Tous", "Stratégie", "Tutoriel", "Innovation", "Expérience"];

  const filteredPosts = POSTS.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === "Tous" || post.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen  bg-cover bg-center pb-20">
      {/* Blog Hero */}
      <section className="    inset-0 p-16 pb-12 px-6">
        <div className="max-w-7xl p-60 mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-5xl font-black text-gray-100 tracking-tight mb-4 font-oxanium">
                Le Mag <span className="text-blue-600">EventFlow</span>
              </h1>
              <p className="text-lg text-gray-500 font-medium leading-relaxed">
                Ressources, guides et inspirations pour les professionnels de l'événementiel et des programmes d'innovation.
              </p>
            </div>
            
            {/* Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border border-gray-100 transition-all ${
                    activeCategory === cat 
                      ? "bg-blue-600 text-white " 
                      : " text-gray-500 hover:bg-gray-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-10 relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              type="text"
              placeholder="Rechercher un article..."
              className="w-full pl-12 pr-4 py-3 backdrop-blur border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Blog Grid */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map((post) => (
            <article 
              key={post.id} 
              className="group blur-20  rounded-[2rem] border border-gray-100 overflow-hidden hover:shadow-2xl hover:shadow-blue-500/5 hover:-translate-y-1 transition-all duration-500 flex flex-col h-full"
            >
              {/* Image Container */}
              <div className="relative aspect-[16/10] overflow-hidden">
                <img 
                  src={post.coverImage} 
                  alt={post.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-white/90 backdrop-blur rounded-lg text-[10px] font-black uppercase tracking-widest text-blue-600 shadow-sm">
                    {post.category}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSavedPost(post.id)}
                  aria-label={savedPosts.includes(post.id) ? "Retirer des favoris" : "Enregistrer l'article"}
                  aria-pressed={savedPosts.includes(post.id)}
                  className={`absolute top-4 right-4 p-2 bg-white/90 backdrop-blur rounded-lg shadow-sm transition-opacity ${
                    savedPosts.includes(post.id)
                      ? "text-blue-600 opacity-100"
                      : "text-gray-400 hover:text-blue-600 opacity-0 group-hover:opacity-100"
                  }`}
                >
                  <Bookmark className="w-4 h-4" fill={savedPosts.includes(post.id) ? "currentColor" : "none"} />
                </button>
              </div>

              {/* Content Container */}
              <div className="p-8 flex-1 flex flex-col">
                {/* Meta: Date & Time */}
                <div className="flex items-center gap-4 mb-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(post.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                  <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {post.readingTime} min de lecture
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-xl font-black text-gray-900 mb-4 group-hover:text-blue-600 transition-colors leading-tight line-clamp-2">
                  <Link href={`/blog/${post.slug}`}>
                    {post.title}
                  </Link>
                </h3>

                {/* Excerpt */}
                <p className="text-sm text-gray-500 font-medium leading-relaxed line-clamp-3 mb-8">
                  {post.excerpt}
                </p>

                {/* Footer: Read More & Share */}
                <div className="mt-auto pt-6 border-t border-gray-50 flex items-center justify-between">
                  <Link 
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-2 text-xs font-black text-blue-600 uppercase tracking-widest hover:gap-3 transition-all"
                  >
                    Lire l'article
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => sharePost(post)}
                    aria-label="Partager l'article"
                    title="Partager l'article"
                    className="p-2 text-gray-300 hover:text-gray-600 transition-colors"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Empty State */}
        {filteredPosts.length === 0 && (
          <div className="py-20 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
              <Search className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Aucun article trouvé</h3>
            <p className="text-gray-500 font-medium">Essayez avec d'autres mots-clés ou une autre catégorie.</p>
          </div>
        )}

        {/* Newsletter Section */}
        <section className="mt-24 bg-gradient-to-br   rounded-[3rem] p-12 text-white relative overflow-hidden shadow-1xl shadow-blue-200">
          <div className="absolute top-0 right-0 w-1/3 h-full opacity-10">
            <Tag className="w-full h-full rotate-12" />
          </div>
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-3xl underline font-serif font-black mb-4">Restez à la pointe de l'innovation</h2>
            <p className="text-blue-100 font-medium mb-8">Recevez chaque mois notre sélection d'articles, de tendances et de cas clients directement dans votre boîte mail.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <input 
                type="email" 
                placeholder="votre@email.com" 
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 px-6 py-4 bg-white/10 backdrop-blur border border-white/20 rounded-2xl outline-none focus:ring-2 focus:ring-white transition-all placeholder:text-blue-200 font-bold"
              />
              <button
                type="button"
                onClick={subscribeToNewsletter}
                className="px-8 py-4 bg-white text-blue-600 rounded-2xl font-black shadow-lg hover:bg-blue-50 transition-all active:scale-95"
              >
                S'abonner
              </button>
            </div>
          </div>
        </section>
      </main>

      {shareNotice && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-gray-900 text-white text-sm font-medium rounded-xl shadow-xl"
        >
          {shareNotice}
        </div>
      )}
    </div>
  );
}
