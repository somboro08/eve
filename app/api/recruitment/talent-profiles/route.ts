import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const body = await request.json();
    const { bio, experience: experiences, education: educations, skillNames } = body;

    // Validate input
    if (!bio) {
      return NextResponse.json({ error: 'Bio is required' }, { status: 400 });
    }

    // Check if a TalentProfile already exists for this user
    const existingTalentProfile = await prisma.talentProfile.findUnique({
      where: { userId: userId },
    });

    if (existingTalentProfile) {
      return NextResponse.json({ error: 'Talent profile already exists for this user. Use PUT to update.' }, { status: 409 });
    }

    // Create TalentProfile
    const newTalentProfile = await prisma.talentProfile.create({
      data: {
        userId: userId,
        bio: bio,
        skills: skillNames && Array.isArray(skillNames) ? skillNames.join(',') : null,
      },
    });

    // Create Experiences
    if (experiences && Array.isArray(experiences)) {
      await prisma.experience.createMany({
        data: experiences.map((exp: any) => ({
          ...exp,
          userId: userId, // Experience is linked to User, not TalentProfile
        })),
      });
    }

    // Create Education
    if (educations && Array.isArray(educations)) {
      await prisma.education.createMany({
        data: educations.map((edu: any) => ({
          ...edu,
          userId: userId, // Education is linked to User, not TalentProfile
        })),
      });
    }

    // Fetch the complete TalentProfile with new experiences and education, linked via User
    const fullTalentProfile = await prisma.talentProfile.findUnique({
      where: { id: newTalentProfile.id },
      include: {
        user: {
          include: {
            experiences: true,
            education: true,
          },
        },
        // Skills are now a string field, no direct include for relation
      },
    });

    // Manually parse skills string into an array for the response
    const responseTalentProfile = {
      ...fullTalentProfile,
      skills: fullTalentProfile?.skills ? fullTalentProfile.skills.split(',') : [],
    };

    return NextResponse.json(responseTalentProfile, { status: 201 });

  } catch (error) {
    console.error('Error creating talent profile:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur lors de la création du profil talent' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id'); // Get ID if fetching a single profile
    const userId = searchParams.get('userId'); // Get userId if fetching profile by user ID

    const includeRelations = {
      user: {
        include: {
          experiences: true,
          education: true,
          individualProfile: true,
        },
      },
      staffRoles: true,
      speakerRoles: true,
      providerRoles: true,
    };

    if (id) {
      // Fetch single TalentProfile by its ID
      const talentProfile = await prisma.talentProfile.findUnique({
        where: { id: id },
        include: includeRelations,
      });

      if (!talentProfile) {
        return NextResponse.json({ error: 'Talent profile non trouvé' }, { status: 404 });
      }
      const responseTalentProfile = {
        ...talentProfile,
        skills: talentProfile.skills ? talentProfile.skills.split(',') : [],
      };
      return NextResponse.json(responseTalentProfile, { status: 200 });
    } else if (userId) {
      // Fetch single TalentProfile by User ID
      const talentProfile = await prisma.talentProfile.findUnique({
        where: { userId: userId },
        include: includeRelations,
      });

      if (!talentProfile) {
        return NextResponse.json({ error: 'Talent profile non trouvé pour cet utilisateur' }, { status: 404 });
      }
      const responseTalentProfile = {
        ...talentProfile,
        skills: talentProfile.skills ? talentProfile.skills.split(',') : [],
      };
      return NextResponse.json(responseTalentProfile, { status: 200 });
    } else {
      // Fetch all TalentProfiles with filtering, search, and pagination
      const q = searchParams.get('q') || '';
      const skillsFilter = searchParams.get('skills') || '';
      const available = searchParams.get('available'); // 'true', 'false', or null/undefined
      const page = parseInt(searchParams.get('page') || '1');
      const pageSize = parseInt(searchParams.get('pageSize') || '12');

      const skip = (page - 1) * pageSize;

      const where: any = {
        OR: [], // Initialize OR for combined search
      };

      // General search query 'q'
      if (q) {
        where.OR.push(
          { bio: { contains: q, mode: 'insensitive' } },
          { skills: { contains: q, mode: 'insensitive' } },
          { user: { name: { contains: q, mode: 'insensitive' } } },
          { user: { professionalTitle: { contains: q, mode: 'insensitive' } } },
        );
      }

      // Skills filter (comma-separated)
      if (skillsFilter) {
        const skillsArray = skillsFilter.split(',').map(s => s.trim()).filter(Boolean);
        if (skillsArray.length > 0) {
          // For each skill, check if the skills string contains it
          where.OR.push(...skillsArray.map(skill => ({
            skills: { contains: skill, mode: 'insensitive' }
          })));
        }
      }

      // Availability filter
      if (available !== null) {
        where.isAvailable = available === 'true';
      }

      // If no specific search or filter criteria provided, ensure OR is empty to avoid fetching everything without explicit conditions.
      // Or if OR is empty, we don't want to apply it unless other conditions exist.
      // If `where.OR` is empty, remove it to avoid empty `OR: []` which queries nothing.
      if (where.OR.length === 0) {
          delete where.OR;
      }

      const [talentProfiles, totalCount] = await Promise.all([
        prisma.talentProfile.findMany({
          where: where,
          include: includeRelations,
          skip: skip,
          take: pageSize,
          orderBy: {
            user: {
              name: 'asc', // Order by user name for consistency
            }
          }
        }),
        prisma.talentProfile.count({ where: where }),
      ]);

      const responseTalentProfiles = talentProfiles.map(profile => ({
        ...profile,
        skills: profile.skills ? profile.skills.split(',') : [],
      }));
      
      return NextResponse.json({
        talentProfiles: responseTalentProfiles,
        totalCount: totalCount,
        pageSize: pageSize,
        currentPage: page,
        totalPages: Math.ceil(totalCount / pageSize),
        popularSkills: [], // Placeholder for now, as robust implementation is complex with string[]
      }, { status: 200 });
    }
  } catch (error) {
    console.error('Error fetching talent profiles:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur lors de la récupération des profils talents' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const body = await request.json();
    const { bio, skillNames, experience: experiences, education: educations } = body;

    // Find the talent profile to update
    const existingTalentProfile = await prisma.talentProfile.findUnique({
      where: { userId: userId },
      // The skills field is now a string, not a relation, so it doesn't need to be included here for direct access
    });

    if (!existingTalentProfile) {
      return NextResponse.json({ error: 'Talent profile non trouvé pour cet utilisateur' }, { status: 404 });
    }

    // Update basic TalentProfile fields
    const updatedTalentProfile = await prisma.talentProfile.update({
      where: { id: existingTalentProfile.id },
      data: {
        bio: bio ?? existingTalentProfile.bio,
        skills: skillNames && Array.isArray(skillNames) ? skillNames.join(',') : existingTalentProfile.skills,
      },
    });

    // --- Update Experiences (Replace strategy) ---
    if (experiences && Array.isArray(experiences)) {
      // Delete existing experiences for the user
      await prisma.experience.deleteMany({
        where: { userId: userId },
      });
      // Create new experiences
      await prisma.experience.createMany({
        data: experiences.map((exp: any) => ({
          ...exp,
          userId: userId,
        })),
      });
    }

    // --- Update Education (Replace strategy) ---
    if (educations && Array.isArray(educations)) {
      // Delete existing education for the user
      await prisma.education.deleteMany({
        where: { userId: userId },
      });
      // Create new education
      await prisma.education.createMany({
        data: educations.map((edu: any) => ({
          ...edu,
          userId: userId,
        })),
      });
    }

    // Fetch the complete updated TalentProfile
    const fullUpdatedTalentProfile = await prisma.talentProfile.findUnique({
      where: { id: updatedTalentProfile.id },
      include: {
        user: {
          include: {
            experiences: true,
            education: true,
          },
        },
        // Skills are now a string field, no direct include for relation
      },
    });

    // Manually parse skills string into an array for the response
    const responseTalentProfile = {
      ...fullUpdatedTalentProfile,
      skills: fullUpdatedTalentProfile?.skills ? fullUpdatedTalentProfile.skills.split(',') : [],
    };

    return NextResponse.json(responseTalentProfile, { status: 200 });

  } catch (error) {
    console.error('Error updating talent profile:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur lors de la mise à jour du profil talent' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    // Check if a TalentProfile exists for this user
    const existingTalentProfile = await prisma.talentProfile.findUnique({
      where: { userId: userId },
    });

    if (!existingTalentProfile) {
      return NextResponse.json({ error: 'Talent profile non trouvé pour cet utilisateur' }, { status: 404 });
    }

    // Delete associated Experiences
    await prisma.experience.deleteMany({
      where: { userId: userId },
    });

    // Delete associated Education
    await prisma.education.deleteMany({
      where: { userId: userId },
    });

    // Delete the TalentProfile
    await prisma.talentProfile.delete({
      where: { userId: userId },
    });

    return NextResponse.json({ message: 'Talent profile supprimé avec succès' }, { status: 200 });

  } catch (error) {
    console.error('Error deleting talent profile:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur lors de la suppression du profil talent' },
      { status: 500 }
    );
  }
}
