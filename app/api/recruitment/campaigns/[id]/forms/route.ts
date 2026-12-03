import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const campaign = await prisma.recruitmentCampaign.findFirst({ where: { id, userId: session.user.id }, select: { id: true } });
  if (!campaign) return NextResponse.json({ error: 'Campagne introuvable' }, { status: 404 });
  const forms = await prisma.recruitmentCampaignForm.findMany({
    where: { campaignId: id },
    include: { form: { include: { _count: { select: { responses: true } } } } },
    orderBy: { order: 'asc' },
  });
  return NextResponse.json(forms);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const { formId, purpose = 'APPLICATION', label } = await request.json();
  const [campaign, form] = await Promise.all([
    prisma.recruitmentCampaign.findFirst({ where: { id, userId: session.user.id } }),
    prisma.form.findFirst({ where: { id: formId, userId: session.user.id } }),
  ]);
  if (!campaign) return NextResponse.json({ error: 'Campagne introuvable' }, { status: 404 });
  if (!form) return NextResponse.json({ error: 'Formulaire introuvable' }, { status: 404 });
  const link = await prisma.recruitmentCampaignForm.upsert({
    where: { campaignId_formId: { campaignId: id, formId } },
    create: { campaignId: id, formId, purpose, label: label || null, order: await prisma.recruitmentCampaignForm.count({ where: { campaignId: id } }) },
    update: { purpose, label: label || null },
    include: { form: { include: { _count: { select: { responses: true } } } } },
  });
  if (!campaign.formId) await prisma.recruitmentCampaign.update({ where: { id }, data: { formId } });
  return NextResponse.json(link, { status: 201 });
}
