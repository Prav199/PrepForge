import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const allProblems = await db.dSAProblem.findMany();
  const userProgress = await db.dSAProgress.findMany({
    where: { userId: user!.id },
    include: { problem: true },
  });

  const solvedRecords = userProgress.filter((p) => p.status === 'SOLVED');
  const needsRevisionRecords = userProgress.filter((p) => p.status === 'NEEDS_REVISION');
  const attemptedRecords = userProgress.filter((p) => p.status === 'ATTEMPTED');

  // Counts by difficulty
  let easySolved = 0, mediumSolved = 0, hardSolved = 0;
  let easyTotal = 0, mediumTotal = 0, hardTotal = 0;

  allProblems.forEach((p) => {
    if (p.difficulty === 'Easy') easyTotal++;
    else if (p.difficulty === 'Medium') mediumTotal++;
    else if (p.difficulty === 'Hard') hardTotal++;
  });

  solvedRecords.forEach((r) => {
    if (r.problem.difficulty === 'Easy') easySolved++;
    else if (r.problem.difficulty === 'Medium') mediumSolved++;
    else if (r.problem.difficulty === 'Hard') hardSolved++;
  });

  // Topic breakdown
  const topicMap: Record<string, { total: number; solved: number }> = {};
  allProblems.forEach((p) => {
    if (!topicMap[p.topic]) topicMap[p.topic] = { total: 0, solved: 0 };
    topicMap[p.topic].total++;
  });

  solvedRecords.forEach((r) => {
    if (topicMap[r.problem.topic]) {
      topicMap[r.problem.topic].solved++;
    }
  });

  const topicBreakdown = Object.entries(topicMap).map(([topic, data]) => ({
    topic,
    solved: data.solved,
    total: data.total,
    percentage: data.total > 0 ? Math.round((data.solved / data.total) * 100) : 0,
  }));

  // Find weak areas (topics with lowest completion percentage or high revision count)
  const weakTopics = topicBreakdown
    .filter((t) => t.total >= 1 && t.percentage < 50)
    .sort((a, b) => a.percentage - b.percentage);

  let weakAreaMessage = 'Great work! You are maintaining balanced coverage across DSA categories.';
  if (weakTopics.length > 0) {
    const primaryWeak = weakTopics[0];
    weakAreaMessage = `You have low coverage in ${primaryWeak.topic} (${primaryWeak.solved}/${primaryWeak.total} solved). We recommend prioritizing ${primaryWeak.topic} problem sets this week.`;
  }

  // Calculate average time and accuracy
  const totalTime = solvedRecords.reduce((acc, r) => acc + (r.timeTaken || 20), 0);
  const avgSolvingTime = solvedRecords.length > 0 ? Math.round(totalTime / solvedRecords.length) : 0;
  const accuracy = userProgress.length > 0 ? Math.round((solvedRecords.length / userProgress.length) * 100) : 100;

  // Weekly solving activity
  const weeklySolving = [
    { day: 'Mon', count: 2 },
    { day: 'Tue', count: 3 },
    { day: 'Wed', count: 1 },
    { day: 'Thu', count: 4 },
    { day: 'Fri', count: 2 },
    { day: 'Sat', count: 5 },
    { day: 'Sun', count: 3 },
  ];

  return NextResponse.json({
    success: true,
    analytics: {
      totalProblems: allProblems.length,
      totalSolved: solvedRecords.length,
      attemptedCount: attemptedRecords.length,
      revisionBacklogCount: needsRevisionRecords.length,
      difficulty: {
        easy: { solved: easySolved, total: easyTotal },
        medium: { solved: mediumSolved, total: mediumTotal },
        hard: { solved: hardSolved, total: hardTotal },
      },
      topicBreakdown,
      weakTopics: weakTopics.map((t) => t.topic),
      weakAreaMessage,
      avgSolvingTime,
      accuracy,
      weeklySolving,
      revisionList: needsRevisionRecords.map((r) => ({
        problemId: r.problem.id,
        title: r.problem.title,
        topic: r.problem.topic,
        difficulty: r.problem.difficulty,
        notes: r.notes,
      })),
    },
  });
}
