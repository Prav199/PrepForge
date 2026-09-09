import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { getZodErrorMessage } from '@/lib/utils';

const StartInterviewSchema = z.object({
  targetRole: z.string().default('Software Engineer'),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']).default('Intermediate'),
  type: z.enum(['TECHNICAL', 'HR', 'BEHAVIORAL', 'MIXED', 'COMPANY']).default('TECHNICAL'),
  companyName: z.string().optional().default('Top Tech'),
});

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const interviews = await db.interview.findMany({
    where: { userId: user!.id },
    include: {
      messages: { orderBy: { createdAt: 'asc' } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ success: true, interviews });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const data = StartInterviewSchema.parse(body);

    const interview = await db.interview.create({
      data: {
        userId: user!.id,
        targetRole: data.targetRole,
        difficulty: data.difficulty,
        type: data.type,
        companyName: data.companyName,
        status: 'IN_PROGRESS',
      },
    });

    // Generate tailored opening question based on interview type & role
    let openingQuestion = `Hello! Welcome to your ${data.difficulty} ${data.type} interview for the ${data.targetRole} role at ${data.companyName}.`;

    if (data.type === 'TECHNICAL') {
      if (data.targetRole.toLowerCase().includes('backend')) {
        openingQuestion = `Hello! Welcome to your technical interview for the ${data.targetRole} position. Let's begin: Can you explain how database indexing works in PostgreSQL, the trade-off between B-Trees and Hash Indexes, and when an index might degrade performance?`;
      } else if (data.targetRole.toLowerCase().includes('frontend')) {
        openingQuestion = `Hello! Welcome to your frontend technical round. Let's start: How does React’s reconciliation algorithm (Fiber) work, and how do keys help React optimize DOM mutations during re-renders?`;
      } else {
        openingQuestion = `Hello! Welcome to your technical problem-solving interview for ${data.targetRole}. Can you describe how you would design a data structure that supports insert, delete, and getRandom in O(1) average time?`;
      }
    } else if (data.type === 'HR' || data.type === 'BEHAVIORAL') {
      openingQuestion = `Hello! Thank you for taking the time to speak with us today. To start off: Tell me about yourself, and walk me through a complex technical challenge you overcame using the STAR framework (Situation, Task, Action, Result).`;
    } else if (data.type === 'COMPANY') {
      openingQuestion = `Welcome to your ${data.companyName} interview simulation. ${data.companyName} values scalability and customer obsession. Can you tell me why you want to join ${data.companyName}, and explain how you would design a distributed URL shortening service?`;
    }

    // Save initial assistant message
    const initialMsg = await db.interviewMessage.create({
      data: {
        interviewId: interview.id,
        role: 'ASSISTANT',
        content: openingQuestion,
      },
    });

    return NextResponse.json({
      success: true,
      interview: {
        ...interview,
        messages: [initialMsg],
      },
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: getZodErrorMessage(err) }, { status: 400 });
    }
    console.error('Interview start error:', err);
    return NextResponse.json({ success: false, error: 'Failed to start interview.' }, { status: 500 });
  }
}
