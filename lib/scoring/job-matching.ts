export interface SkillGapItem {
  skill: string;
  category: string;
  studentLevel: number; // 0 - 100%
  requiredLevel: number; // 0 - 100%
  gapScore: number; // calculated priority
  importance: 'High' | 'Medium' | 'Low';
  learningEffort: string;
  recommendedAction: string;
}

export interface JobMatchResult {
  matchScore: number; // 0 - 100
  matchedSkills: string[];
  missingSkills: string[];
  experienceGap: string | null;
  recommendedAction: string;
  skillGaps: SkillGapItem[];
}

export function calculateJobMatch(
  studentSkills: Array<{ name: string; proficiency: string; category?: string }>,
  requiredSkills: string[],
  preferredSkills: string[] = [],
  studentExpSummary: string = ''
): JobMatchResult {
  const normalizedStudentMap = new Map<string, string>();
  studentSkills.forEach((s) => {
    normalizedStudentMap.set(s.name.toLowerCase().trim(), s.proficiency);
  });

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];
  const skillGaps: SkillGapItem[] = [];

  let totalWeightedReq = 0;
  let earnedScore = 0;

  // Evaluate Required Skills (Weight = 3)
  requiredSkills.forEach((req) => {
    totalWeightedReq += 3;
    const reqLower = req.toLowerCase().trim();
    let found = false;

    for (const [sName, prof] of normalizedStudentMap.entries()) {
      if (sName.includes(reqLower) || reqLower.includes(sName)) {
        found = true;
        matchedSkills.push(req);
        const profMultiplier = prof === 'Advanced' ? 1.0 : prof === 'Intermediate' ? 0.75 : 0.45;
        earnedScore += 3 * profMultiplier;

        const studentProfPct = prof === 'Advanced' ? 90 : prof === 'Intermediate' ? 65 : 35;
        if (studentProfPct < 80) {
          skillGaps.push({
            skill: req,
            category: 'Required Core',
            studentLevel: studentProfPct,
            requiredLevel: 85,
            gapScore: 85 - studentProfPct,
            importance: 'High',
            learningEffort: '1-2 weeks',
            recommendedAction: `Deepen ${req} practical problem solving and real-world project application.`,
          });
        }
        break;
      }
    }

    if (!found) {
      missingSkills.push(req);
      skillGaps.push({
        skill: req,
        category: 'Missing Core',
        studentLevel: 10,
        requiredLevel: 80,
        gapScore: 70,
        importance: 'High',
        learningEffort: '2-3 weeks',
        recommendedAction: `Build a focused project module using ${req} and complete standard interview questions.`,
      });
    }
  });

  // Evaluate Preferred Skills (Weight = 1)
  preferredSkills.forEach((pref) => {
    totalWeightedReq += 1;
    const prefLower = pref.toLowerCase().trim();
    let found = false;

    for (const [sName, prof] of normalizedStudentMap.entries()) {
      if (sName.includes(prefLower) || prefLower.includes(sName)) {
        found = true;
        matchedSkills.push(pref);
        const profMultiplier = prof === 'Advanced' ? 1.0 : prof === 'Intermediate' ? 0.75 : 0.5;
        earnedScore += 1 * profMultiplier;
        break;
      }
    }

    if (!found) {
      missingSkills.push(pref);
      skillGaps.push({
        skill: pref,
        category: 'Preferred / Bonus',
        studentLevel: 15,
        requiredLevel: 60,
        gapScore: 45,
        importance: 'Medium',
        learningEffort: '1 week',
        recommendedAction: `Review core concepts and architectural trade-offs of ${pref}.`,
      });
    }
  });

  const baseMatch = totalWeightedReq > 0 ? Math.round((earnedScore / totalWeightedReq) * 100) : 75;
  const matchScore = Math.min(100, Math.max(25, baseMatch));

  // Determine Experience Gap
  let experienceGap: string | null = null;
  if (missingSkills.some((s) => /docker|aws|cloud|kubernetes|ci\/cd/i.test(s))) {
    experienceGap = 'Cloud deployment and DevOps infrastructure experience is not clearly demonstrated in project portfolio.';
  } else if (missingSkills.some((s) => /system design|microservices|distributed/i.test(s))) {
    experienceGap = 'Large-scale system design and distributed architecture patterns require further demonstration.';
  } else if (missingSkills.length > 2) {
    experienceGap = `Lacks direct hands-on evidence for ${missingSkills.slice(0, 2).join(' and ')}.`;
  }

  let recommendedAction = `You are a strong ${matchScore}% match for this role. `;
  if (missingSkills.length > 0) {
    recommendedAction += `Prioritize learning ${missingSkills.slice(0, 3).join(', ')} and add relevant bullet points to your resume.`;
  } else {
    recommendedAction += `Your skills closely align with this job profile. Focus on mock interview revision and company-specific rounds.`;
  }

  return {
    matchScore,
    matchedSkills: Array.from(new Set(matchedSkills)),
    missingSkills: Array.from(new Set(missingSkills)),
    experienceGap,
    recommendedAction,
    skillGaps: skillGaps.sort((a, b) => b.gapScore - a.gapScore),
  };
}
