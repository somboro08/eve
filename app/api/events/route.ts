import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";
import { hasOversizedUpload, IMAGE_MIME_TYPES, storePublicUpload } from "@/lib/uploads";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (hasOversizedUpload(request)) {
      return NextResponse.json({ message: "Fichier trop volumineux." }, { status: 413 });
    }
    const formData = await request.formData();

    const name = formData.get("name")?.toString();
    const description = formData.get("description")?.toString();
    const date = formData.get("date")?.toString();
    const endDate = formData.get("endDate")?.toString();
    const location = formData.get("location")?.toString();
    const virtualLink = formData.get("virtualLink")?.toString();
    const modality = formData.get("modality")?.toString();
    const category = formData.get("category")?.toString();
    const maxAttendees = formData.get("maxAttendees")?.toString();
    const price = formData.get("price")?.toString();
    const tags = formData.get("tags")?.toString(); 
    const formId = formData.get("formId")?.toString();
    
    const imageEntry = formData.get("image");
    if (imageEntry && !(imageEntry instanceof File)) {
      return NextResponse.json({ message: "Invalid image upload." }, { status: 400 });
    }
    const imageFile = imageEntry instanceof File && imageEntry.size > 0 ? imageEntry : null;

    // --- Validation ---
    if (!name || !name.trim()) {
      return NextResponse.json({ message: "Event name is required" }, { status: 400 });
    }
    if (!date) {
      return NextResponse.json({ message: "Event date is required" }, { status: 400 });
    }

    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return NextResponse.json({ message: "Invalid start date format" }, { status: 400 });
    }
    
    let parsedEndDate: Date | null = null;
    if(endDate) {
        parsedEndDate = new Date(endDate);
        if (isNaN(parsedEndDate.getTime())) {
            return NextResponse.json({ message: "Invalid end date format" }, { status: 400 });
        }
    }

    // --- File Handling ---
    let imageUrl: string | null = null;
    if (imageFile) {
      const uploadedImage = await storePublicUpload(imageFile, IMAGE_MIME_TYPES);
      if (!uploadedImage.ok) {
        return NextResponse.json({ message: uploadedImage.error }, { status: 400 });
      }
      imageUrl = uploadedImage.url;
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    // --- Database Creation ---
    const newEvent = await prisma.event.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        date: parsedDate,
        endDate: parsedEndDate,
        location: location?.trim() || null,
        virtualLink: virtualLink?.trim() || null,
        modality: modality || null,
        category: category || null,
        price: price ? parseFloat(price) : null,
        capacity: maxAttendees ? parseInt(maxAttendees, 10) : null,
        tags: tags || null, 
        imageUrl: imageUrl,
        organizerId: user.id,
        forms: formId ? {
          connect: { id: formId }
        } : undefined,
      },
      include: {
        organizer: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json({ message: "Event created successfully", event: newEvent }, { status: 201 });

  } catch (error) {
    console.error("Error creating event:", error);
    if (error instanceof Error) {
        if (error.message.includes("Unique constraint")) {
            return NextResponse.json({ message: "An event with similar details already exists." }, { status: 409 });
        }
    }
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
