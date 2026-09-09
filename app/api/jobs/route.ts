import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { AIService } from '@/lib/ai/provider';
import { calculateJobMatch } from '@/lib/scoring/job-matching';
import { getZodErrorMessage } from '@/lib/utils';

const AnalyzeJDSchema = z.object({
  jdText: z.string().min(20, 'Job description text is too short to analyze.'),
});

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const search = url.searchParams.get('search') || '';
  const category = url.searchParams.get('category') || '';

  const jobs = await db.job.findMany({
    where: {
      active: true,
      ...(search
        ? {
            OR: [
              { title: { contains: search } },
              { company: { contains: search } },
              { description: { contains: search } },
            ],
          }
        : {}),
      ...(category && category !== 'All' ? { category } : {}),
    },
    orderBy: { createdAt: 'desc' },
  });

  // Calculate student matching score for each job
  const userSkills = await db.userSkill.findMany({
    where: { userId: user!.id },
  });

  const enrichedJobs = jobs.map((job) => {
    let reqSkills: string[] = [];
    let prefSkills: string[] = [];
    try {
      reqSkills = JSON.parse(job.requiredSkills);
      if (job.preferredSkills) prefSkills = JSON.parse(job.preferredSkills);
    } catch {
      reqSkills = ['DSA', 'Web Development'];
    }

    const matchAnalysis = calculateJobMatch(userSkills, reqSkills, prefSkills);
    return {
      ...job,
      requiredSkillsList: reqSkills,
      preferredSkillsList: prefSkills,
      matchScore: matchAnalysis.matchScore,
      matchedSkills: matchAnalysis.matchedSkills,
      missingSkills: matchAnalysis.missingSkills,
      recommendedAction: matchAnalysis.recommendedAction,
    };
  });

  return NextResponse.json({ success: true, jobs: enrichedJobs });
}

// Analyze custom pasted Job Description
export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const data = AnalyzeJDSchema.parse(body);

    const jdAnalysis = await AIService.analyzeJobDescription(data.jdText);

    const userSkills = await db.userSkill.findMany({
      where: { userId: user!.id },
    });

    const matchAnalysis = calculateJobMatch(
      userSkills,
      jdAnalysis.requiredSkills,
      jdAnalysis.preferredSkills
    );

    return NextResponse.json({
      success: true,
      analysis: jdAnalysis,
      match: matchAnalysis,
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: getZodErrorMessage(err) }, { status: 400 });
    }
    console.error('JD analysis error:', err);
    return NextResponse.json({ success: false, error: 'Failed to analyze job description.' }, { status: 500 });
  }
}
