import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";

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

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const apiKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_AI_API_KEY ||
    process.env.api_key;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Clé API Gemini non configurée sur le serveur." },
      { status: 500 }
    );
  }

  let prompt: unknown;
  try {
    ({ prompt } = await request.json());
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide" }, { status: 400 });
  }

  if (typeof prompt !== "string" || !prompt.trim()) {
    return NextResponse.json({ error: "Prompt requis" }, { status: 400 });
  }
  if (prompt.length > 2000) {
    return NextResponse.json({ error: "Prompt trop long" }, { status: 413 });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel(
      { model: process.env.GEMINI_MODEL || "gemini-2.5-flash" },
      { apiVersion: "v1beta" }
    );

    const result = await model.generateContent([SYSTEM_PROMPT, prompt]);
    return NextResponse.json({ text: result.response.text() });
  } catch (error) {
    console.error("[AI_GENERATE_FORM]", error);
    return NextResponse.json(
      { error: "La génération du formulaire a échoué." },
      { status: 502 }
    );
  }
}
