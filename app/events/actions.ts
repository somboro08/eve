"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";

export async function getEventById(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      organizer: {
        select: { id: true, name: true, email: true, image: true },
      },
      admins: {
        select: { id: true, name: true, email: true, image: true },
      },
      eventStaff: true,
      eventSpeakers: true,
      eventSponsors: true,
      eventProviders: true,
      agendaItems: true,
      participants: {
        take: 5, // Just for overview
      },
      _count: {
        select: {
          participants: true,
          eventStaff: true,
          eventSpeakers: true,
          eventSponsors: true,
        }
      }
    },
  });

  if (!event) return null;

  // Check authorization
  const isAdmin = event.organizerId === session.user.id || 
                  event.admins.some(admin => admin.id === session.user.id);
  
  if (!isAdmin) throw new Error("Forbidden");

  return event;
}
