import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { hashPassword, signJwtToken } from '@/lib/auth';
import { getZodErrorMessage } from '@/lib/utils';

const RegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  college: z.string().optional(),
  degree: z.string().optional(),
  branch: z.string().optional(),
  gradYear: z.number().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = RegisterSchema.parse(body);

    const existing = await db.user.findUnique({
      where: { email: validated.email.toLowerCase() },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'User with this email already exists.' },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(validated.password);

    const user = await db.user.create({
      data: {
        name: validated.name,
        email: validated.email.toLowerCase(),
        password: hashedPassword,
        role: 'STUDENT',
        college: validated.college || 'Engineering College',
        degree: validated.degree || 'B.Tech',
        branch: validated.branch || 'Computer Science',
        gradYear: validated.gradYear || 2026,
        streak: 1,
      },
    });

    // Create default profile
    await db.profile.create({
      data: {
        userId: user.id,
        targetRole: 'Software Engineer',
        preferredDomain: 'Full Stack Development',
        cgpa: 8.0,
        backlogs: 0,
        problemsSolved: 0,
      },
    });

    // Add initial welcome notification
    await db.notification.create({
      data: {
        userId: user.id,
        title: '🎉 Welcome to PrepAI!',
        message: 'Complete your onboarding wizard to generate your personalized placement readiness roadmap.',
        type: 'SUCCESS',
        link: '/onboarding',
      },
    });

    const token = signJwtToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });

    response.cookies.set('prepai_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: getZodErrorMessage(error) },
        { status: 400 }
      );
    }
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error during registration.' },
      { status: 500 }
    );
  }
}
