import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";
import { evaluateFieldLogic } from "@/app/formbuilder/utils/logic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ formId: string }> }
) {
  try {
    const { formId } = await params;
    const url = new URL(req.url);
    const draftToken = url.searchParams.get("draftToken");
    if (draftToken && /^[\da-f-]{36}$/i.test(draftToken)) {
      const draft = await prisma.formResponse.findFirst({
        where: { formId, respondentToken: draftToken, completedAt: null },
        select: { answers: true },
      });
      return NextResponse.json({ answers: draft?.answers ?? null });
    }
    const contentLength = Number(req.headers.get("content-length"));
    if (Number.isFinite(contentLength) && contentLength > 1024 * 1024) {
      return NextResponse.json({ error: "La réponse est trop volumineuse." }, { status: 413 });
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

    const form = await prisma.form.findFirst({
      where: { id: formId, userId: session.user.id },
      select: { id: true },
    });
    if (!form) return new NextResponse("Form not found", { status: 404 });

    const responses = await prisma.formResponse.findMany({
      where: { formId, completedAt: { not: null } },
      include: {
        form: {
          select: {
            name: true,
          }
        }
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(responses);
  } catch (error) {
    console.error("[FORM_RESPONSES_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ formId: string }> }
) {
  try {
    const { formId } = await params;
    const form = await prisma.form.findUnique({
      where: { id: formId },
      select: { id: true, status: true, content: true },
    });

    if (!form || form.status !== "published") {
      return NextResponse.json({ error: "Ce formulaire n'est pas disponible." }, { status: 404 });
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Le contenu envoyé est invalide." }, { status: 400 });
    }
    const answers = body?.answers;
    const isDraft = body?.draft === true;
    const respondentToken = typeof body?.respondentToken === "string" && /^[\da-f-]{36}$/i.test(body.respondentToken) ? body.respondentToken : null;
    if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
      return NextResponse.json({ error: "Les réponses envoyées sont invalides." }, { status: 400 });
    }

    if (!respondentToken) return NextResponse.json({ error: "La session de réponse est invalide. Rechargez le formulaire." }, { status: 400 });
    const config = form.content as { maxResponses?: number; access?: { visibility?: string } } | null;
    if (config?.access?.visibility && config.access.visibility !== "public") {
      return NextResponse.json({ error: "Ce formulaire n'accepte pas les réponses publiques." }, { status: 403 });
    }
    const existingResponse = await prisma.formResponse.findUnique({
      where: { formId_respondentToken: { formId, respondentToken } },
      select: { completedAt: true },
    });
    if (!isDraft && config?.maxResponses && !existingResponse && !await prisma.formResponse.findFirst({ where: { formId, respondentToken, completedAt: null }, select: { id: true } })) {
      const responseCount = await prisma.formResponse.count({ where: { formId, completedAt: { not: null } } });
      if (responseCount >= config.maxResponses) {
        return NextResponse.json({ error: "Le nombre maximal de réponses est atteint." }, { status: 409 });
      }
    }

    const sections = Array.isArray((config as any)?.sections) ? (config as any).sections : [];
    const fields = sections.flatMap((section: any) => Array.isArray(section.fields) ? section.fields : []);
    const acceptedAnswers: Record<string, Prisma.InputJsonValue> = {};
    for (const field of fields) {
      if (!field?.id || !evaluateFieldLogic(field, answers)) continue;
      const value = answers[field.id];
      if (!isDraft && field.required && (value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0))) {
        return NextResponse.json({ error: `Le champ « ${field.label || "sans titre"} » est obligatoire.` }, { status: 400 });
      }
      if (value !== undefined) acceptedAnswers[field.id] = value as Prisma.InputJsonValue;
    }
    const emailField = fields.find((field: any) => field.type === "email");
    if (emailField && typeof answers.respondentEmail === "string") {
      acceptedAnswers.respondentEmail = answers.respondentEmail.slice(0, 320);
    }
    if (isDraft && Number.isInteger(body?.currentStep)) {
      acceptedAnswers._resumeStep = Math.max(-1, Math.min(sections.length - 1, body.currentStep)) as Prisma.InputJsonValue;
    }

    const response = await prisma.formResponse.upsert({
      where: { formId_respondentToken: { formId, respondentToken } },
      create: { formId, respondentToken, answers: acceptedAnswers as Prisma.InputJsonObject, completedAt: isDraft ? null : new Date() },
      update: { answers: acceptedAnswers as Prisma.InputJsonObject, ...(isDraft ? {} : { completedAt: new Date() }) },
      select: { id: true, createdAt: true },
    });

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error("[FORM_RESPONSES_POST]", error);
    return NextResponse.json({ error: "Impossible d'enregistrer la réponse." }, { status: 500 });
  }
}
