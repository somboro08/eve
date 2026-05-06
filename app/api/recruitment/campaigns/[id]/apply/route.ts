import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from '@/lib/prisma';
import { FormConfig } from '@/app/formbuilder/types/form-types';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: campaignId } = await params;
  const session = await getServerSession(authOptions);

  try {
    const body = await request.json();
    const { answers, metadata } = body;

    // 1. Fetch the Campaign and Form
    const campaign = await prisma.recruitmentCampaign.findUnique({
      where: { id: campaignId },
      include: { form: true }
    });

    if (!campaign || !campaign.form) {
      return NextResponse.json({ error: 'Campaign or Form not found' }, { status: 404 });
    }

    if (campaign.status === 'CLOSED') {
      return NextResponse.json({ error: 'This campaign is closed' }, { status: 400 });
    }

    const formConfig = campaign.form.content as unknown as FormConfig;
    let totalScore = 0;
    let maxPossibleScore = 0;

    // 2. Calculate score if it's a test
    if (formConfig.isTest) {
      formConfig.sections.forEach(section => {
        section.fields.forEach(field => {
          if (field.advanced?.points) {
            maxPossibleScore += field.advanced.points;
            const userAnswer = answers[field.id];
            const correctAnswer = field.advanced.correctAnswer;
            
            if (userAnswer && correctAnswer && String(userAnswer).trim().toLowerCase() === String(correctAnswer).trim().toLowerCase()) {
              totalScore += field.advanced.points;
            }
          }
        });
      });
    }

    // 3. Create FormResponse
    const formResponse = await prisma.formResponse.create({
      data: {
        formId: campaign.form.id,
        answers: answers,
        // Using common structure for metadata
      }
    });

    // 4. Create Candidature
    const candidature = await prisma.candidature.create({
      data: {
        campaignId: campaign.id,
        userId: session?.user?.id || null, // Optional
        formResponseId: formResponse.id,
        status: 'PENDING',
        score: formConfig.isTest ? totalScore : null
      },
      include: {
        campaign: true
      }
    });

    return NextResponse.json({ 
      success: true, 
      candidatureId: candidature.id,
      score: totalScore,
      maxScore: maxPossibleScore,
      passed: formConfig.passScore ? totalScore >= formConfig.passScore : undefined
    });
  } catch (error) {
    console.error('Error submitting candidature:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
