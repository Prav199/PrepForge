import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { AIService } from '@/lib/ai/provider';
import { getZodErrorMessage } from '@/lib/utils';

const GeneratePlanSchema = z.object({
  targetRole: z.string(),
  targetCompany: z.string().optional().default('Top Tech'),
  weeklyHours: z.number().min(5).max(60).default(15),
  targetWeeks: z.number().min(2).max(16).default(4),
});

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const data = GeneratePlanSchema.parse(body);

    // Archive previous active plans
    await db.studyPlan.updateMany({
      where: { userId: user!.id, status: 'ACTIVE' },
      data: { status: 'ARCHIVED' },
    });

    // Generate AI Roadmap
    const roadmap = await AIService.generateStudyRoadmap(
      data.targetRole,
      data.targetCompany,
      data.weeklyHours
    );

    const newPlan = await db.studyPlan.create({
      data: {
        userId: user!.id,
        targetRole: data.targetRole,
        targetCompany: data.targetCompany,
        weeklyHours: data.weeklyHours,
        targetDate: new Date(Date.now() + 86400000 * (data.targetWeeks * 7)),
        status: 'ACTIVE',
      },
    });

    for (const week of roadmap.weeks) {
      for (let i = 0; i < week.tasks.length; i++) {
        const task = week.tasks[i];
        await db.studyTask.create({
          data: {
            studyPlanId: newPlan.id,
            weekNumber: week.weekNumber,
            dayNumber: i + 1,
            category: task.category,
            title: task.title,
            description: task.description,
            status: 'PENDING',
          },
        });
      }
    }

    const fullPlan = await db.studyPlan.findUnique({
      where: { id: newPlan.id },
      include: { tasks: { orderBy: [{ weekNumber: 'asc' }, { dayNumber: 'asc' }] } },
    });

    // Notify
    await db.notification.create({
      data: {
        userId: user!.id,
        title: '📋 New Study Roadmap Created',
        message: `Your adaptive preparation roadmap for ${data.targetRole} (${data.targetCompany}) is ready!`,
        type: 'SUCCESS',
        link: '/study-plan',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'New personalized study roadmap generated successfully!',
      plan: fullPlan,
      roadmap,
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: getZodErrorMessage(err) }, { status: 400 });
    }
    console.error('Study plan generation error:', err);
    return NextResponse.json({ success: false, error: 'Failed to generate study roadmap.' }, { status: 500 });
  }
}
