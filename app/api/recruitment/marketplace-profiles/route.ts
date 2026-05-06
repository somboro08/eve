import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type"); // talent, provider, sponsor

    let where: any = {};
    
    if (type === 'talent') where.listAsTalent = true;
    else if (type === 'provider') where.listAsProvider = true;
    else if (type === 'sponsor') where.listAsSponsor = true;

    const profiles = await prisma.marketplaceProfile.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            image: true,
            professionalTitle: true,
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
