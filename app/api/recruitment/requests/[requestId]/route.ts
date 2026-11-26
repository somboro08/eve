import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email'; // Import the email utility

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ requestId: string }> }
) {
  try {
    const resolvedParams = await context.params;
    const { requestId } = resolvedParams;
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { status, response } = body;

    if (!status || !['PENDING', 'ACCEPTED', 'REJECTED'].includes(status)) {
      return NextResponse.json(
        { error: 'Statut invalide' },
        { status: 400 }
      );
    }

    // Vérifier l'existence de la demande et l'autorisation de l'utilisateur (organisateur de l'événement)
    const existingRequest = await prisma.recruitmentRequest.findUnique({
      where: { id: requestId },
      include: {
        event: {
          select: {
            organizerId: true,
            name: true,
          },
        },
        sender: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!existingRequest) {
      return NextResponse.json(
        { error: 'Demande de recrutement non trouvée' },
        { status: 404 }
      );
    }

    // Ensure the current user is the event organizer to update the request
    if (existingRequest.event.organizerId !== session.user.id) {
      return NextResponse.json(
        { error: 'Non autorisé à modifier cette demande' },
        { status: 403 }
      );
    }

    const updatedRequest = await prisma.recruitmentRequest.update({
      where: { id: requestId },
      data: {
        status,
        response: response || existingRequest.response,
      },
    });

    // --- Email Notifications ---
    let targetEmail: string | undefined;
    let targetName: string | undefined;

    switch (existingRequest.targetType) {
      case 'STAFF':
        const staff = await prisma.staff.findUnique({ where: { id: existingRequest.targetId }, select: { email: true, name: true } });
        targetEmail = staff?.email ?? undefined;
        targetName = staff?.name ?? undefined;
        break;
      case 'SPONSOR':
        const sponsor = await prisma.sponsor.findUnique({ where: { id: existingRequest.targetId }, select: { email: true, name: true } });
        targetEmail = sponsor?.email ?? undefined;
        targetName = sponsor?.name ?? undefined;
        break;
      case 'PROVIDER':
        const provider = await prisma.provider.findUnique({ where: { id: existingRequest.targetId }, select: { email: true, name: true } });
        targetEmail = provider?.email ?? undefined;
        targetName = provider?.name ?? undefined;
        break;
    }

    if (targetEmail && targetName && existingRequest.sender.email) {
      // Email to the sender (organizer who sent the request)
      const senderSubject = `Mise à jour du statut de votre demande pour "${targetName}"`;
      const senderHtml = `
        <p>Bonjour ${existingRequest.sender.name},</p>
        <p>Le statut de votre demande pour ${targetName} concernant l'événement "${existingRequest.event.name}" a été mis à jour.</p>
        <p>Nouveau statut : <strong>${status}</strong></p>
        ${response ? `<p>Réponse : ${response}</p>` : ''}
        <p>Veuillez vous connecter à votre tableau de bord pour plus de détails.</p>
        <p>Cordialement,</p>
        <p>L'équipe EventFlow Pro</p>
      `;
      await sendEmail({
        to: existingRequest.sender.email,
        subject: senderSubject,
        html: senderHtml,
      });

      // Email to the target (staff, sponsor, or provider)
      // This email will inform them of the organizer's decision
      const targetSubject = `Mise à jour de la demande de ${existingRequest.event.name}`;
      const targetHtml = `
        <p>Bonjour ${targetName},</p>
        <p>La demande de recrutement/partenariat de l'organisateur ${existingRequest.sender.name} pour l'événement "${existingRequest.event.name}" a été mise à jour.</p>
        <p>Statut : <strong>${status}</strong></p>
        ${response ? `<p>Message de l'organisateur : ${response}</p>` : ''}
        <p>Cordialement,</p>
        <p>L'équipe EventFlow Pro</p>
      `;
      await sendEmail({
        to: targetEmail,
        subject: targetSubject,
        html: targetHtml,
      });
    } else {
      console.warn(`Could not send email for request ${requestId}: target email or name not found.`);
    }

    return NextResponse.json(updatedRequest, { status: 200 });
  } catch (error) {
    console.error('Error updating recruitment request:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
