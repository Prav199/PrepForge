import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { getZodErrorMessage } from '@/lib/utils';

const CreateDSAProblemSchema = z.object({
  title: z.string().min(1),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  topic: z.string().min(1),
  platform: z.string().default('LeetCode'),
  url: z.string().optional(),
  description: z.string().min(10),
  hints: z.array(z.string()).default([]),
  approach: z.string().optional(),
  complexity: z.string().optional(),
  solution: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req, 'ADMIN');
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const type = body.contentType; // "dsa", "job", "company"

    if (type === 'dsa') {
      const data = CreateDSAProblemSchema.parse(body.data);
      const prob = await db.dSAProblem.create({
        data: {
          title: data.title,
          difficulty: data.difficulty,
          topic: data.topic,
          platform: data.platform,
          url: data.url,
          description: data.description,
          hints: JSON.stringify(data.hints),
          approach: data.approach,
          complexity: data.complexity,
          solution: data.solution,
        },
      });
      return NextResponse.json({ success: true, item: prob });
    }

    if (type === 'job') {
      const job = await db.job.create({
        data: {
          title: body.data.title,
          company: body.data.company,
          location: body.data.location || 'Remote',
          salary: body.data.salary || 'Competitive',
          experience: body.data.experience || '0-2 years',
          description: body.data.description,
          requiredSkills: JSON.stringify(body.data.requiredSkills || []),
          preferredSkills: JSON.stringify(body.data.preferredSkills || []),
          category: body.data.category || 'Software Engineer',
          responsibilities: JSON.stringify(body.data.responsibilities || []),
        },
      });
      return NextResponse.json({ success: true, item: job });
    }

    if (type === 'company') {
      const comp = await db.company.create({
        data: {
          name: body.data.name,
          logo: body.data.logo || '',
          industry: body.data.industry || 'Technology',
          description: body.data.description,
          commonRoles: JSON.stringify(body.data.commonRoles || []),
          requiredSkills: JSON.stringify(body.data.requiredSkills || []),
          interviewRounds: JSON.stringify(body.data.interviewRounds || []),
          frequentTopics: JSON.stringify(body.data.frequentTopics || []),
          dsaDifficulty: body.data.dsaDifficulty || 'Medium',
          prepResources: JSON.stringify(body.data.prepResources || []),
        },
      });
      return NextResponse.json({ success: true, item: comp });
    }

    return NextResponse.json({ success: false, error: 'Unknown content type' }, { status: 400 });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: getZodErrorMessage(err) }, { status: 400 });
    }
    console.error('Admin content creation error:', err);
    return NextResponse.json({ success: false, error: 'Failed to create content.' }, { status: 500 });
  }
}
