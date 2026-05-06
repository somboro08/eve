import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";
import { UserRole } from "@prisma/client";

// GET /api/profile - Fetch user's profile details including role-specific profile
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const userId = session.user.id;

    // Fetch user with their role and conditionally include their specific profile
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        professionalTitle: true,
        bio: true,
        linkedinUrl: true,
        githubUrl: true,
        websiteUrl: true,
        image: true,
        individualProfile: user.role === UserRole.INDIVIDUAL ? true : false,
        organizationProfile: user.role === UserRole.ORGANIZATION ? true : false,
      },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error("Error fetching profile:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

// PATCH /api/profile - Update user's profile details including role-specific profile
export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const {
      name,
      professionalTitle,
      bio,
      linkedinUrl,
      githubUrl,
      websiteUrl,
      image,
      // Individual Profile fields
      firstName,
      lastName,
      dateOfBirth,
      gender,
      address,
      phoneNumber,
      // Organization Profile fields
      organizationName,
      industry,
      orgWebsite, // Use a distinct name to avoid conflict with user.websiteUrl
      contactPersonName,
      contactPersonEmail,
      orgPhoneNumber, // Use a distinct name
      orgLogo, // Use a distinct name
    } = body;

    // Fetch the user to determine their role
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    const updateOperations = [];

    // Update common User fields
    updateOperations.push(
      prisma.user.update({
        where: { id: userId },
        data: {
          name: name ?? undefined,
          professionalTitle: professionalTitle ?? undefined,
          bio: bio ?? undefined,
          linkedinUrl: linkedinUrl ?? undefined,
          githubUrl: githubUrl ?? undefined,
          websiteUrl: websiteUrl ?? undefined,
          image: image ?? undefined,
        },
      })
    );

    // Conditionally update role-specific profile
    if (user.role === UserRole.INDIVIDUAL) {
      updateOperations.push(
        prisma.individualProfile.update({
          where: { userId: userId },
          data: {
            firstName: firstName ?? undefined,
            lastName: lastName ?? undefined,
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
            gender: gender ?? undefined,
            address: address ?? undefined,
            phoneNumber: phoneNumber ?? undefined,
            profilePicture: image ?? undefined, // Assuming image from user is profilePicture for individual
          },
        })
      );
    } else if (user.role === UserRole.ORGANIZATION) {
      updateOperations.push(
        prisma.organizationProfile.update({
          where: { userId: userId },
          data: {
            organizationName: organizationName ?? undefined,
            industry: industry ?? undefined,
            website: orgWebsite ?? undefined,
            contactPersonName: contactPersonName ?? undefined,
            contactPersonEmail: contactPersonEmail ?? undefined,
            phoneNumber: orgPhoneNumber ?? undefined,
            logo: orgLogo ?? undefined, // Assuming image from user is logo for organization
          },
        })
      );
    }

    // Execute all update operations in a transaction if necessary, or individually
    // For simplicity, executing individually. Consider transaction for atomicity.
    const [updatedUser, ..._] = await prisma.$transaction(updateOperations);

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("Error updating profile:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
