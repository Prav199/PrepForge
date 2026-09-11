import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { calculateJobMatch } from '@/lib/scoring/job-matching';
import { getZodErrorMessage } from '@/lib/utils';

const SkillSchema = z.object({
  name: z.string().min(1, 'Skill name is required'),
  category: z.string().default('Languages'),
  proficiency: z.enum(['Beginner', 'Intermediate', 'Advanced']).default('Intermediate'),
  verified: z.boolean().optional().default(false),
});

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const profile = await db.profile.findUnique({
    where: { userId: user!.id },
  });

  const skills = await db.userSkill.findMany({
    where: { userId: user!.id },
    orderBy: { createdAt: 'asc' },
  });

  // Standard benchmark required skills for target role
  const targetRole = profile?.targetRole || 'Software Engineer';
  const standardRequirements: Record<string, { req: string[]; pref: string[] }> = {
    'Backend Developer': {
      req: ['Node.js', 'PostgreSQL', 'DSA', 'SQL', 'System Design', 'Redis'],
      pref: ['Docker', 'AWS', 'Kubernetes', 'GraphQL'],
    },
    'Frontend Developer': {
      req: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'DSA'],
      pref: ['GraphQL', 'WebSockets', 'Jest / Vitest'],
    },
    'Full Stack Developer': {
      req: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'DSA', 'REST APIs'],
      pref: ['Docker', 'Redis', 'AWS'],
    },
    'Software Engineer': {
      req: ['DSA', 'C++', 'Java', 'SQL', 'System Design', 'OOP'],
      pref: ['Operating Systems', 'Computer Networks', 'Cloud'],
    },
  };

  const config = standardRequirements[targetRole] || standardRequirements['Software Engineer'];
  const matchResult = calculateJobMatch(skills, config.req, config.pref);

  return NextResponse.json({
    success: true,
    targetRole,
    skills,
    skillGaps: matchResult.skillGaps,
    matchScore: matchResult.matchScore,
    recommendedAction: matchResult.recommendedAction,
  });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const data = SkillSchema.parse(body);

    const userSkill = await db.userSkill.upsert({
      where: {
        userId_name: {
          userId: user!.id,
          name: data.name,
        },
      },
      create: {
        userId: user!.id,
        name: data.name,
        category: data.category,
        proficiency: data.proficiency,
        verified: data.verified,
      },
      update: {
        category: data.category,
        proficiency: data.proficiency,
        verified: data.verified,
      },
    });

    return NextResponse.json({ success: true, skill: userSkill });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: getZodErrorMessage(err) }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: 'Failed to save skill.' }, { status: 500 });
  }
}
