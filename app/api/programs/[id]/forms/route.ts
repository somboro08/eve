import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const program = await prisma.program.findFirst({ where: { id, userId: session.user.id }, select: { id: true } });
  if (!program) return NextResponse.json({ error: 'Programme introuvable' }, { status: 404 });
  const forms = await prisma.programForm.findMany({
    where: { programId: id },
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
  const [program, form] = await Promise.all([
    prisma.program.findFirst({ where: { id, userId: session.user.id } }),
    prisma.form.findFirst({ where: { id: formId, userId: session.user.id } }),
  ]);
  if (!program) return NextResponse.json({ error: 'Programme introuvable' }, { status: 404 });
  if (!form) return NextResponse.json({ error: 'Formulaire introuvable' }, { status: 404 });
  const link = await prisma.programForm.upsert({
    where: { programId_formId: { programId: id, formId } },
    create: { programId: id, formId, purpose, label: label || null, order: await prisma.programForm.count({ where: { programId: id } }) },
    update: { purpose, label: label || null },
    include: { form: { include: { _count: { select: { responses: true } } } } },
  });
  if (!program.formId) await prisma.program.update({ where: { id }, data: { formId } });
  return NextResponse.json(link, { status: 201 });
}
