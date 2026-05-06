import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/surveys/[surveyId] - Get a specific survey by ID
export async function GET(
  req: Request,
  { params }: { params: Promise<{ surveyId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Await the params
    const { surveyId } = await params;

    if (!surveyId) {
      return new NextResponse("Survey ID is required", { status: 400 });
    }

    const survey = await prisma.survey.findUnique({
      where: {
        id: surveyId,
        userId: session.user.id, // Ensure user owns the survey
      },
    });

    if (!survey) {
      return new NextResponse("Survey not found", { status: 404 });
    }

    return NextResponse.json(survey);
  } catch (error) {
    console.error("[SURVEY_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// PATCH /api/surveys/[surveyId] - Update a specific survey
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ surveyId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Await the params
    const { surveyId } = await params;

    if (!surveyId) {
      return new NextResponse("Survey ID is required", { status: 400 });
    }

    const body = await req.json();
    const { name, content, status, publishedAt } = body;

    const updatedSurvey = await prisma.survey.update({
      where: {
        id: surveyId,
        userId: session.user.id, // Ensure user owns the survey
      },
      data: {
        name: name || undefined, // Only update if provided
        content: content || undefined,
        status: status || undefined,
        publishedAt: publishedAt || undefined,
        updatedAt: new Date(), // Always update updatedAt
      },
    });

    return NextResponse.json(updatedSurvey);
  } catch (error) {
    console.error("[SURVEY_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// DELETE /api/surveys/[surveyId] - Delete a specific survey
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ surveyId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Await the params
    const { surveyId } = await params;

    if (!surveyId) {
      return new NextResponse("Survey ID is required", { status: 400 });
    }

    await prisma.survey.delete({
      where: {
        id: surveyId,
        userId: session.user.id, // Ensure user owns the survey
      },
    });

    return new NextResponse("Survey deleted", { status: 200 });
  } catch (error) {
    console.error("[SURVEY_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}