import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";
import { normalizeGeneratedFormConfig } from "@/app/formbuilder/utils/ai-form-config";

// GET /api/forms - Get all forms for the authenticated user with response count
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const forms = await prisma.form.findMany({
      where: {
        userId: session.user.id,
      },
      include: { // Include responses count
        _count: {
          select: { responses: { where: { completedAt: { not: null } } } },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Return forms with count directly accessible
    return NextResponse.json(forms);
  } catch (error) {
    console.error("[FORMS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// POST /api/forms - Create a new form
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body: unknown = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return new NextResponse("Invalid request body", { status: 400 });
    }
    const { name, content } = body as { name?: unknown; content?: unknown };

    if (typeof name !== "string" || !name.trim()) {
      return new NextResponse("Name is required", { status: 400 });
    }

    // Check if user exists to avoid foreign key violation
    const userExists = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (!userExists) {
      return new NextResponse("User not found in database. Please sign out and sign in again.", { status: 400 });
    }

    const normalizedContent = content && typeof content === "object" && !Array.isArray(content)
      ? normalizeGeneratedFormConfig(content)
      : null;
    if (normalizedContent) {
      const fieldsCount = normalizedContent.sections.reduce((count, section) => count + section.fields.length, 0);
      if (fieldsCount > 100 || normalizedContent.sections.length > 30) {
        return new NextResponse("Form is too large", { status: 413 });
      }
    }

    // Keep the existing starter form flow, while allowing the AI to save its
    // approved configuration in the same atomic database operation.
    const initialFormContent = normalizedContent ?? {
      id: "placeholder",
      title: name.trim(),
      description: "Nouveau formulaire",
      type: "general", // Can be 'general' or another specific type
      contactEmail: session.user.email || "",
      sections: [{
        id: "section_1",
        title: "Section 1",
        fields: [],
        collapsed: false,
      }],
      style: {
        primaryColor: "#4299E1",
        secondaryColor: "#EDF2F7",
        backgroundColor: "#f4f6fb",
        textColor: "#2D3748",
        borderColor: "#E2E8F0",
        borderRadius: "8px",
        fontFamily: "system-ui, sans-serif",
        fontSize: "16px",
        spacing: "16px",
        padding: "24px",
      },
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
      status: "draft",
    };

    const form = await prisma.$transaction(async (tx) => {
      const created = await tx.form.create({
        data: {
          userId: session.user.id,
          name: normalizedContent?.title || name.trim(),
          content: initialFormContent as any,
          status: "draft",
        },
      });
      const finalContent = { ...initialFormContent, id: created.id };
      return tx.form.update({
        where: { id: created.id },
        data: { content: finalContent as any },
      });
    });

    return NextResponse.json(form);
  } catch (error) {
    console.error("[FORMS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
