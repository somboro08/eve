import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/surveys/[surveyId]/responses - Get all responses for a specific survey
export async function GET(
  req: Request,
  { params }: { params: Promise < { surveyId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { surveyId } = await params; // Destructure surveyId directly
    if (!surveyId) {
      return new NextResponse("Survey ID is required", { status: 400 });
    }

    // Ensure the user owns the survey before retrieving responses
    const survey = await prisma.survey.findUnique({
      where: {
        id: surveyId, // Use destructured surveyId
        userId: session.user.id,
      },
    });

    if (!survey) {
      return new NextResponse("Survey not found or you don't have access", { status: 404 });
    }

    const responses = await prisma.surveyResponse.findMany({
      where: {
        surveyId: surveyId, // Use destructured surveyId
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(responses);
  } catch (error) {
    console.error("[SURVEY_RESPONSES_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// POST /api/surveys/[surveyId]/responses - Submit a new response for a survey
export async function POST(
  req: Request,
  { params }: { params:Promise<{ surveyId: string }> }
) {
  try {
    const { surveyId } = await params; // Destructure surveyId directly
    if (!surveyId) {
      return new NextResponse("Survey ID is required", { status: 400 });
    }

    const body = await req.json();
    console.log("[SURVEY_RESPONSES_POST] Received body:", body); // ADD THIS LOG
    const { answers } = body; // 'answers' should be an object containing the form data

    if (!answers) {
      console.log("[SURVEY_RESPONSES_POST] Answers data is missing or empty:", answers); // ADD THIS LOG
      return new NextResponse("Answers data is required", { status: 400 });
    }

    // Optionally, check if the survey is published before allowing responses
    const survey = await prisma.survey.findUnique({
      where: {
        id: surveyId, // Use destructured surveyId
        status: "published", // Only allow responses for published surveys
      },
    });

    if (!survey) {
      return new NextResponse("Survey not found or not published", { status: 404 });
    }

    const newResponse = await prisma.surveyResponse.create({
      data: {
        surveyId: surveyId, // Use destructured surveyId
        answers: answers as any, // Cast to any because Prisma's Json type is flexible
      },
    });

    return NextResponse.json(newResponse, { status: 201 });
  } catch (error) {
    console.error("[SURVEY_RESPONSES_POST] Error:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
