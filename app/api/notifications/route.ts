import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const notifications = await db.notification.findMany({
    where: { userId: user!.id },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  const unreadCount = await db.notification.count({
    where: { userId: user!.id, isRead: false },
  });

  return NextResponse.json({ success: true, notifications, unreadCount });
}

export async function PUT(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json().catch(() => ({}));
    if (body.id) {
      await db.notification.updateMany({
        where: { id: body.id, userId: user!.id },
        data: { isRead: true },
      });
    } else {
      // Mark all as read
      await db.notification.updateMany({
        where: { userId: user!.id },
        data: { isRead: true },
      });
    }

    return NextResponse.json({ success: true, message: 'Notifications updated' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: 'Failed to update notifications.' }, { status: 500 });
  }
}
