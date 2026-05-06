import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from '@/lib/prisma';

// GET all campaigns for the current user
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const campaigns = await prisma.recruitmentCampaign.findMany({
      where: {
        userId: session.user.id
      },
      include: {
        form: true,
        _count: {
          select: { candidatures: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(campaigns);
  } catch (error) {
    console.error('Error fetching recruitment campaigns:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST create a new campaign
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, description, formConfig, eventId } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    // 1. Create the Form first
    const form = await prisma.form.create({
      data: {
        name: `Formulaire pour ${title}`,
        content: formConfig,
        userId: session.user.id,
        status: 'published',
        publishedAt: new Date(),
      }
    });

    // 2. Create the Campaign
    console.log("DEBUG: Prisma models available:", Object.keys(prisma));
    console.log("DEBUG: RecruitmentCampaign model:", (prisma as any).recruitmentCampaign);
    
    const campaign = await (prisma as any).recruitmentCampaign.create({
      data: {
        title,
        description,
        userId: session.user.id,
        eventId: eventId || null,
        formId: form.id,
        status: 'ACTIVE'
      },
      include: {
        form: true
      }
    });

    return NextResponse.json(campaign);
  } catch (error) {
    console.error('Error creating recruitment campaign:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
