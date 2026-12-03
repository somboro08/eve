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
        collectionForms: {
          include: { form: { include: { _count: { select: { responses: true } } } } },
          orderBy: { order: 'asc' },
        },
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
    const { title, description, formConfig, eventId, formId } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    // A campaign may start with a selected owned form or create its first form.
    let form = formId ? await prisma.form.findFirst({ where: { id: formId, userId: session.user.id } }) : null;
    if (formId && !form) return NextResponse.json({ error: 'Formulaire introuvable ou non autorisé' }, { status: 404 });
    if (!form && formConfig) {
      form = await prisma.form.create({ data: { name: `Formulaire pour ${title}`, content: formConfig, userId: session.user.id, status: 'draft' } });
    }

    // 2. Create the Campaign
    if (!form) return NextResponse.json({ error: 'Sélectionnez ou créez un formulaire' }, { status: 400 });
    const campaign = await prisma.recruitmentCampaign.create({
      data: {
        title,
        description,
        userId: session.user.id,
        eventId: eventId || null,
        formId: form.id,
        status: 'DRAFT',
        collectionForms: { create: { formId: form.id, purpose: 'APPLICATION', order: 0 } }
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
