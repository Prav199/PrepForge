import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { getZodErrorMessage } from '@/lib/utils';

const UpdateAppSchema = z.object({
  company: z.string().optional(),
  position: z.string().optional(),
  jobUrl: z.string().optional(),
  location: z.string().optional(),
  salary: z.string().optional(),
  status: z
    .enum([
      'SAVED',
      'APPLIED',
      'OA',
      'TECHNICAL_INTERVIEW',
      'HR_INTERVIEW',
      'OFFER',
      'REJECTED',
      'WITHDRAWN',
    ])
    .optional(),
  interviewDate: z.string().nullable().optional(),
  notes: z.string().optional(),
  resumeVersion: z.string().optional(),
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
    const data = UpdateAppSchema.parse(body);

    const existing = await db.jobApplication.findFirst({
      where: { id, userId: user!.id },
    });

    if (!existing) {
      return NextResponse.json({ success: false, error: 'Application not found' }, { status: 404 });
    }

    const updated = await db.jobApplication.update({
      where: { id },
      data: {
        company: data.company,
        position: data.position,
        jobUrl: data.jobUrl,
        location: data.location,
        salary: data.salary,
        status: data.status,
        interviewDate:
          data.interviewDate !== undefined
            ? data.interviewDate
              ? new Date(data.interviewDate)
              : null
            : undefined,
        notes: data.notes,
        resumeVersion: data.resumeVersion,
      },
    });

    return NextResponse.json({ success: true, application: updated });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: getZodErrorMessage(err) }, { status: 400 });
    }
    console.error('Update application error:', err);
    return NextResponse.json({ success: false, error: 'Failed to update application.' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const { id } = await params;

  try {
    await db.jobApplication.deleteMany({
      where: { id, userId: user!.id },
    });

    return NextResponse.json({ success: true, message: 'Application deleted successfully' });
  } catch (err: any) {
    console.error('Delete application error:', err);
    return NextResponse.json({ success: false, error: 'Failed to delete application.' }, { status: 500 });
  }
}
