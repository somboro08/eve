import React, { useState } from 'react';
import { GoogleGenerativeAI } from "@google/generative-ai";
import Link from 'next/link';
import { Sparkles, Terminal, ExternalLink, Edit3, CheckCircle, Loader2 } from 'lucide-react';

const ChatGemini = () => {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [createdForm, setCreatedForm] = useState<{ id: string, name: string } | null>(null);

  const API_KEY = "AIzaSyA2xWgwE5fdoFNtGJvgM0c0w3kGVQUiSIQ"; 
  const genAI = new GoogleGenerativeAI(API_KEY);

  const SYSTEM_PROMPT = `Tu es un assistant expert en création de formulaires pour l'application EventFlow.
Ta mission est de générer un objet JSON "FormConfig" complet basé sur la demande de l'utilisateur.

Voici la structure JSON attendue (respecte-la strictement) :
{
  "title": "Titre du formulaire",
  "theme": "modern", // ou "glass", "neo", "minimal", "cyber"
  "type": "event", // ou "survey", "application", "contact", "payment"
  "header": [{"id": "h1", "type": "title", "content": "Titre", "style": {"textAlign": "center"}}],
  "intro": {
    "show": true,
    "title": "Bienvenue",
    "description": "Description courte",
    "content": "Contenu riche HTML optionnel",
    "buttonText": "Commencer",
    "images": []
  },
  "sections": [
    {
      "id": "section_1",
      "title": "Infos",
      "fields": [
        {
          "id": "f1",
          "type": "text", // "text", "email", "phone", "select", "radio", "checkbox", "date", "textarea"
          "label": "Nom Complet",
          "name": "fullname",
          "required": true,
          "placeholder": "Jean Dupont",
          "position": {"x": 0, "y": 0, "width": 12, "order": 0}
        }
      ]
    }
  ],
  "style": {
    "primaryColor": "#3b82f6",
    "secondaryColor": "#f3f4f6",
    "backgroundColor": "#ffffff",
    "textColor": "#1f2937",
    "borderRadius": "12px",
    "fontFamily": "Inter, sans-serif"
  }
}

Réponds UNIQUEMENT avec le JSON, sans explications avant ou après.`;

  const handleSend = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setCreatedForm(null);
    setResponse("");

    try {
      const model = genAI.getGenerativeModel(
        { model: "gemini-2.5-flash" }, 
        { apiVersion: 'v1beta' }
      );

      const result = await model.generateContent([SYSTEM_PROMPT, input]);
      const text = result.response.text();
      
      // Nettoyer le JSON (enlever les balises markdown)
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Format JSON non trouvé");
      }
      
      const formConfig = JSON.parse(jsonMatch[0]);
      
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
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col items-center justify-center p-6 font-sans">
      <div className="w-full max-w-3xl bg-zinc-900/50 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-xl">
        
        {/* Header */}
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/80">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-indigo-400" />
              EventFlow AI
            </h1>
            <p className="text-zinc-500 text-xs mt-1">Générez des formulaires complexes par simple prompt</p>
          </div>
          <div className="flex gap-2">
            <div className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-[10px] text-indigo-400 font-bold uppercase tracking-widest">
              v1.5 Flash
            </div>
          </div>
        </div>

        {/* Zone de réponse */}
        <div className="p-8 min-h-[300px] flex flex-col justify-center bg-zinc-950/50">
          {response || createdForm ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
                <p className="text-zinc-400 text-sm leading-relaxed mb-4">
                  {response}
                </p>
                
                {createdForm && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                    <Link 
                      href={`/f/${createdForm.id}`}
                      target="_blank"
                      className="flex items-center justify-center gap-3 px-6 py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-all active:scale-95 group"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Tester le formulaire
                    </Link>
                    <Link 
                      href={`/formbuilder?id=${createdForm.id}`}
                      className="flex items-center justify-center gap-3 px-6 py-4 bg-zinc-800 text-white font-bold border border-zinc-700 rounded-xl hover:bg-zinc-700 transition-all active:scale-95"
                    >
                      <Edit3 className="w-4 h-4" />
                      Ouvrir l'éditeur
                    </Link>
                  </div>
                )}
              </div>
              
              {createdForm && (
                <div className="flex items-center gap-2 text-emerald-400 text-sm justify-center">
                  <CheckCircle className="w-4 h-4" />
                  Prêt à l'emploi
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-6 text-zinc-700">
                <Terminal className="w-8 h-8" />
              </div>
              <p className="text-zinc-500 font-light italic max-w-sm mx-auto">
                "Crée un formulaire d'inscription pour un séminaire Tech avec nom, email et choix de l'atelier."
              </p>
            </div>
          )}
          
          {loading && (
            <div className="flex flex-col items-center justify-center gap-4 py-12">
              <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
              <p className="text-zinc-500 text-sm animate-pulse tracking-widest uppercase">Génération en cours...</p>
            </div>
          )}
        </div>

        {/* Input Zone */}
        <div className="p-6 bg-zinc-900/80 border-t border-zinc-800">
          <div className="relative group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Décrivez votre formulaire..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-6 py-5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-white placeholder-zinc-600 transition-all pr-32"
              onKeyDown={(e) => e.key === 'Enter' && !loading && handleSend()}
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="absolute right-2 top-2 bottom-2 bg-indigo-600 text-white font-bold px-8 rounded-xl hover:bg-indigo-500 transition-all disabled:opacity-30 disabled:hover:bg-indigo-600 flex items-center gap-2 shadow-lg shadow-indigo-500/20"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Générer"}
            </button>
          </div>
        </div>
      </div>
      
      <p className="mt-8 text-zinc-600 text-[10px] uppercase tracking-[0.2em] font-medium">
        Propulsé par Google Gemini 1.5 Flash & EventFlow Engine
      </p>
    </div>
  );
};

export default ChatGemini;
