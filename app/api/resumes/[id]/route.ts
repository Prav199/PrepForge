import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const resume = await db.resume.findFirst({
    where: { id, userId: user!.id },
  });

  if (!resume) {
    return NextResponse.json({ success: false, error: 'Resume not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, resume });
}
