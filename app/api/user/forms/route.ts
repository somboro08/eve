import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const forms = await prisma.form.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        _count: {
          select: {
            responses: { where: { completedAt: { not: null } } },
          },
        },
        event: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    return NextResponse.json(forms);
  } catch (error) {
    console.error("Error fetching user forms:", error);
    return NextResponse.json({ message: "Error" }, { status: 500 });
  }
}
