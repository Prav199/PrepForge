import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { AIService } from '@/lib/ai/provider';
import { getZodErrorMessage } from '@/lib/utils';

const UploadResumeSchema = z.object({
  fileName: z.string().default('Resume.pdf'),
  rawText: z.string().min(20, 'Resume text is too short to analyze.'),
  fileSize: z.number().optional().default(1024),
});

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const resumes = await db.resume.findMany({
    where: { userId: user!.id },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ success: true, resumes });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const data = UploadResumeSchema.parse(body);

    // AI Analysis
    const analysis = await AIService.analyzeResume(data.rawText, data.fileName);

    const savedResume = await db.resume.create({
      data: {
        userId: user!.id,
        fileName: data.fileName,
        fileSize: data.fileSize,
        rawText: data.rawText,
        parsedData: JSON.stringify(analysis.extractedData),
        overallScore: analysis.overallScore,
        atsScore: analysis.atsScore,
        technicalScore: analysis.technicalScore,
        projectScore: analysis.projectScore,
        experienceScore: analysis.experienceScore,
        impactScore: analysis.impactScore,
        formattingScore: analysis.formattingScore,
        keywordScore: analysis.keywordScore,
        completenessScore: analysis.completenessScore,
        strengths: JSON.stringify(analysis.strengths),
        weaknesses: JSON.stringify(analysis.weaknesses),
        suggestions: JSON.stringify(analysis.suggestions),
      },
    });

    // Auto-sync extracted skills into user skills if not present
    if (analysis.extractedData.skills && analysis.extractedData.skills.length > 0) {
      for (const skillName of analysis.extractedData.skills) {
        await db.userSkill.upsert({
          where: {
            userId_name: {
              userId: user!.id,
              name: skillName,
            },
          },
          create: {
            userId: user!.id,
            name: skillName,
            category: 'Languages',
            proficiency: 'Intermediate',
            verified: true,
          },
          update: {},
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Resume analyzed and scored successfully',
      resume: savedResume,
      analysis,
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: getZodErrorMessage(err) }, { status: 400 });
    }
    console.error('Resume upload error:', err);
    return NextResponse.json({ success: false, error: 'Failed to analyze resume.' }, { status: 500 });
  }
}
