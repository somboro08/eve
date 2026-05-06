import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/forms/[formId]/responses - Get all responses for a specific form
export async function GET(
  req: Request,
  { params }: { params:Promise < { formId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { formId } = await params; // Destructure formId directly
    if (!formId) {
      return new NextResponse("Form ID is required", { status: 400 });
    }

    // Ensure the user owns the form before retrieving responses
    const form = await prisma.form.findUnique({
      where: {
        id: formId,
        userId: session.user.id,
      },
    });

    if (!form) {
      return new NextResponse("Form not found or you don't have access", { status: 404 });
    }

    const responses = await prisma.formResponse.findMany({
      where: {
        formId: formId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(responses);
  } catch (error) {
    console.error("[FORM_RESPONSES_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// POST /api/forms/[formId]/responses - Submit a new response for a form
export async function POST(
  req: Request,
  { params }: { params: Promise<{ formId: string }> }
) {
  try {
    const { formId } = await params; // Destructure formId directly
    if (!formId) {
      return new NextResponse("Form ID is required", { status: 400 });
    }

    const body = await req.json();
    const { answers } = body; // 'answers' should be an object containing the form data

    if (!answers) {
      return new NextResponse("Answers data is required", { status: 400 });
    }

    // Optionally, check if the form is published before allowing responses
    const form = await prisma.form.findUnique({
      where: {
        id: formId,
        status: "published", // Only allow responses for published forms
      },
    });

    if (!form) {
      return new NextResponse("Form not found or not published", { status: 404 });
    }

    const newResponse = await prisma.formResponse.create({
      data: {
        formId: formId,
        answers: answers as any, // Cast to any because Prisma's Json type is flexible
      },
    });

    return NextResponse.json(newResponse, { status: 201 });
  } catch (error) {
    console.error("[FORM_RESPONSES_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
