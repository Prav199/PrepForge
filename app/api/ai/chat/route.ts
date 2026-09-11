import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { AIService } from '@/lib/ai/provider';
import { calculatePlacementReadiness } from '@/lib/scoring/readiness';
import { getZodErrorMessage } from '@/lib/utils';

const ChatSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty'),
});

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const data = ChatSchema.parse(body);

    // Fetch verified student context from database
    const profile = await db.profile.findUnique({
      where: { userId: user!.id },
    });

    const readiness = await calculatePlacementReadiness(user!.id);
    const solvedCount = await db.dSAProgress.count({
      where: { userId: user!.id, status: 'SOLVED' },
    });

    const applications = await db.jobApplication.findMany({
      where: { userId: user!.id },
      take: 4,
      select: { company: true, position: true, status: true },
    });

    const studentContext = {
      name: user!.name,
      targetRole: profile?.targetRole || 'Software Engineer',
      readinessScore: readiness.overallScore,
      solvedCount,
      weaknesses: readiness.weaknesses,
      recentApps: applications.map((a) => `${a.company} (${a.position} - ${a.status})`),
    };

    const reply = await AIService.careerAssistantChat(data.message, studentContext);

    return NextResponse.json({
      success: true,
      reply,
      context: {
        score: readiness.overallScore,
        targetRole: studentContext.targetRole,
        streak: user!.streak,
      },
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: getZodErrorMessage(err) }, { status: 400 });
    }
    console.error('AI Chat error:', err);
    return NextResponse.json({ success: false, error: 'Failed to generate AI response.' }, { status: 500 });
  }
}
