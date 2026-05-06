import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ notificationId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

    const { notificationId } = await params;

    const notification = await prisma.notification.findUnique({
      where: { id: notificationId }
    });

    if (!notification || notification.userId !== session.user.id) {
      return new NextResponse("Notification not found", { status: 404 });
    }

    const data = notification.data as any;
    if (data?.type !== "EVENT_ADMIN" || !data?.invitationId) {
      return new NextResponse("Invalid invitation", { status: 400 });
    }

    const invitation = await prisma.eventInvitation.findUnique({
      where: { id: data.invitationId }
    });

    if (!invitation || invitation.status !== "PENDING") {
      return new NextResponse("Invitation expired or already processed", { status: 400 });
    }

    // Accepter l'invitation
    await prisma.$transaction([
      // 1. Ajouter l'utilisateur aux admins de l'event
      prisma.event.update({
        where: { id: invitation.eventId },
        data: {
          admins: { connect: { id: session.user.id } }
        }
      }),
      // 2. Mettre à jour le statut de l'invitation
      prisma.eventInvitation.update({
        where: { id: invitation.id },
        data: { status: "ACCEPTED" }
      }),
      // 3. Marquer la notification comme lue
      prisma.notification.update({
        where: { id: notificationId },
        data: { read: true }
      })
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[NOTIFICATION_ACCEPT]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
