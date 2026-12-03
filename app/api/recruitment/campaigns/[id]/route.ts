import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';

const CAMPAIGN_STATUSES = new Set(['DRAFT', 'ACTIVE', 'CLOSED']);

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const body = await request.json();
  if (typeof body.status !== 'string' || !CAMPAIGN_STATUSES.has(body.status)) {
    return NextResponse.json({ error: 'Statut invalide' }, { status: 400 });
  }

  const campaign = await prisma.recruitmentCampaign.findFirst({
    where: { id, userId: session.user.id },
    include: { form: { select: { status: true, publishedAt: true } }, collectionForms: { select: { id: true } } },
  });
  if (!campaign) return NextResponse.json({ error: 'Campagne introuvable' }, { status: 404 });
  if (body.status === 'ACTIVE' && (!campaign.formId || !campaign.form || (campaign.form.status !== 'published' && !campaign.form.publishedAt))) {
    return NextResponse.json({ error: 'Publiez d’abord le formulaire principal pour ouvrir la campagne.' }, { status: 409 });
  }

  const updated = await prisma.recruitmentCampaign.update({ where: { id }, data: { status: body.status } });
  return NextResponse.json(updated);
}
