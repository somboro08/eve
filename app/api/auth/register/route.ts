import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import prisma from "@/lib/prisma";
// import { UserRole } from "@prisma/client"; // REMOVE THIS IMPORT

const VALID_USER_ROLES = ['INDIVIDUAL', 'ORGANIZATION']; // Define valid roles manually as strings

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      email,
      password,
      role, // role will be a string like "INDIVIDUAL" or "ORGANIZATION"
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
      website,
      contactPersonName,
      contactPersonEmail,
      orgPhoneNumber, // Differentiate from individual's phone number
    } = body;

    // 1. Validate essential fields
    if (!email || !password || !role) {
      return new NextResponse("Missing email, password, or role", { status: 400 });
    }

    console.log("[REGISTER_API] Received role:", role); // Log to confirm role string
    // console.log("[REGISTER_API] UserRole from Prisma client:", UserRole); // This log is no longer needed/relevant for the fix

    // Use the manually defined VALID_USER_ROLES array for validation
    if (!VALID_USER_ROLES.includes(role)) {
      return new NextResponse("Invalid user role provided", { status: 400 });
    }

    // 2. Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ message: "User with this email already exists" }, { status: 409 });
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Determine user's display name based on role for initial setup
    let userName: string | undefined;
    if (role === 'INDIVIDUAL' && firstName && lastName) { // Use string literal for role check
      userName = `${firstName} ${lastName}`;
    } else if (role === 'ORGANIZATION' && organizationName) { // Use string literal for role check
      userName = organizationName;
    }

    // 4. Create User
    const user = await prisma.user.create({
      data: {
        email,
        hashedPassword,
        role: role, // Pass the string directly; Prisma will map it to the enum
        name: userName, // Set initial name
      },
    });

    // 5. Conditionally Create Profile
    if (role === 'INDIVIDUAL') { // Use string literal for role check
      await prisma.individualProfile.create({
        data: {
          userId: user.id,
          firstName,
          lastName,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
          gender,
          address,
          phoneNumber,
        },
      });
    } else if (role === 'ORGANIZATION') { // Use string literal for role check
      await prisma.organizationProfile.create({
        data: {
          userId: user.id,
          organizationName,
          industry,
          website,
          contactPersonName,
          contactPersonEmail,
          phoneNumber: orgPhoneNumber, // Use orgPhoneNumber for organization
        },
      });
    }

    return NextResponse.json({ message: "User registered successfully", user: { id: user.id, email: user.email, role: user.role } }, { status: 201 });
  } catch (error: any) {
    console.error("Registration error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
