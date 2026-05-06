import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// POST /api/events/[id]/communication/send-email - Send email to all participants of a specific event
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { id } = resolvedParams;
  const { subject, body } = await request.json();

  if (!subject || !body) {
    return NextResponse.json(
      { message: "Subject and body are required for the email." },
      { status: 400 }
    );
  }

  try {
    const event = await prisma.event.findUnique({
      where: { id },
      select: { organizerId: true, participants: { select: { email: true } } },
    });

    if (!event) {
      return NextResponse.json({ message: "Event not found." }, { status: 404 });
    }

    if (event.organizerId !== session.user.id) {
      return NextResponse.json(
        { message: "Forbidden: You are not the organizer of this event." },
        { status: 403 }
      );
    }

    const participantEmails = event.participants.map(p => p.email).filter(Boolean) as string[];

    // In a real application, you would integrate an email sending service here
    // For now, we'll just log the email details
    console.log(`Sending email to ${participantEmails.length} participants for event ${id}:`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${body}`);
    console.log(`Recipients: ${participantEmails.join(', ')}`);

    // Simulate sending email
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay

    return NextResponse.json({ message: "Email sending simulated successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error sending email:", error);
    return NextResponse.json(
      { message: "Something went wrong while sending email." },
      { status: 500 }
    );
  }
}
