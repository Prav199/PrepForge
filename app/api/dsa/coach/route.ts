import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { AIService } from '@/lib/ai/provider';
import { getZodErrorMessage } from '@/lib/utils';

const DSACoachSchema = z.object({
  problemId: z.string(),
  hintLevel: z.number().min(1).max(5),
});

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const data = DSACoachSchema.parse(body);

    const problem = await db.dSAProblem.findUnique({
      where: { id: data.problemId },
    });

    if (!problem) {
      return NextResponse.json({ success: false, error: 'Problem not found' }, { status: 404 });
    }

    let parsedHints: string[] = [];
    try {
      parsedHints = JSON.parse(problem.hints);
    } catch {}

    const hintOutput = await AIService.getDSAHint(problem.title, data.hintLevel);

    // If specific parsed hint exists in DB for this level, use it
    if (parsedHints[data.hintLevel - 1]) {
      hintOutput.content = parsedHints[data.hintLevel - 1];
    }
    if (data.hintLevel === 5 && problem.solution) {
      hintOutput.content = `TypeScript Solution:\n\n${problem.solution}`;
    }

    // Track highest hint level used in user progress
    await db.dSAProgress.upsert({
      where: {
        userId_problemId: {
          userId: user!.id,
          problemId: problem.id,
        },
      },
      create: {
        userId: user!.id,
        problemId: problem.id,
        status: 'ATTEMPTED',
        hintLevelUsed: data.hintLevel,
      },
      update: {
        hintLevelUsed: {
          set: data.hintLevel,
        },
      },
    });

    return NextResponse.json({
      success: true,
      hint: hintOutput,
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: getZodErrorMessage(err) }, { status: 400 });
    }
    console.error('DSA Coach error:', err);
    return NextResponse.json({ success: false, error: 'Failed to fetch coach hint.' }, { status: 500 });
  }
}
