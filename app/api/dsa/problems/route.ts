import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const topic = url.searchParams.get('topic') || '';
  const difficulty = url.searchParams.get('difficulty') || '';
  const status = url.searchParams.get('status') || '';
  const search = url.searchParams.get('search') || '';

  const problems = await db.dSAProblem.findMany({
    where: {
      ...(topic && topic !== 'All' ? { topic } : {}),
      ...(difficulty && difficulty !== 'All' ? { difficulty } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search } },
              { topic: { contains: search } },
              { description: { contains: search } },
            ],
          }
        : {}),
    },
    include: {
      progressRecords: {
        where: { userId: user!.id },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  const formattedProblems = problems
    .map((p) => {
      const userProgress = p.progressRecords[0];
      let hintsList: string[] = [];
      let similarList: string[] = [];
      try {
        hintsList = JSON.parse(p.hints);
        if (p.similarProblems) similarList = JSON.parse(p.similarProblems);
      } catch {}

      return {
        id: p.id,
        title: p.title,
        difficulty: p.difficulty,
        topic: p.topic,
        platform: p.platform,
        url: p.url,
        description: p.description,
        approach: p.approach,
        complexity: p.complexity,
        solution: p.solution,
        hints: hintsList,
        similarProblems: similarList,
        status: userProgress?.status || 'NOT_STARTED',
        attemptCount: userProgress?.attemptCount || 0,
        timeTaken: userProgress?.timeTaken || 0,
        dateSolved: userProgress?.dateSolved || null,
        notes: userProgress?.notes || '',
        hintLevelUsed: userProgress?.hintLevelUsed || 0,
      };
    })
    .filter((p) => {
      if (!status || status === 'All') return true;
      return p.status === status;
    });

  return NextResponse.json({ success: true, problems: formattedProblems });
}
