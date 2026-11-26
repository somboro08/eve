import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

const profileUserSelect = {
  id: true,
  name: true,
  image: true,
  email: true,
  professionalTitle: true,
  bio: true,
  linkedinUrl: true,
  githubUrl: true,
  websiteUrl: true,
  experiences: {
    orderBy: { startDate: "desc" },
  },
  education: {
    orderBy: { startDate: "desc" },
  },
  staffListing: {
    select: { id: true, rating: true, reviewsCount: true, experience: true },
  },
} as const;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type"); // talent, provider, sponsor
    const id = searchParams.get("id");

    // Detail view for a single marketplace profile.
    if (id) {
      const profile = await prisma.marketplaceProfile.findUnique({
        where: { id },
        include: {
          user: { select: profileUserSelect },
        },
      });

      if (!profile) {
        return NextResponse.json(
          { error: "Profil introuvable" },
          { status: 404 }
        );
      }

      return NextResponse.json(profile);
    }

    let where: any = {};

    if (type === 'talent') where.listAsTalent = true;
    else if (type === 'provider') where.listAsProvider = true;
    else if (type === 'sponsor') where.listAsSponsor = true;

    const profiles = await prisma.marketplaceProfile.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            professionalTitle: true,
            staffListing: {
              select: { id: true },
            },
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(profiles);
  } catch (error) {
    console.error("[MARKETPLACE_PROFILES_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
