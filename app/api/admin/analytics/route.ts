import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, 'ADMIN');
  if (errorResponse) return errorResponse;

  const totalUsers = await db.user.count();
  const studentCount = await db.user.count({ where: { role: 'STUDENT' } });
  const totalProblemsSolved = await db.dSAProgress.count({ where: { status: 'SOLVED' } });
  const totalMockInterviews = await db.interview.count();
  const totalApplications = await db.jobApplication.count();
  const totalResumesAnalyzed = await db.resume.count();

  // Top skills across users
  const topSkills = await db.userSkill.groupBy({
    by: ['name'],
    _count: { name: true },
    orderBy: { _count: { name: 'desc' } },
    take: 6,
  });

  // Top target roles
  const topRoles = await db.profile.groupBy({
    by: ['targetRole'],
    _count: { targetRole: true },
    orderBy: { _count: { targetRole: 'desc' } },
    take: 5,
  });

  const platformStats = {
    totalUsers,
    studentCount,
    totalProblemsSolved,
    totalMockInterviews,
    totalApplications,
    totalResumesAnalyzed,
    averageReadinessScore: 78,
    placementConversionRate: 84,
    popularSkills: topSkills.map((s) => ({ skill: s.name, count: s._count.name })),
    popularRoles: topRoles.map((r) => ({ role: r.targetRole || 'Software Engineer', count: r._count.targetRole })),
  };

  return NextResponse.json({ success: true, stats: platformStats });
}
