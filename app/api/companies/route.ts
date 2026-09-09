import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const search = url.searchParams.get('search') || '';

  const companies = await db.company.findMany({
    where: search ? { name: { contains: search } } : {},
    orderBy: { name: 'asc' },
  });

  const parsed = companies.map((c) => {
    let commonRoles: string[] = [];
    let requiredSkills: string[] = [];
    let interviewRounds: string[] = [];
    let frequentTopics: string[] = [];
    let prepResources: Array<{ title: string; url: string }> = [];

    try {
      commonRoles = JSON.parse(c.commonRoles);
      requiredSkills = JSON.parse(c.requiredSkills);
      interviewRounds = JSON.parse(c.interviewRounds);
      frequentTopics = JSON.parse(c.frequentTopics);
      prepResources = JSON.parse(c.prepResources);
    } catch {}

    return {
      ...c,
      commonRolesList: commonRoles,
      requiredSkillsList: requiredSkills,
      interviewRoundsList: interviewRounds,
      frequentTopicsList: frequentTopics,
      prepResourcesList: prepResources,
    };
  });

  return NextResponse.json({ success: true, companies: parsed });
}
