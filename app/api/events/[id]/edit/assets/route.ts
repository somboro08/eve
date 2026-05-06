import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/events/[id]/assets - Get all event assets for a specific event
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { id } = resolvedParams;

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

    const assets = await prisma.eventAsset.findMany({
      where: { eventId: id },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(assets, { status: 200 });
  } catch (error) {
    console.error("Error fetching event assets:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching event assets." },
      { status: 500 }
    );
  }
}

// POST /api/events/[id]/assets - Add a new event asset to a specific event
export async function POST(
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
      select: { organizerId: true },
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

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const name = formData.get('name') as string;
    const description = formData.get('description') as string | null;
    const assetType = formData.get('type') as string; // Optional type from client or derive from file

    if (!file || !name) {
      return NextResponse.json(
        { message: "Le nom et le fichier sont requis pour un actif d'événement." },
        { status: 400 }
      );
    }

    // Upload the file using the /api/upload endpoint
    const uploadFormData = new FormData();
    uploadFormData.append('file', file);
    const uploadResponse = await fetch(`${request.nextUrl.origin}/api/upload`, {
      method: 'POST',
      body: uploadFormData,
    });

    if (!uploadResponse.ok) {
      const errorData = await uploadResponse.json();
      return NextResponse.json(
        { message: errorData.error || "Échec du téléchargement du fichier." },
        { status: uploadResponse.status }
      );
    }

    const { url } = await uploadResponse.json();
    const type = assetType || file.type.split('/')[0] || 'unknown'; // Derive type from mimetype

    // Generate a unique short code
    const generateUniqueCode = (length = 6) => {
      let result = '';
      const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      const charactersLength = characters.length;
      for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
      }
      return result;
    };
    let uniqueCode = generateUniqueCode();
    // Ensure the code is truly unique in the database
    let codeExists = await prisma.eventAsset.findUnique({ where: { code: uniqueCode } });
    while (codeExists) {
      uniqueCode = generateUniqueCode();
      codeExists = await prisma.eventAsset.findUnique({ where: { code: uniqueCode } });
    }

    const newAsset = await prisma.eventAsset.create({
      data: {
        name,
        type,
        url,
        description,
        code: uniqueCode,
        eventId: id,
      },
    });

    return NextResponse.json(newAsset, { status: 201 });
  } catch (error) {
    console.error("Error adding event asset:", error);
    return NextResponse.json(
      { message: "Une erreur est survenue lors de l'ajout de l'actif." },
      { status: 500 }
    );
  }
}
