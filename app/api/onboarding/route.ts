import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { AIService } from '@/lib/ai/provider';
import { getZodErrorMessage } from '@/lib/utils';

const OnboardingSchema = z.object({
  // Academic
  college: z.string().optional(),
  degree: z.string().optional(),
  branch: z.string().optional(),
  gradYear: z.number().optional(),
  cgpa: z.number().optional(),
  backlogs: z.number().optional(),
  // Career Goal
  targetRole: z.string(),
  preferredDomain: z.string().optional(),
  targetCompanies: z.array(z.string()).optional(),
  preferredLocation: z.string().optional(),
  expectedPackage: z.string().optional(),
  // Skills
  skills: z.array(
    z.object({
      name: z.string(),
      category: z.string().default('Languages'),
      proficiency: z.enum(['Beginner', 'Intermediate', 'Advanced']),
    })
  ),
  // Preparation Level
  dsaExp: z.string().optional(),
  problemsSolved: z.number().default(0),
  devExp: z.string().optional(),
  projectsCount: z.number().default(1),
  internships: z.string().optional(),
  interviewExp: z.string().optional(),
  // Optional Resume text
  resumeText: z.string().optional(),
  resumeFileName: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const data = OnboardingSchema.parse(body);

    // 1. Update User basic info
    await db.user.update({
      where: { id: user!.id },
      data: {
        college: data.college,
        degree: data.degree,
        branch: data.branch,
        gradYear: data.gradYear,
      },
    });

    // 2. Upsert Profile
    await db.profile.upsert({
      where: { userId: user!.id },
      create: {
        userId: user!.id,
        targetRole: data.targetRole,
        preferredDomain: data.preferredDomain,
        targetCompanies: JSON.stringify(data.targetCompanies || []),
        preferredLocation: data.preferredLocation,
        expectedPackage: data.expectedPackage,
        cgpa: data.cgpa || 8.0,
        backlogs: data.backlogs || 0,
        dsaExp: data.dsaExp || 'Intermediate',
        problemsSolved: data.problemsSolved,
        devExp: data.devExp || 'Intermediate',
        projectsCount: data.projectsCount,
        internships: data.internships,
        interviewExp: data.interviewExp,
      },
      update: {
        targetRole: data.targetRole,
        preferredDomain: data.preferredDomain,
        targetCompanies: JSON.stringify(data.targetCompanies || []),
        preferredLocation: data.preferredLocation,
        expectedPackage: data.expectedPackage,
        cgpa: data.cgpa,
        backlogs: data.backlogs,
        dsaExp: data.dsaExp,
        problemsSolved: data.problemsSolved,
        devExp: data.devExp,
        projectsCount: data.projectsCount,
        internships: data.internships,
        interviewExp: data.interviewExp,
      },
    });

    // 3. Sync User Skills
    for (const s of data.skills) {
      await db.userSkill.upsert({
        where: {
          userId_name: {
            userId: user!.id,
            name: s.name,
          },
        },
        create: {
          userId: user!.id,
          name: s.name,
          category: s.category,
          proficiency: s.proficiency,
          verified: true,
        },
        update: {
          proficiency: s.proficiency,
          category: s.category,
        },
      });
    }

    // 4. If resume text provided, perform AI analysis and save
    if (data.resumeText) {
      const fileName = data.resumeFileName || 'Candidate_Resume.pdf';
      const analysis = await AIService.analyzeResume(data.resumeText, fileName);

      await db.resume.create({
        data: {
          userId: user!.id,
          fileName,
          fileSize: data.resumeText.length,
          rawText: data.resumeText,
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
    }

    // 5. Generate initial Study Plan
    const studyRoadmap = await AIService.generateStudyRoadmap(
      data.targetRole,
      data.targetCompanies?.[0] || 'Top Product Companies',
      15
    );

    const studyPlan = await db.studyPlan.create({
      data: {
        userId: user!.id,
        targetRole: data.targetRole,
        targetCompany: data.targetCompanies?.[0] || 'Target Companies',
        weeklyHours: 15,
        targetDate: new Date(Date.now() + 86400000 * 60),
        status: 'ACTIVE',
      },
    });

    for (const week of studyRoadmap.weeks) {
      for (let i = 0; i < week.tasks.length; i++) {
        const task = week.tasks[i];
        await db.studyTask.create({
          data: {
            studyPlanId: studyPlan.id,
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

    // Add milestone notification
    await db.notification.create({
      data: {
        userId: user!.id,
        title: '🚀 Onboarding Complete!',
        message: `Your customized placement roadmap for ${data.targetRole} has been generated. Explore your main dashboard!`,
        type: 'SUCCESS',
        link: '/dashboard',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Onboarding completed and profile setup successfully!',
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: getZodErrorMessage(error) },
        { status: 400 }
      );
    }
    console.error('Onboarding submission error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process onboarding.' },
      { status: 500 }
    );
  }
}
