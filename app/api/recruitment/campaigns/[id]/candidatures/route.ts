import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from '@/lib/prisma';

// GET all candidatures for a campaign (Organizer only)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: campaignId } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // 1. Verify ownership
    const campaign = await prisma.recruitmentCampaign.findUnique({
      where: { id: campaignId },
      select: { userId: true }
    });

    if (!campaign || campaign.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // 2. Fetch candidatures
    const candidatures = await prisma.candidature.findMany({
      where: { campaignId },
      include: {
        user: {
          select: { name: true, email: true, image: true }
        },
        formResponse: true
      },
      orderBy: {
        score: 'desc'
      }
    });

    return NextResponse.json(candidatures);
  } catch (error) {
    console.error('Error fetching candidatures:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// PATCH update multiple candidatures (Save work without publishing)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: campaignId } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { updates } = await request.json(); // Array of { id: string, status: string, reason: string }

    // 1. Verify ownership
    const campaign = await prisma.recruitmentCampaign.findUnique({
      where: { id: campaignId },
      select: { userId: true }
    });

    if (!campaign || campaign.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // 2. Perform updates in a transaction
    const updatePromises = updates.map((update: any) => 
      prisma.candidature.update({
        where: { id: update.id },
        data: {
          status: update.status,
          statusReason: update.reason || null
        }
      })
    );

    await prisma.$transaction(updatePromises);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating candidatures:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
