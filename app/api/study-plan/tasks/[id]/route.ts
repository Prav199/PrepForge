import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { getZodErrorMessage } from '@/lib/utils';

const UpdateTaskSchema = z.object({
  status: z.enum(['PENDING', 'COMPLETED', 'SKIPPED']).optional(),
  difficultyRating: z.number().min(1).max(5).optional(),
  notes: z.string().optional(),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const { id } = await params;

  try {
    const body = await req.json();
    const data = UpdateTaskSchema.parse(body);

    const task = await db.studyTask.findUnique({
      where: { id },
      include: { studyPlan: true },
    });

    if (!task || task.studyPlan.userId !== user!.id) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }

    const updatedTask = await db.studyTask.update({
      where: { id },
      data: {
        status: data.status,
        difficultyRating: data.difficultyRating,
        notes: data.notes,
        completedAt: data.status === 'COMPLETED' ? new Date() : undefined,
      },
    });

    return NextResponse.json({ success: true, task: updatedTask });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: getZodErrorMessage(err) }, { status: 400 });
    }
    console.error('Task update error:', err);
    return NextResponse.json({ success: false, error: 'Failed to update study task.' }, { status: 500 });
  }
}
