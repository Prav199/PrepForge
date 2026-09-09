import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { getZodErrorMessage } from '@/lib/utils';

const UpdateDSAProgressSchema = z.object({
  problemId: z.string(),
  status: z.enum(['NOT_STARTED', 'ATTEMPTED', 'SOLVED', 'NEEDS_REVISION']),
  timeTaken: z.number().optional().default(0),
  notes: z.string().optional(),
  hintLevelUsed: z.number().optional().default(0),
});

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const data = UpdateDSAProgressSchema.parse(body);

    const isNewlySolved = data.status === 'SOLVED';

    const existing = await db.dSAProgress.findUnique({
      where: {
        userId_problemId: {
          userId: user!.id,
          problemId: data.problemId,
        },
      },
    });

    const attempts = (existing?.attemptCount || 0) + 1;

    const progress = await db.dSAProgress.upsert({
      where: {
        userId_problemId: {
          userId: user!.id,
          problemId: data.problemId,
        },
      },
      create: {
        userId: user!.id,
        problemId: data.problemId,
        status: data.status,
        attemptCount: 1,
        timeTaken: data.timeTaken,
        notes: data.notes,
        hintLevelUsed: data.hintLevelUsed,
        dateSolved: isNewlySolved ? new Date() : null,
      },
      update: {
        status: data.status,
        attemptCount: attempts,
        timeTaken: data.timeTaken > 0 ? data.timeTaken : undefined,
        notes: data.notes !== undefined ? data.notes : undefined,
        hintLevelUsed: Math.max(existing?.hintLevelUsed || 0, data.hintLevelUsed),
        dateSolved: isNewlySolved ? new Date() : undefined,
      },
    });

    // Update user solved problem count in profile
    const totalSolved = await db.dSAProgress.count({
      where: { userId: user!.id, status: 'SOLVED' },
    });

    await db.profile.updateMany({
      where: { userId: user!.id },
      data: { problemsSolved: totalSolved },
    });

    return NextResponse.json({
      success: true,
      message: 'DSA Progress updated successfully',
      progress,
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: getZodErrorMessage(err) }, { status: 400 });
    }
    console.error('DSA progress error:', err);
    return NextResponse.json({ success: false, error: 'Failed to update progress.' }, { status: 500 });
  }
}
