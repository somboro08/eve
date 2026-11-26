import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

async function loadEmailForUser(emailId: string, userId: string) {
  const email = await prisma.emailMessage.findUnique({
    where: { id: emailId },
    include: {
      event: {
        select: {
          organizerId: true,
          admins: { select: { id: true } },
        },
      },
    },
  });

  if (!email) return { email: null, allowed: false };
  const allowed =
    email.organizerId === userId ||
    email.event.organizerId === userId ||
    email.event.admins.some((admin) => admin.id === userId);
  return { email, allowed };
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ emailId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { emailId } = await context.params;
  const { email, allowed } = await loadEmailForUser(emailId, session.user.id);
  if (!email) {
    return NextResponse.json({ message: "Email introuvable." }, { status: 404 });
  }
  if (!allowed) {
    return NextResponse.json({ message: "Accès refusé." }, { status: 403 });
  }

  try {
    await prisma.emailMessage.delete({ where: { id: emailId } });
    return NextResponse.json({ message: "Email supprimé." });
  } catch (error) {
    console.error("Error deleting email:", error);
    return NextResponse.json(
      { message: "Impossible de supprimer l'email." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ emailId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { emailId } = await context.params;
  const { email, allowed } = await loadEmailForUser(emailId, session.user.id);
  if (!email) {
    return NextResponse.json({ message: "Email introuvable." }, { status: 404 });
  }
  if (!allowed) {
    return NextResponse.json({ message: "Accès refusé." }, { status: 403 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Corps de requête invalide." }, { status: 400 });
  }

  const data: any = {};
  if (typeof body.subject === "string" && body.subject.trim()) data.subject = body.subject.trim();
  if (typeof body.content === "string" && body.content.trim()) data.content = body.content.trim();
  if (typeof body.category === "string") data.category = body.category;
  if (Array.isArray(body.recipients)) {
    data.recipients = body.recipients
      .map((recipient: any) =>
        typeof recipient === "string" ? recipient : recipient?.email
      )
      .filter((value: unknown): value is string => typeof value === "string" && value.length > 0);
  }
  if (Array.isArray(body.links)) {
    data.links = body.links.filter((link: unknown): link is string => typeof link === "string");
  }
  if (Array.isArray(body.attachments)) {
    data.attachments = body.attachments.filter(
      (attachment: unknown): attachment is string => typeof attachment === "string"
    );
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ message: "Aucune modification fournie." }, { status: 400 });
  }

  try {
    const updated = await prisma.emailMessage.update({
      where: { id: emailId },
      data,
    });
    return NextResponse.json({ email: updated });
  } catch (error) {
    console.error("Error updating email:", error);
    return NextResponse.json(
      { message: "Impossible de mettre à jour l'email." },
      { status: 500 }
    );
  }
}
