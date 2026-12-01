import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/forms/[formId] - Get a specific form by ID
export async function GET(
  req: Request,
  { params }: { params: Promise<{ formId: string }> }
) {
  try {
    const { formId } = await params;
    if (!formId) {
      return new NextResponse("Form ID is required", { status: 400 });
    }

    const form = await prisma.form.findUnique({
      where: { id: formId },
      select: {
        id: true,
        name: true,
        content: true,
        status: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
        userId: true,
      },
    });

    if (!form) {
      return new NextResponse("Form not found", { status: 404 });
    }

    const formAccess = (form.content as { access?: { visibility?: string } } | null)?.access?.visibility;
    if (form.status === "published" && formAccess && formAccess !== "public") {
      return new NextResponse("Form not found", { status: 404 });
    }

    if (form.status !== "published") {
      const session = await getServerSession(authOptions);
      if (!session?.user?.id || session.user.id !== form.userId) {
        return new NextResponse("Form not found", { status: 404 });
      }
    }

    const { userId: _userId, ...publicForm } = form;
    return NextResponse.json(publicForm);
  } catch (error) {
    console.error("[FORM_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// PATCH /api/forms/[formId] - Update a specific form
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ formId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { formId } = await params; // Destructure formId directly
    if (!formId) {
      return new NextResponse("Form ID is required", { status: 400 });
    }

    const body = await req.json();
    const { name, content, status, publishedAt } = body;

    const updatedForm = await prisma.form.update({
      where: {
        id: formId,
        userId: session.user.id, // Ensure user owns the form
      },
      data: {
        name: name || undefined, // Only update if provided
        content: content || undefined,
        status: status || undefined,
        publishedAt: publishedAt || undefined,
        updatedAt: new Date(), // Always update updatedAt
      },
    });

    return NextResponse.json(updatedForm);
  } catch (error) {
    console.error("[FORM_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// DELETE /api/forms/[formId] - Delete a specific form
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ formId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { formId } = await params; // Destructure formId directly
    if (!formId) {
      return new NextResponse("Form ID is required", { status: 400 });
    }

    await prisma.form.delete({
      where: {
        id: formId,
        userId: session.user.id, // Ensure user owns the form
      },
    });

    return new NextResponse("Form deleted", { status: 200 });
  } catch (error) {
    console.error("[FORM_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
