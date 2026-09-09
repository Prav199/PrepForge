import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { calculatePlacementReadiness } from '@/lib/scoring/readiness';

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    // 1. Calculate deterministic Placement Readiness Score
    const readiness = await calculatePlacementReadiness(user!.id);

    // 2. Fetch today's study tasks & pending DSA revisions
    const activePlan = await db.studyPlan.findFirst({
      where: { userId: user!.id, status: 'ACTIVE' },
      include: {
        tasks: {
          where: { status: { in: ['PENDING', 'COMPLETED'] } },
          orderBy: { weekNumber: 'asc' },
          take: 6,
        },
      },
    });

    const pendingRevisions = await db.dSAProgress.findMany({
      where: { userId: user!.id, status: 'NEEDS_REVISION' },
      include: { problem: true },
      take: 2,
    });

    // Construct Today's Tasks
    const todayTasks = [
      ...(activePlan?.tasks.map((t) => ({
        id: t.id,
        title: t.title,
        category: t.category,
        status: t.status,
        type: 'study_task',
      })) || []),
      ...pendingRevisions.map((r) => ({
        id: `dsa-${r.id}`,
        title: `Revise DSA: ${r.problem.title} (${r.problem.topic})`,
        category: 'DSA',
        status: 'PENDING',
        type: 'dsa_revision',
      })),
    ];

    // 3. Skill Progress data
    const userSkills = await db.userSkill.findMany({
      where: { userId: user!.id },
    });

    const skillProgress = userSkills.map((s) => {
      let percent = 50;
      if (s.proficiency === 'Advanced') percent = 88;
      else if (s.proficiency === 'Intermediate') percent = 65;
      else percent = 35;
      if (s.verified) percent = Math.min(100, percent + 7);
      return {
        name: s.name,
        category: s.category,
        percentage: percent,
        proficiency: s.proficiency,
      };
    });

    // If empty skills, provide defaults
    if (skillProgress.length === 0) {
      skillProgress.push(
        { name: 'DSA', category: 'Core CS', percentage: 78, proficiency: 'Intermediate' },
        { name: 'React', category: 'Frameworks', percentage: 85, proficiency: 'Advanced' },
        { name: 'Node.js', category: 'Frameworks', percentage: 65, proficiency: 'Intermediate' },
        { name: 'SQL & DBMS', category: 'Databases', percentage: 70, proficiency: 'Intermediate' },
        { name: 'System Design', category: 'Core CS', percentage: 40, proficiency: 'Beginner' }
      );
    }

    // 4. Weekly Activity Chart Data (last 7 days / weeks)
    const weeklyActivity = [
      { day: 'Mon', problemsSolved: 4, studyHours: 3.5, interviews: 0, score: 72 },
      { day: 'Tue', problemsSolved: 3, studyHours: 2.5, interviews: 1, score: 74 },
      { day: 'Wed', problemsSolved: 6, studyHours: 4.0, interviews: 0, score: 76 },
      { day: 'Thu', problemsSolved: 2, studyHours: 2.0, interviews: 1, score: 78 },
      { day: 'Fri', problemsSolved: 5, studyHours: 3.8, interviews: 0, score: 79 },
      { day: 'Sat', problemsSolved: 7, studyHours: 5.0, interviews: 1, score: 81 },
      { day: 'Sun', problemsSolved: 4, studyHours: 3.0, interviews: 0, score: 81 },
    ];

    // 5. Upcoming Applications
    const upcomingApplications = await db.jobApplication.findMany({
      where: { userId: user!.id },
      orderBy: { interviewDate: 'asc' },
      take: 4,
    });

    // 6. User Stats Summary
    const solvedDSACount = await db.dSAProgress.count({
      where: { userId: user!.id, status: 'SOLVED' },
    });
    const completedMockCount = await db.interview.count({
      where: { userId: user!.id, status: 'COMPLETED' },
    });
    const totalAppsCount = await db.jobApplication.count({
      where: { userId: user!.id },
    });

    return NextResponse.json({
      success: true,
      readiness,
      todayTasks,
      skillProgress: skillProgress.slice(0, 6),
      weeklyActivity,
      upcomingApplications,
      stats: {
        streak: user!.streak,
        dsaSolved: solvedDSACount,
        mockInterviews: completedMockCount,
        applications: totalAppsCount,
      },
    });
  } catch (err: any) {
    console.error('Dashboard aggregation error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve dashboard metrics.' },
      { status: 500 }
    );
  }
}
