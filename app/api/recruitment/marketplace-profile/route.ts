import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const profile = await prisma.marketplaceProfile.findUnique({
      where: { userId: session.user.id },
    });

    return NextResponse.json(profile || null);
  } catch (error) {
    console.error("[MARKETPLACE_PROFILE_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { 
      bio, headline, profilePictureUrl, portfolioUrls,
      skills, servicesOffered, hourlyRate, dailyRate, projectRate,
      currency, availabilityStatus, listAsTalent, listAsProvider, listAsSponsor,
      experienceYears, certifications, companyName, companyWebsite, industry,
      sponsorshipInterests, minSponsorshipAmount
    } = body;

    const profile = await prisma.marketplaceProfile.upsert({
      where: { userId: session.user.id },
      update: {
        bio, headline, profilePictureUrl, portfolioUrls,
        skills, servicesOffered, hourlyRate, dailyRate, projectRate,
        currency, availabilityStatus, listAsTalent, listAsProvider, listAsSponsor,
        experienceYears, certifications, companyName, companyWebsite, industry,
        sponsorshipInterests, minSponsorshipAmount,
        updatedAt: new Date(),
      },
      create: {
        userId: session.user.id,
        bio, headline, profilePictureUrl, portfolioUrls,
        skills, servicesOffered, hourlyRate, dailyRate, projectRate,
        currency, availabilityStatus, listAsTalent, listAsProvider, listAsSponsor,
        experienceYears, certifications, companyName, companyWebsite, industry,
        sponsorshipInterests, minSponsorshipAmount,
      },
    });

    return NextResponse.json(profile);
  } catch (error) {
    console.error("[MARKETPLACE_PROFILE_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
