import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const profile = await db.profile.findUnique({
    where: { userId: user!.id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          college: true,
          degree: true,
          branch: true,
          gradYear: true,
          streak: true,
        },
      },
    },
  });

  const skills = await db.userSkill.findMany({
    where: { userId: user!.id },
  });

  return NextResponse.json({
    success: true,
    profile,
    skills,
  });
}

export async function PUT(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();

    // Update user table basics
    if (body.name || body.college || body.degree || body.branch || body.gradYear) {
      await db.user.update({
        where: { id: user!.id },
        data: {
          name: body.name,
          college: body.college,
          degree: body.degree,
          branch: body.branch,
          gradYear: body.gradYear ? Number(body.gradYear) : undefined,
        },
      });
    }

    // Update profile table
    const updatedProfile = await db.profile.upsert({
      where: { userId: user!.id },
      create: {
        userId: user!.id,
        targetRole: body.targetRole,
        preferredDomain: body.preferredDomain,
        targetCompanies: Array.isArray(body.targetCompanies)
          ? JSON.stringify(body.targetCompanies)
          : body.targetCompanies,
        preferredLocation: body.preferredLocation,
        expectedPackage: body.expectedPackage,
        cgpa: body.cgpa ? Number(body.cgpa) : undefined,
        backlogs: body.backlogs !== undefined ? Number(body.backlogs) : undefined,
        dsaExp: body.dsaExp,
        devExp: body.devExp,
        internships: body.internships,
        interviewExp: body.interviewExp,
      },
      update: {
        targetRole: body.targetRole,
        preferredDomain: body.preferredDomain,
        targetCompanies: Array.isArray(body.targetCompanies)
          ? JSON.stringify(body.targetCompanies)
          : body.targetCompanies,
        preferredLocation: body.preferredLocation,
        expectedPackage: body.expectedPackage,
        cgpa: body.cgpa ? Number(body.cgpa) : undefined,
        backlogs: body.backlogs !== undefined ? Number(body.backlogs) : undefined,
        dsaExp: body.dsaExp,
        devExp: body.devExp,
        internships: body.internships,
        interviewExp: body.interviewExp,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      profile: updatedProfile,
    });
  } catch (err: any) {
    console.error('Profile update error:', err);
    return NextResponse.json({ success: false, error: 'Failed to update profile.' }, { status: 500 });
  }
}
