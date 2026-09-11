import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { getZodErrorMessage } from '@/lib/utils';

const CreateApplicationSchema = z.object({
  company: z.string().min(1, 'Company is required'),
  position: z.string().min(1, 'Position is required'),
  jobUrl: z.string().optional(),
  location: z.string().optional().default('Bengaluru / Hybrid'),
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
    .default('SAVED'),
  appliedDate: z.string().optional(),
  interviewDate: z.string().optional(),
  notes: z.string().optional(),
  resumeVersion: z.string().optional(),
  jobDescription: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const applications = await db.jobApplication.findMany({
    where: { userId: user!.id },
    orderBy: { updatedAt: 'desc' },
  });

  return NextResponse.json({ success: true, applications });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const data = CreateApplicationSchema.parse(body);

    const app = await db.jobApplication.create({
      data: {
        userId: user!.id,
        company: data.company,
        position: data.position,
        jobUrl: data.jobUrl,
        location: data.location,
        salary: data.salary,
        status: data.status,
        appliedDate: data.appliedDate ? new Date(data.appliedDate) : new Date(),
        interviewDate: data.interviewDate ? new Date(data.interviewDate) : null,
        notes: data.notes,
        resumeVersion: data.resumeVersion,
        jobDescription: data.jobDescription,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Application created successfully',
      application: app,
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: getZodErrorMessage(err) }, { status: 400 });
    }
    console.error('Application creation error:', err);
    return NextResponse.json({ success: false, error: 'Failed to create application.' }, { status: 500 });
  }
}
