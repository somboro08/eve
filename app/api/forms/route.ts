import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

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

    const body = await req.json();
    const { name } = body;

    if (!name) {
      return new NextResponse("Name is required", { status: 400 });
    }

    // Check if user exists to avoid foreign key violation
    const userExists = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (!userExists) {
      return new NextResponse("User not found in database. Please sign out and sign in again.", { status: 400 });
    }

    // Initial content for the new form. It will be updated by the form builder.
    const initialFormContent = {
      id: "placeholder", // Will be replaced by Prisma's ID
      title: name,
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

    const form = await prisma.form.create({
      data: {
        userId: session.user.id,
        name,
        content: initialFormContent as any, // Cast to any because Prisma's Json type is flexible
        status: "draft",
      },
    });

    return NextResponse.json(form);
  } catch (error) {
    console.error("[FORMS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
