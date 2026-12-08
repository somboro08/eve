import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import { normalizeGeneratedFormConfig } from "@/app/formbuilder/utils/ai-form-config";

const SYSTEM_PROMPT = `Tu es l'assistant EventFlow Pro. Tu échanges en français, de façon naturelle, claire, structurée et chaleureuse. Réponds vraiment à la question posée; ne donne pas une réponse générique si la personne demande un conseil précis. Pour une question hors EventFlow, aide autant que possible et précise simplement tes limites.

L'utilisateur peut discuter de n'importe quel sujet, créer un formulaire ou demander des modifications à un brouillon existant. Tu ne dois JAMAIS créer, enregistrer, publier ou annoncer qu'un formulaire est créé. La personne validera elle-même dans l'interface.

Réponds toujours avec un objet JSON valide, sans Markdown autour, exactement sous cette forme :
{"intent":"general|form_proposal|form_update","message":"réponse destinée à l'utilisateur","formConfig":null}

Pour une conversation générale ou une question de clarification, utilise intent="general" et formConfig=null. Quand la personne demande un formulaire, propose un brouillon complet et utilise intent="form_proposal". Quand un brouillon est fourni et qu'elle demande un changement, retourne sa version complète mise à jour avec intent="form_update". Si une information indispensable manque, pose une question courte au lieu d'inventer et laisse formConfig à null. Le message doit expliquer ce que tu proposes et demander à l'utilisateur de vérifier les champs. L'interface lui proposera ensuite de confirmer explicitement la création.

Un brouillon doit suivre ce format :
{"title":"Titre","description":"Objectif","type":"event|survey|application|contact|payment","theme":"modern|glass|neo|minimal|cyber","intro":{"show":true,"title":"Bienvenue","description":"Consigne","buttonText":"Commencer","images":[]},"sections":[{"id":"section_1","title":"Questions","description":"","collapsed":false,"fields":[{"id":"f_nom","type":"text|textarea|email|phone|url|number|address|date|time|datetime|select|radio|checkbox|file|image|signature|rating|scale|section|divider|html|calculation","label":"Nom complet","name":"nom_complet","description":"","placeholder":"","required":true,"options":[],"advanced":{},"position":{"x":0,"y":0,"width":12,"order":0},"logic":null}]}],"style":{"primaryColor":"#604e1c","secondaryColor":"#f3f4f6","backgroundColor":"#ffffff","textColor":"#1f2937","borderColor":"#e5e7eb","borderRadius":"12px","fontFamily":"Inter, sans-serif","fontSize":"16px","spacing":"16px","padding":"24px"}}

Règles de qualité du formulaire :
- Utilise plusieurs sections seulement si cela facilite réellement la lecture. Ajoute les champs demandés, pas des champs hors sujet.
- Chaque champ a un id unique, un type valide, un label, un name, required et position.
- Chaque select, radio et checkbox possède au moins deux options sous la forme {"label":"...","value":"..."}. Pour checkbox, configure advanced.multiple=true. N'utilise pas de choix fictifs si la personne a donné ses options.
- Pour une question conditionnelle, le champ de choix déclencheur doit apparaître avant le champ conditionnel. Dans logic, utilise enabled, action (show ou hide), strategy (all ou any) et rules; chaque règle cible l'id exact d'un champ de choix précédent et compare sa value exacte.
- Pas de règle circulaire. Conserve tous les champs, options et règles existants lors d'une modification, sauf demande contraire.
- Le JSON formConfig doit être un formulaire complet, pas un patch. N'ajoute jamais de clés de fonction ou de balisage Markdown.`;

type ChatMessage = { role: "user" | "assistant"; content: string };

function parseModelJson(text: string): Record<string, unknown> {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("La réponse IA n'est pas un objet JSON.");
  const value: unknown = JSON.parse(text.slice(start, end + 1));
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("La réponse IA est invalide.");
  return value as Record<string, unknown>;
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Connecte-toi pour utiliser l'assistant." }, { status: 401 });

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "La clé API Gemini n'est pas configurée sur le serveur." }, { status: 503 });

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > 160_000) {
    return NextResponse.json({ error: "La conversation est trop volumineuse. Démarre une nouvelle discussion." }, { status: 413 });
  }

  let body: { messages?: unknown; currentDraft?: unknown };
  try {
    const parsedBody: unknown = await request.json();
    if (!parsedBody || typeof parsedBody !== "object" || Array.isArray(parsedBody)) {
      return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
    }
    body = parsedBody as { messages?: unknown; currentDraft?: unknown };
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const messages = Array.isArray(body.messages)
    ? (body.messages as unknown[]).slice(-16).flatMap((item): ChatMessage[] => {
        if (!item || typeof item !== "object") return [];
        const message = item as Record<string, unknown>;
        if ((message.role !== "user" && message.role !== "assistant") || typeof message.content !== "string") return [];
        return [{ role: message.role, content: message.content.slice(0, 4000) }];
      })
    : [];
  if (!messages.some((message) => message.role === "user")) {
    return NextResponse.json({ error: "Écris un message pour démarrer la conversation." }, { status: 400 });
  }

  let currentDraft: unknown = null;
  if (body.currentDraft && typeof body.currentDraft === "object" && !Array.isArray(body.currentDraft)) {
    try {
      currentDraft = normalizeGeneratedFormConfig(body.currentDraft);
    } catch {
      return NextResponse.json({ error: "Le brouillon de formulaire transmis est invalide." }, { status: 400 });
    }
  }

  const conversation = messages.map((message) => `${message.role === "user" ? "Utilisateur" : "Assistant"}: ${message.content}`).join("\n\n");
  const prompt = `${SYSTEM_PROMPT}\n\nBrouillon de formulaire en cours (null si aucun):\n${JSON.stringify(currentDraft)}\n\nConversation récente:\n${conversation}\n\nRetourne uniquement l'objet JSON demandé.`;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel(
      {
        model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
        generationConfig: { responseMimeType: "application/json", temperature: 0.45, maxOutputTokens: 8192 },
      },
      { apiVersion: "v1beta" },
    );
    const result = await model.generateContent(prompt);
    const parsed = parseModelJson(result.response.text());
    const intent = parsed.intent === "form_proposal" || parsed.intent === "form_update" ? parsed.intent : "general";
    const message = typeof parsed.message === "string" && parsed.message.trim()
      ? parsed.message.trim().slice(0, 6000)
      : "Je peux t'aider. Peux-tu préciser ce que tu souhaites obtenir ?";

    let formConfig: ReturnType<typeof normalizeGeneratedFormConfig> | null = null;
    if (intent !== "general" && parsed.formConfig && typeof parsed.formConfig === "object") {
      formConfig = normalizeGeneratedFormConfig(parsed.formConfig);
      const fieldCount = formConfig.sections.reduce((total, section) => total + section.fields.length, 0);
      if (fieldCount === 0) {
        return NextResponse.json({ error: "La proposition de formulaire ne contient aucune question. Reformule ta demande et réessaie." }, { status: 422 });
      }
      if (fieldCount > 100 || formConfig.sections.length > 30) {
        return NextResponse.json({ error: "Le formulaire demandé est trop volumineux. Réduis le nombre de sections ou de champs." }, { status: 422 });
      }
    }

    return NextResponse.json({ intent: formConfig ? intent : "general", message, formConfig });
  } catch (error) {
    console.error("[AI_ASSISTANT]", error);
    return NextResponse.json({ error: "L'assistant n'a pas pu répondre. Vérifie la configuration Gemini puis réessaie." }, { status: 502 });
  }
}
