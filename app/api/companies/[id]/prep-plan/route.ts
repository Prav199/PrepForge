import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { AIService } from '@/lib/ai/provider';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const { id } = await params;

  try {
    const company = await db.company.findUnique({
      where: { id },
    });

    if (!company) {
      return NextResponse.json({ success: false, error: 'Company not found' }, { status: 404 });
    }

    const userSkills = await db.userSkill.findMany({
      where: { userId: user!.id },
    });

    const prepPlan = await AIService.generateCompanyPlan(
      company.name,
      userSkills.map((s) => s.name)
    );

    // Save as notification and active study tasks
    await db.notification.create({
      data: {
        userId: user!.id,
        title: `🏢 ${company.name} Prep Plan Generated`,
        message: `Tailored ${prepPlan.timelineWeeks}-week preparation strategy created for ${company.name}.`,
        type: 'SUCCESS',
        link: '/companies',
      },
    });

    return NextResponse.json({
      success: true,
      company: company.name,
      prepPlan,
    });
  } catch (err: any) {
    console.error('Company prep plan error:', err);
    return NextResponse.json({ success: false, error: 'Failed to generate company plan.' }, { status: 500 });
  }
}
