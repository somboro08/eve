import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email'; // Import the email utility

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });

const safeSubjectText = (value: string) =>
  value.replace(/[\r\n\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, 200);

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { eventId, targetType, targetId } = body;
    const message = body.message;

    // Validation
    if (
      typeof eventId !== 'string' ||
      typeof targetId !== 'string' ||
      !['STAFF', 'SPONSOR', 'PROVIDER'].includes(targetType) ||
      (message !== undefined && message !== null && typeof message !== 'string')
    ) {
      return NextResponse.json(
        { error: 'Données manquantes' },
        { status: 400 }
      );
    }

    const cleanMessage = typeof message === 'string' ? message.trim().slice(0, 5000) : '';

    // Vérifier si l'utilisateur est l'organisateur de l'événement et récupérer les détails
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: {
        organizerId: true,
        name: true,
        date: true,
        location: true,
      },
    });

    if (!event || event.organizerId !== session.user.id) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 403 }
      );
    }

    const organizer = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, email: true },
    });

    if (!organizer || !organizer.email) {
      return NextResponse.json(
        { error: 'Organisateur non trouvé' },
        { status: 404 }
      );
    }

    // Vérifier si la cible existe et récupérer les détails
    let targetDetails: any = null;
    let targetEmail: string | undefined;

    switch (targetType) {
      case 'STAFF':
        targetDetails = await prisma.staff.findUnique({
          where: { id: targetId },
          select: { name: true, email: true },
        });
        targetEmail = targetDetails?.email;
        break;
      case 'SPONSOR':
        targetDetails = await prisma.sponsor.findUnique({
          where: { id: targetId },
          select: { name: true, email: true },
        });
        targetEmail = targetDetails?.email;
        break;
      case 'PROVIDER':
        targetDetails = await prisma.provider.findUnique({
          where: { id: targetId },
          select: { name: true, email: true },
        });
        targetEmail = targetDetails?.email;
        break;
      default:
        return NextResponse.json(
          { error: 'Type de cible invalide' },
          { status: 400 }
        );
    }

    if (!targetDetails || !targetEmail) {
      return NextResponse.json(
        { error: `Cible ${targetType} non trouvée ou sans email` },
        { status: 404 }
      );
    }

    // Vérifier si une demande existe déjà
    const existingRequest = await prisma.recruitmentRequest.findFirst({
      where: {
        eventId,
        targetId,
        targetType,
      },
    });

    if (existingRequest) {
      return NextResponse.json(
        { error: 'Une demande existe déjà pour cette cible' },
        { status: 409 }
      );
    }

    // Créer la demande
    const recruitmentRequest = await prisma.recruitmentRequest.create({
      data: {
        eventId,
        targetType,
        targetId,
        senderId: session.user.id,
        message: cleanMessage || null,
        status: 'PENDING',
      },
    });

    // Envoyer l'email à la cible
    const targetSubject = `Nouvelle demande de ${targetType} pour l'événement "${safeSubjectText(event.name)}"`;
    const targetHtml = `
      <p>Bonjour ${escapeHtml(targetDetails.name)},</p>
      <p>Vous avez reçu une nouvelle demande de recrutement/partenariat pour l'événement "${escapeHtml(event.name)}".</p>
      <p><strong>Message de l'organisateur (${escapeHtml(organizer.name || '')}):</strong></p>
      <p>${cleanMessage ? escapeHtml(cleanMessage).replace(/\r?\n/g, '<br>') : '<i>Aucun message fourni.</i>'}</p>
      <p>Veuillez vous connecter à votre tableau de bord pour consulter les détails et y répondre.</p>
      <p>Cordialement,</p>
      <p>L'équipe EventFlow Pro</p>
    `;
    await sendEmail({
      to: targetEmail,
      subject: targetSubject,
      html: targetHtml,
    });

    // Envoyer l'email à l'organisateur
    const organizerSubject = `Votre demande de ${targetType} à ${safeSubjectText(targetDetails.name)} a été envoyée`;
    const organizerHtml = `
      <p>Bonjour ${escapeHtml(organizer.name || '')},</p>
      <p>Votre demande de ${targetType} à ${escapeHtml(targetDetails.name)} pour l'événement "${escapeHtml(event.name)}" a bien été envoyée.</p>
      <p>Vous serez notifié dès qu'une réponse sera disponible.</p>
      <p>Cordialement,</p>
      <p>L'équipe EventFlow Pro</p>
    `;
    await sendEmail({
      to: organizer.email,
      subject: organizerSubject,
      html: organizerHtml,
    });

    return NextResponse.json(
      { 
        success: true, 
        message: 'Demande envoyée avec succès',
        request: recruitmentRequest 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating recruitment request:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId');
    const status = searchParams.get('status');

    // Récupérer les demandes
    const where: any = {
      OR: [
        { senderId: session.user.id },
        { event: { organizerId: session.user.id } },
      ],
    };

    if (eventId) {
      where.eventId = eventId;
    }

    if (status) {
      where.status = status;
    }

    const requests = await prisma.recruitmentRequest.findMany({
      where,
      include: {
        event: {
          select: {
            name: true,
            date: true,
          },
        },
        sender: {
          select: {
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    // Récupérer les détails des cibles
    const requestsWithDetails = await Promise.all(
      requests.map(async (request) => {
        let targetDetails = null;

        switch (request.targetType) {
          case 'STAFF':
            targetDetails = await prisma.staff.findUnique({
              where: { id: request.targetId },
              select: {
                name: true,
                role: true,
                email: true,
                phone: true,
              },
            });
            break;
          case 'SPONSOR':
            targetDetails = await prisma.sponsor.findUnique({
              where: { id: request.targetId },
              select: {
                name: true,
                company: true,
                email: true,
              },
            });
            break;
          case 'PROVIDER':
            targetDetails = await prisma.provider.findUnique({
              where: { id: request.targetId },
              select: {
                name: true,
                serviceType: true,
                email: true,
              },
            });
            break;
        }

        return {
          ...request,
          targetDetails,
        };
      })
    );

    return NextResponse.json(requestsWithDetails);
  } catch (error) {
    console.error('Error fetching recruitment requests:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
