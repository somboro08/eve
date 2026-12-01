import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { hasOversizedUpload, IMAGE_MIME_TYPES, storePublicUpload } from "@/lib/uploads";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ formId: string }> }
) {
  try {
    if (hasOversizedUpload(request)) {
      return NextResponse.json({ error: "Le fichier dépasse la taille autorisée." }, { status: 413 });
    }

    const { formId } = await params;
    const form = await prisma.form.findUnique({
      where: { id: formId },
      select: { status: true },
    });
    if (!form || form.status !== "published") {
      return NextResponse.json({ error: "Ce formulaire n'est pas disponible." }, { status: 404 });
    }

    const data = await request.formData();
    const file = data.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Sélectionnez un fichier." }, { status: 400 });
    }

    const kind = data.get("kind");
    const allowedTypes = kind === "image" ? IMAGE_MIME_TYPES : [...IMAGE_MIME_TYPES, "application/pdf"];
    const result = await storePublicUpload(file, allowedTypes);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ url: result.url, name: file.name }, { status: 201 });
  } catch (error) {
    console.error("[FORM_RESPONSE_FILE_POST]", error);
    return NextResponse.json({ error: "Impossible d'envoyer ce fichier." }, { status: 500 });
  }
}
