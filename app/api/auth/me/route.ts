import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const fullUser = await db.user.findUnique({
    where: { id: user!.id },
    include: {
      profile: true,
      skills: true,
      resumes: { orderBy: { createdAt: 'desc' }, take: 1 },
      notifications: { where: { isRead: false }, take: 5 },
    },
  });

  return NextResponse.json({
    success: true,
    user: fullUser,
  });
}
