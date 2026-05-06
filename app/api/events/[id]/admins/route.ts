import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

// GET /api/events/[id]/admins - Liste des admins et invitations
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

    const { id: eventId } = await params;

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        admins: {
          select: { id: true, name: true, email: true, image: true }
        },
        organizer: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    if (!event) return new NextResponse("Event not found", { status: 404 });

    const invitations = await prisma.eventInvitation.findMany({
      where: { eventId, status: "PENDING" }
    });

    return NextResponse.json({
      organizer: event.organizer,
      admins: event.admins,
      invitations
    });
  } catch (error) {
    console.error("[EVENT_ADMINS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// POST /api/events/[id]/admins - Inviter un admin
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

    const { id: eventId } = await params;
    const body = await req.json();
    const { email, permissions } = body;

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { name: true, organizerId: true }
    });

    if (!event) return new NextResponse("Event not found", { status: 404 });
    if (event.organizerId !== session.user.id) return new NextResponse("Seul l'organisateur peut inviter des admins", { status: 403 });

    // Créer l'invitation
    const invitation = await prisma.eventInvitation.upsert({
      where: { eventId_email: { eventId, email } },
      update: { permissions, status: "PENDING" },
      create: {
        eventId,
        email,
        permissions,
        invitedById: session.user.id
      }
    });

    // Chercher si l'utilisateur existe déjà pour créer une notification interne
    const targetUser = await prisma.user.findUnique({ where: { email } });
    if (targetUser) {
      await prisma.notification.create({
        data: {
          userId: targetUser.id,
          type: "INVITATION",
          title: "Invitation Admin",
          message: `Vous avez été invité à gérer l'événement "${event.name}"`,
          data: { eventId, invitationId: invitation.id, type: "EVENT_ADMIN" }
        }
      });
    }

    // Envoyer l'email
    try {
        await sendEmail({
            to: email,
            subject: `Invitation Admin : ${event.name}`,
            text: `Bonjour, vous avez été invité à gérer l'événement "${event.name}" sur EventFlow Pro. Veuillez vous connecter pour accepter l'invitation.`,
            html: `<h1>Invitation Admin</h1><p>Vous avez été invité à gérer l'événement <strong>${event.name}</strong> sur EventFlow Pro.</p><p>Connectez-vous à votre espace pour accepter l'invitation.</p>`
        });
    } catch (emailError) {
        console.error("Email send failed but invitation created", emailError);
    }

    return NextResponse.json(invitation);
  } catch (error) {
    console.error("[EVENT_ADMINS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// DELETE /api/events/[id]/admins - Supprimer un admin ou une invitation
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

    const { id: eventId } = await params;
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const invitationId = searchParams.get("invitationId");

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { organizerId: true }
    });

    if (!event || event.organizerId !== session.user.id) return new NextResponse("Forbidden", { status: 403 });

    if (userId) {
      // Supprimer l'admin (déconnecter l'utilisateur de la relation admins de l'event)
      await prisma.event.update({
        where: { id: eventId },
        data: {
          admins: { disconnect: { id: userId } }
        }
      });
      // Supprimer aussi l'invitation correspondante pour être propre
      const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
      if (user?.email) {
        await prisma.eventInvitation.deleteMany({
          where: { eventId, email: user.email }
        });
      }
    } else if (invitationId) {
      await prisma.eventInvitation.delete({
        where: { id: invitationId }
      });
    }

    return new NextResponse("Deleted", { status: 200 });
  } catch (error) {
    console.error("[EVENT_ADMINS_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
