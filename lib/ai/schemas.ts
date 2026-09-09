import { z } from 'zod';

// 1. Resume Analysis Output Schema
export const ResumeAnalysisSchema = z.object({
  overallScore: z.number().min(0).max(100),
  atsScore: z.number().min(0).max(100),
  technicalScore: z.number().min(0).max(100),
  projectScore: z.number().min(0).max(100),
  experienceScore: z.number().min(0).max(100),
  impactScore: z.number().min(0).max(100),
  formattingScore: z.number().min(0).max(100),
  keywordScore: z.number().min(0).max(100),
  completenessScore: z.number().min(0).max(100),
  extractedData: z.object({
    name: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    education: z.array(
      z.object({
        institution: z.string(),
        degree: z.string(),
        year: z.string().optional(),
        cgpa: z.string().optional(),
      })
    ).optional(),
    skills: z.array(z.string()),
    projects: z.array(
      z.object({
        title: z.string(),
        tech: z.string().optional(),
        description: z.string(),
      })
    ).optional(),
    experience: z.array(
      z.object({
        company: z.string(),
        role: z.string(),
        duration: z.string().optional(),
        description: z.string().optional(),
      })
    ).optional(),
  }),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  suggestions: z.array(z.string()),
});

export type ResumeAnalysisType = z.infer<typeof ResumeAnalysisSchema>;

// 2. Job Description Analysis Output Schema
export const JobAnalysisSchema = z.object({
  jobTitle: z.string(),
  company: z.string(),
  location: z.string(),
  salary: z.string().optional(),
  experience: z.string(),
  education: z.string().optional(),
  requiredSkills: z.array(z.string()),
  preferredSkills: z.array(z.string()),
  responsibilities: z.array(z.string()),
  categories: z.object({
    programming: z.array(z.string()),
    frameworks: z.array(z.string()),
    databases: z.array(z.string()),
    cloud: z.array(z.string()),
    devOps: z.array(z.string()),
    dsa: z.array(z.string()),
    systemDesign: z.array(z.string()),
    softSkills: z.array(z.string()),
  }),
  summary: z.string(),
});

export type JobAnalysisType = z.infer<typeof JobAnalysisSchema>;

// 3. Interview Question Generation Schema
export const InterviewQuestionGenSchema = z.object({
  questions: z.array(
    z.object({
      id: z.string(),
      question: z.string(),
      topic: z.string(),
      difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
      context: z.string().optional(),
      suggestedKeywords: z.array(z.string()),
    })
  ),
});

// 4. Interview Evaluation Schema
export const InterviewEvaluationSchema = z.object({
  score: z.number().min(0).max(100),
  correctness: z.number().min(0).max(100),
  clarity: z.number().min(0).max(100),
  technicalDepth: z.number().min(0).max(100),
  communication: z.number().min(0).max(100),
  confidence: z.number().min(0).max(100),
  structure: z.number().min(0).max(100),
  problemSolving: z.number().min(0).max(100),
  feedback: z.string(),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  recommendedImprovement: z.string(),
  followUpQuestion: z.string().optional(),
});

export type InterviewEvaluationType = z.infer<typeof InterviewEvaluationSchema>;

// 5. DSA Progressive Hint Schema
export const DSAProgressiveHintSchema = z.object({
  hintLevel: z.number().min(1).max(5),
  levelName: z.enum(['Hint 1', 'Hint 2', 'Approach', 'Detailed Explanation', 'Solution']),
  content: z.string(),
  timeComplexity: z.string().optional(),
  spaceComplexity: z.string().optional(),
  edgeCases: z.array(z.string()).optional(),
  similarProblems: z.array(z.string()).optional(),
});

export type DSAProgressiveHintType = z.infer<typeof DSAProgressiveHintSchema>;

// 6. Study Roadmap Generation Schema
export const StudyRoadmapSchema = z.object({
  title: z.string(),
  targetRole: z.string(),
  targetCompany: z.string().optional(),
  weeklyHours: z.number(),
  weeks: z.array(
    z.object({
      weekNumber: z.number(),
      theme: z.string(),
      tasks: z.array(
        z.object({
          category: z.enum(['DSA', 'DEV', 'CS_FUNDAMENTALS', 'INTERVIEW', 'RESUME']),
          title: z.string(),
          description: z.string(),
          estimatedMinutes: z.number(),
        })
      ),
    })
  ),
  adaptiveNotes: z.string(),
});

export type StudyRoadmapType = z.infer<typeof StudyRoadmapSchema>;

// 7. Company Preparation Plan Schema
export const CompanyPrepPlanSchema = z.object({
  company: z.string(),
  hiringOverview: z.string(),
  roundsStrategy: z.array(
    z.object({
      roundName: z.string(),
      focusTopics: z.array(z.string()),
      preparationTips: z.string(),
    })
  ),
  priorityDSATopics: z.array(z.string()),
  mockInterviewQuestions: z.array(
    z.object({
      question: z.string(),
      category: z.string(),
      modelAnswerTip: z.string(),
    })
  ),
  timelineWeeks: z.number(),
});

export type CompanyPrepPlanType = z.infer<typeof CompanyPrepPlanSchema>;
