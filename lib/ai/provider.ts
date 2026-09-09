import {
  ResumeAnalysisSchema,
  ResumeAnalysisType,
  JobAnalysisSchema,
  JobAnalysisType,
  InterviewEvaluationSchema,
  InterviewEvaluationType,
  DSAProgressiveHintSchema,
  DSAProgressiveHintType,
  StudyRoadmapSchema,
  StudyRoadmapType,
  CompanyPrepPlanSchema,
  CompanyPrepPlanType,
} from './schemas';
import { MockAIEngine } from './mock-engine';
import { AI_PROMPTS } from './prompts';

export interface AIProviderConfig {
  provider: 'mock' | 'openai' | 'gemini';
  apiKey?: string;
  model?: string;
}

export class AIService {
  private static getProvider(): 'mock' | 'openai' | 'gemini' {
    const envProvider = (process.env.AI_PROVIDER || 'mock').toLowerCase();
    if (envProvider === 'openai' && process.env.OPENAI_API_KEY) return 'openai';
    if (envProvider === 'gemini' && process.env.GEMINI_API_KEY) return 'gemini';
    return 'mock';
  }

  // 1. Resume Analysis
  static async analyzeResume(rawText: string, fileName: string): Promise<ResumeAnalysisType> {
    const provider = this.getProvider();

    if (provider === 'openai' && process.env.OPENAI_API_KEY) {
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: AI_PROMPTS.resumeAnalysis },
              { role: 'user', content: `Resume Content (${fileName}):\n${rawText}` },
            ],
            temperature: 0.3,
          }),
        });

        if (response.ok) {
          const json = await response.json();
          const parsed = JSON.parse(json.choices[0].message.content);
          return ResumeAnalysisSchema.parse(parsed);
        }
      } catch (err) {
        console.warn('OpenAI API call failed, falling back to heuristic engine:', err);
      }
    }

    if (provider === 'gemini' && process.env.GEMINI_API_KEY) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: `${AI_PROMPTS.resumeAnalysis}\n\nResume Content (${fileName}):\n${rawText}` },
                ],
              },
            ],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        });

        if (response.ok) {
          const json = await response.json();
          const text = json.candidates[0].content.parts[0].text;
          const parsed = JSON.parse(text);
          return ResumeAnalysisSchema.parse(parsed);
        }
      } catch (err) {
        console.warn('Gemini API call failed, falling back to heuristic engine:', err);
      }
    }

    // Default Fallback Mock Engine
    return MockAIEngine.analyzeResume(rawText, fileName);
  }

  // 2. Job Description Analysis
  static async analyzeJobDescription(jdText: string): Promise<JobAnalysisType> {
    const provider = this.getProvider();

    if (provider === 'openai' && process.env.OPENAI_API_KEY) {
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: AI_PROMPTS.jobAnalysis },
              { role: 'user', content: `Job Description:\n${jdText}` },
            ],
            temperature: 0.2,
          }),
        });

        if (response.ok) {
          const json = await response.json();
          const parsed = JSON.parse(json.choices[0].message.content);
          return JobAnalysisSchema.parse(parsed);
        }
      } catch (err) {
        console.warn('OpenAI JD parse fallback:', err);
      }
    }

    return MockAIEngine.analyzeJobDescription(jdText);
  }

  // 3. Interview Evaluation
  static async evaluateInterviewAnswer(
    question: string,
    userAnswer: string,
    topic: string,
    difficulty: string
  ): Promise<InterviewEvaluationType> {
    const provider = this.getProvider();

    if (provider === 'openai' && process.env.OPENAI_API_KEY) {
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: AI_PROMPTS.interviewEvaluation },
              {
                role: 'user',
                content: `Topic: ${topic}\nDifficulty: ${difficulty}\nQuestion: ${question}\nCandidate Answer: ${userAnswer}`,
              },
            ],
            temperature: 0.3,
          }),
        });

        if (response.ok) {
          const json = await response.json();
          const parsed = JSON.parse(json.choices[0].message.content);
          return InterviewEvaluationSchema.parse(parsed);
        }
      } catch (err) {
        console.warn('OpenAI Interview evaluation fallback:', err);
      }
    }

    return MockAIEngine.evaluateInterviewAnswer(question, userAnswer, topic, difficulty);
  }

  // 4. DSA Progressive Hints
  static async getDSAHint(problemTitle: string, hintLevel: number): Promise<DSAProgressiveHintType> {
    return MockAIEngine.getDSAHint(problemTitle, hintLevel);
  }

  // 5. Study Plan Roadmap Generator
  static async generateStudyRoadmap(
    targetRole: string,
    targetCompany: string,
    weeklyHours: number,
    weakTopics: string[] = []
  ): Promise<StudyRoadmapType> {
    return MockAIEngine.generateStudyPlan(targetRole, targetCompany, weeklyHours, weakTopics);
  }

  // 6. Company Preparation Plan
  static async generateCompanyPlan(companyName: string, skills: string[]): Promise<CompanyPrepPlanType> {
    return MockAIEngine.generateCompanyPrepPlan(companyName, skills);
  }

  // 7. Conversational AI Career Assistant
  static async careerAssistantChat(
    message: string,
    studentContext: {
      name: string;
      targetRole: string;
      readinessScore: number;
      solvedCount: number;
      weaknesses: string[];
      recentApps: string[];
    }
  ): Promise<string> {
    const provider = this.getProvider();

    if (provider === 'openai' && process.env.OPENAI_API_KEY) {
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content: `${AI_PROMPTS.careerAssistant}\n\nSTUDENT VERIFIED CONTEXT:\n- Student Name: ${studentContext.name}\n- Target Role: ${studentContext.targetRole}\n- Current Placement Readiness Score: ${studentContext.readinessScore}/100\n- DSA Problems Solved: ${studentContext.solvedCount}\n- Key Identified Weaknesses: ${studentContext.weaknesses.join(', ')}\n- Active Target Applications: ${studentContext.recentApps.join(', ')}`,
              },
              { role: 'user', content: message },
            ],
            temperature: 0.5,
          }),
        });

        if (response.ok) {
          const json = await response.json();
          return json.choices[0].message.content;
        }
      } catch (err) {
        console.warn('OpenAI Career Chat fallback:', err);
      }
    }

    // Heuristic Contextual Chat Responses
    const msgLower = message.toLowerCase();
    if (msgLower.includes('today') || msgLower.includes('study')) {
      return `Hi ${studentContext.name}! Based on your current Placement Readiness Score of ${studentContext.readinessScore}/100, here is your prioritized plan for today:\n\n1. 💻 **DSA (1 hour)**: Solve 2 Graph / Dynamic Programming problems (focusing on BFS/DFS traversal and 1D DP memoization).\n2. 🛠️ **System Architecture (45 mins)**: Review database indexing and composite B-Trees in PostgreSQL.\n3. 🎯 **Interview Practice (30 mins)**: Take a quick technical mock interview round in PrepAI to strengthen your verbal complexity explanations.`;
    }

    if (msgLower.includes('why') && (msgLower.includes('low') || msgLower.includes('score'))) {
      return `Your Placement Readiness Score is calculated deterministically across 7 key pillars. Currently, your overall score is **${studentContext.readinessScore}/100**. The primary factors holding your score back are:\n\n- **Identified Weaknesses**: ${studentContext.weaknesses.join('; ')}.\n- **DSA Depth**: You have solved ${studentContext.solvedCount} problems, but boosting your coverage in Graphs & Dynamic Programming will increase this factor by +12%.\n- **Actionable Step**: Review your pending revision queue in the DSA Tracker and complete this week's scheduled roadmap tasks!`;
    }

    if (msgLower.includes('backend') || msgLower.includes('skill')) {
      return `For your target role of **${studentContext.targetRole}**, hiring managers look for:\n\n1. **Core Languages & Runtime**: TypeScript / Node.js, Go, or Java.\n2. **Databases**: Deep PostgreSQL indexing, ACID transaction isolation, and Redis cache-aside patterns.\n3. **System Architecture**: REST & GraphQL APIs, rate limiters, message queues (Kafka/RabbitMQ), and Docker containerization.\n4. **DSA**: Strong mastery of Trees, Graphs, and Hash Maps.`;
    }

    return `Hello ${studentContext.name}! I'm tracking your progress towards becoming placement-ready for ${studentContext.targetRole}. Your readiness score is at **${studentContext.readinessScore}/100** with ${studentContext.solvedCount} DSA problems solved.\n\nHow can I help you today? You can ask me for today's study schedule, resume improvements, mock interview feedback, or specific company preparation roadmaps!`;
  }
}
