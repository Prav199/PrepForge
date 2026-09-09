import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const plan = await db.studyPlan.findFirst({
    where: { userId: user!.id, status: 'ACTIVE' },
    include: {
      tasks: {
        orderBy: [{ weekNumber: 'asc' }, { dayNumber: 'asc' }],
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ success: true, plan });
}
