import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";

const SYSTEM_PROMPT = `Tu construis des formulaires EventFlow directement exploitables par l’éditeur. Retourne un seul objet JSON valide, sans Markdown ni texte autour.

Structure attendue :
{
  "title": "Titre clair",
  "description": "Objectif du formulaire",
  "type": "event | survey | application | contact | payment",
  "theme": "modern | glass | neo | minimal | cyber",
  "intro": { "show": true, "title": "Bienvenue", "description": "Consigne courte", "buttonText": "Commencer", "images": [] },
  "sections": [{
    "id": "section_1", "title": "Coordonnées", "description": "", "collapsed": false,
    "fields": [{
      "id": "f_nom",
      "type": "text | textarea | email | phone | url | number | address | date | time | datetime | select | radio | checkbox | file | image | signature | rating | scale | section | divider | html | calculation",
      "label": "Nom complet", "name": "nom_complet", "description": "Aide facultative", "placeholder": "", "required": true,
      "options": [], "advanced": {}, "position": { "x": 0, "y": 0, "width": 12, "order": 0 },
      "logic": { "enabled": true, "action": "show", "strategy": "all", "rules": [{ "fieldId": "f_type", "operator": "equals", "value": "atelier" }] }
    }]
  }],
  "style": { "primaryColor": "#6c63ff", "secondaryColor": "#f3f4f6", "backgroundColor": "#ffffff", "textColor": "#1f2937", "borderColor": "#e5e7eb", "borderRadius": "12px", "fontFamily": "Inter, sans-serif", "fontSize": "16px", "spacing": "16px", "padding": "24px" }
}

Règles obligatoires :
- Génère des identifiants de champ uniques. Les règles logiques doivent référencer l’identifiant exact du champ déclencheur dans fieldId.
- Pour chaque champ select, radio ou checkbox, fournis au moins deux options sous la forme {"label":"...","value":"..."}. Checkbox permet plusieurs réponses; radio une seule.
- Ajoute des conditions utiles lorsqu’une réponse appelle une question de suivi. La règle utilise exactement la valeur de l’option qui la déclenche.
- Pour les règles, utilise seulement logic.enabled, logic.action (show ou hide), logic.strategy (all ou any) et logic.rules; chaque règle contient fieldId, operator et value.
- Les règles pointent vers un champ de choix précédent. Pas de règle circulaire. Utilise advanced.min, advanced.max, advanced.step, advanced.rows ou advanced.multiple pour les paramètres de champ.
- Tous les champs ont id, type, label, name, required et position. Organise les questions demandées en sections lisibles et n’ajoute que les champs utiles.`;

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "La clé API Gemini n’est pas configurée sur le serveur." }, { status: 503 });

  let prompt: unknown;
  try {
    ({ prompt } = await request.json());
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }
  if (typeof prompt !== "string" || !prompt.trim()) return NextResponse.json({ error: "Décris le formulaire à créer." }, { status: 400 });
  if (prompt.length > 4000) return NextResponse.json({ error: "La demande est trop longue (4 000 caractères maximum)." }, { status: 413 });

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel(
      { model: process.env.GEMINI_MODEL || "gemini-2.5-flash", generationConfig: { responseMimeType: "application/json", temperature: 0.25 } },
      { apiVersion: "v1beta" },
    );
    const result = await model.generateContent(`${SYSTEM_PROMPT}\n\nDemande de l’utilisateur :\n${prompt}`);
    return NextResponse.json({ text: result.response.text() });
  } catch (error) {
    console.error("[AI_GENERATE_FORM]", error);
    return NextResponse.json({ error: "La génération du formulaire a échoué. Vérifie la clé Gemini et réessaie." }, { status: 502 });
  }
}
