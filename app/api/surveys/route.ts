import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/surveys - Get all surveys for the authenticated user
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const surveys = await prisma.survey.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(surveys);
  } catch (error) {
    console.error("[SURVEYS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// POST /api/surveys - Create a new survey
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

    // Initial content for the new survey. It will be updated by the form builder.
    // This needs to match the structure of FormConfig, even if empty.
    const initialFormContent = {
      id: "placeholder", // Will be replaced by Prisma's ID
      title: name,
      description: "Nouveau sondage",
      type: "survey",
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
        backgroundColor: "#FFFFFF",
        textColor: "#2D3748",
        borderColor: "#E2E8F0",
        borderRadius: "8px",
        fontFamily: "Inter",
        fontSize: "16px",
        spacing: "16px",
        padding: "24px",
      },
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
      status: "draft",
    };

    const survey = await prisma.survey.create({
      data: {
        userId: session.user.id,
        name,
        content: initialFormContent as any, // Cast to any because Prisma's Json type is flexible
        status: "draft",
      },
    });

    return NextResponse.json(survey);
  } catch (error) {
    console.error("[SURVEYS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
