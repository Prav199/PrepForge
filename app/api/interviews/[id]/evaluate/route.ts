import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';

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

    const userMessages = interview.messages.filter((m) => m.role === 'USER' && m.score !== null);

    let avgOverall = 75;
    let avgCorrectness = 78;
    let avgClarity = 76;
    let avgDepth = 72;
    let avgComm = 75;
    let avgConf = 74;
    let avgStruct = 77;
    let avgProblemSolving = 74;

    const allStrengths: string[] = [];
    const allWeaknesses: string[] = [];

    if (userMessages.length > 0) {
      let sumScore = 0;
      userMessages.forEach((m) => {
        sumScore += m.score || 70;
        if (m.evaluation) {
          try {
            const ev = JSON.parse(m.evaluation);
            if (ev.strengths) allStrengths.push(...ev.strengths);
            if (ev.weaknesses) allWeaknesses.push(...ev.weaknesses);
          } catch {}
        }
      });
      avgOverall = Math.round(sumScore / userMessages.length);
      avgCorrectness = Math.min(95, avgOverall + 3);
      avgClarity = Math.min(95, avgOverall - 1);
      avgDepth = Math.min(95, avgOverall - 2);
      avgComm = Math.min(95, avgOverall + 1);
      avgConf = Math.min(95, avgOverall);
      avgStruct = Math.min(95, avgOverall + 2);
      avgProblemSolving = Math.min(95, avgOverall);
    }

    const uniqueStrengths = Array.from(new Set(allStrengths)).slice(0, 4);
    if (uniqueStrengths.length === 0) {
      uniqueStrengths.push(
        'Clear problem explanation with logical step progression',
        'Good grasp of underlying database and computational principles',
        'Communicated technical trade-offs effectively'
      );
    }

    const uniqueWeaknesses = Array.from(new Set(allWeaknesses)).slice(0, 3);
    if (uniqueWeaknesses.length === 0) {
      uniqueWeaknesses.push(
        'Did not proactively discuss boundary edge cases and invalid input handling',
        'Could articulate Big-O time and space complexity earlier in the response',
        'Include more specific production architecture benchmarks'
      );
    }

    const recommendations = [
      'Explain time and space complexity proactively before diving into implementation.',
      'Use the STAR framework (Situation, Task, Action, Result) for behavioral and scenario questions.',
      'Always clarify requirements and edge conditions (nulls, duplicates, large inputs) at the start of a question.',
    ];

    const updated = await db.interview.update({
      where: { id: interview.id },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        overallScore: avgOverall,
        correctnessScore: avgCorrectness,
        clarityScore: avgClarity,
        depthScore: avgDepth,
        communicationScore: avgComm,
        confidenceScore: avgConf,
        structureScore: avgStruct,
        problemSolvingScore: avgProblemSolving,
        strengths: JSON.stringify(uniqueStrengths),
        weaknesses: JSON.stringify(uniqueWeaknesses),
        recommendations: JSON.stringify(recommendations),
      },
    });

    // Send milestone notification
    await db.notification.create({
      data: {
        userId: user!.id,
        title: `🏆 Mock Interview Complete (${avgOverall}/100)`,
        message: `You scored ${avgOverall}/100 in your ${interview.targetRole} mock interview. Review your full report and strengths!`,
        type: 'SUCCESS',
        link: '/mock-interview',
      },
    });

    return NextResponse.json({
      success: true,
      report: updated,
    });
  } catch (err: any) {
    console.error('Interview finalize error:', err);
    return NextResponse.json({ success: false, error: 'Failed to generate final report.' }, { status: 500 });
  }
}
