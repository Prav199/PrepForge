import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { AIService } from '@/lib/ai/provider';
import { getZodErrorMessage } from '@/lib/utils';

const MessageSchema = z.object({
  content: z.string().min(2, 'Answer cannot be empty'),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const { id } = await params;

  try {
    const interview = await db.interview.findFirst({
      where: { id, userId: user!.id },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!interview) {
      return NextResponse.json({ success: false, error: 'Interview session not found' }, { status: 404 });
    }

    if (interview.status === 'COMPLETED') {
      return NextResponse.json({ success: false, error: 'Interview is already completed.' }, { status: 400 });
    }

    const body = await req.json();
    const data = MessageSchema.parse(body);

    // Get last assistant question
    const assistantMessages = interview.messages.filter((m) => m.role === 'ASSISTANT');
    const lastQuestion = assistantMessages[assistantMessages.length - 1]?.content || 'Explain your technical approach.';

    // Evaluate answer with AI
    const evaluation = await AIService.evaluateInterviewAnswer(
      lastQuestion,
      data.content,
      interview.targetRole,
      interview.difficulty
    );

    // Save user message with evaluation
    const userMessage = await db.interviewMessage.create({
      data: {
        interviewId: interview.id,
        role: 'USER',
        content: data.content,
        score: evaluation.score,
        evaluation: JSON.stringify(evaluation),
      },
    });

    // Generate next question
    const followUp = evaluation.followUpQuestion || `That's insightful. Let's move to our next question: How do you handle concurrency, race conditions, and error recovery in your backend services?`;

    // Save assistant message
    const assistantMessage = await db.interviewMessage.create({
      data: {
        interviewId: interview.id,
        role: 'ASSISTANT',
        content: followUp,
      },
    });

    return NextResponse.json({
      success: true,
      userMessage,
      evaluation,
      nextQuestion: assistantMessage,
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: getZodErrorMessage(err) }, { status: 400 });
    }
    console.error('Interview message error:', err);
    return NextResponse.json({ success: false, error: 'Failed to process answer.' }, { status: 500 });
  }
}
