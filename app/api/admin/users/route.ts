import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, 'ADMIN');
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const search = url.searchParams.get('search') || '';

  const users = await db.user.findMany({
    where: search
      ? {
          OR: [
            { name: { contains: search } },
            { email: { contains: search } },
            { college: { contains: search } },
          ],
        }
      : {},
    include: {
      profile: true,
      skills: true,
      _count: {
        select: {
          dsaProgress: true,
          interviews: true,
          applications: true,
          resumes: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ success: true, users });
}

export async function PUT(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, 'ADMIN');
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { userId, role } = body;

    if (!userId) {
      return NextResponse.json({ success: false, error: 'User ID is required' }, { status: 400 });
    }

    const updated = await db.user.update({
      where: { id: userId },
      data: {
        role: role !== undefined ? role : undefined,
      },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: 'Failed to update user.' }, { status: 500 });
  }
}
