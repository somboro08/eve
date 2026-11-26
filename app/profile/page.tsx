import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import { redirect } from "next/navigation";
import ProfileClientPage from "./ProfileClientPage"; // We'll create this for client-side interactions
import prisma from "@/lib/prisma";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) { // Ensure session and user ID exist
    redirect("/api/auth/signin");
  }

  // Fetch user data from the database
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      individualProfile: true, // Eagerly load individual profile
      organizationProfile: true, // Eagerly load organization profile
      experiences: {
        orderBy: { startDate: 'desc' }
      },
      education: {
        orderBy: { startDate: 'desc' }
      },
      events: { // Events created by the user
        orderBy: { date: 'desc' },
        include: {
          _count: {
            select: { participants: true },
          },
        },
      }
    },
  });

  if (!user) {
    // This should ideally not happen if session.user.id is valid
    // but good for defensive programming
    redirect("/api/auth/signin");
  }

  // Pass only serializable data to the client component
  // Ensure all Date objects are converted to ISO strings
  const serializableUser = {
    ...user,
    role: user.role, // Ensure role is included
    emailVerified: user.emailVerified?.toISOString() || null,
    individualProfile: user.individualProfile ? {
      ...user.individualProfile,
      dateOfBirth: user.individualProfile.dateOfBirth?.toISOString() || null,
    } : null,
    organizationProfile: user.organizationProfile ? {
      ...user.organizationProfile,
    } : null,
    // Add createdAt and updatedAt if they exist on your User model
    // createdAt: user.createdAt?.toISOString() || null,
    // updatedAt: user.updatedAt?.toISOString() || null,
    experiences: user.experiences.map(exp => ({
      ...exp,
      startDate: exp.startDate.toISOString(),
      endDate: exp.endDate?.toISOString() || null,
    })),
    education: user.education.map(edu => ({
      ...edu,
      startDate: edu.startDate.toISOString(),
      endDate: edu.endDate?.toISOString() || null,
    })),
    events: user.events.map(event => ({
      ...event,
      date: event.date?.toISOString() || '',
      participants: event._count?.participants ?? 0,
      status: 'published' as const, // Ajout d'un statut par défaut
      // Add createdAt and updatedAt if they exist on your Event model
      // createdAt: event.createdAt.toISOString(),
      // updatedAt: event.updatedAt.toISOString(),
    }))
  };

  return <ProfileClientPage user={serializableUser} />;
}
