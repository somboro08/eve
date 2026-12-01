"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import { revalidatePath } from "next/cache";

export async function getEventForm(eventId: string) {
  return await prisma.form.findFirst({
    where: { eventId },
    include: { _count: { select: { responses: { where: { completedAt: { not: null } } } } } }
  });
}

export async function saveEventForm(eventId: string, data: { name: string, content: any, status: string }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  const existing = await prisma.form.findFirst({ where: { eventId } });

  if (existing) {
    return await prisma.form.update({
      where: { id: existing.id },
      data: {
        name: data.name,
        content: data.content,
        status: data.status,
        publishedAt: data.status === 'published' ? new Date() : existing.publishedAt
      }
    });
  } else {
    return await prisma.form.create({
      data: {
        eventId,
        userId: session.user.id,
        name: data.name,
        content: data.content,
        status: data.status,
        publishedAt: data.status === 'published' ? new Date() : null
      }
    });
  }
}
