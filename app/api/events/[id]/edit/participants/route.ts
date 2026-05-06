import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/events/[id]/edit/participants - Get all participants for a specific event
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Non autorisé" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { id } = resolvedParams;

  try {
    const event = await prisma.event.findUnique({
      where: { id },
      select: {
        organizerId: true,
        forms: {
          select: {
            id: true,
            responses: true, // Fetch responses for linked forms
          },
        },
      },
    });

    if (!event) {
      return NextResponse.json({ message: "Événement non trouvé." }, { status: 404 });
    }

    if (event.organizerId !== session.user.id) {
      return NextResponse.json(
        { message: "Interdit: Vous n'êtes pas l'organisateur de cet événement." },
        { status: 403 }
      );
    }

    const directParticipants = await prisma.participant.findMany({
      where: { eventId: id },
      orderBy: { name: "asc" },
    });

    const formParticipants: { id: string; name: string; email: string; status: string; registrationDate: string; source: string; }[] = [];
    const seenEmails = new Set<string>(directParticipants.map(p => p.email));

    // Extract participants from form responses
    for (const form of event.forms) {
      for (const response of form.responses) {
        // Assuming 'name' and 'email' fields in the form answers
        const answers = response.answers as any; // Cast to any to access properties
        const name = answers.name || answers.fullName || answers.firstName + ' ' + answers.lastName || 'Anonyme';
        const email = answers.email || answers.respondentEmail;

        if (email && !seenEmails.has(email)) {
          formParticipants.push({
            id: response.id, // Use response ID as participant ID for form submissions
            name: name,
            email: email,
            status: 'FORM_SUBMITTED', // A new status for form-based participants
            registrationDate: response.createdAt.toISOString(),
            source: `Formulaire (${form.id.slice(-4)})`,
          });
          seenEmails.add(email);
        }
      }
    }

    const combinedParticipants = [...directParticipants, ...formParticipants];
    // Sort by name for consistency
    combinedParticipants.sort((a, b) => a.name.localeCompare(b.name));

    return NextResponse.json(combinedParticipants, { status: 200 });
  } catch (error) {
    console.error("Error fetching participants:", error);
    return NextResponse.json(
      { message: "Une erreur est survenue lors de la récupération des participants." },
      { status: 500 }
    );
  }
}


// POST /api/events/[id]/participants - Add a new participant to a specific event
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
  const { name, email } = await request.json();

  if (!name || !email) {
    return NextResponse.json(
      { message: "Name and email are required for participant." },
      { status: 400 }
    );
  }

  try {
    const event = await prisma.event.findUnique({
      where: { id },
      select: { organizerId: true },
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

    try {
      const newParticipant = await prisma.participant.create({
        data: {
          name,
          email,
          eventId: id,
        },
      });

      return NextResponse.json(newParticipant, { status: 201 });
    } catch (error: any) {
      if (error.code === 'P2002') {
        return NextResponse.json(
          { message: "Un participant avec cet email existe déjà pour cet événement." },
          { status: 409 }
        );
      }
      throw error;
    }
  } catch (error) {
    console.error("Error adding participant:", error);
    return NextResponse.json(
      { message: "Something went wrong while adding participant." },
      { status: 500 }
    );
  }
}
