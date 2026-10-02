import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { getZodErrorMessage } from '@/lib/utils';
import { checkRateLimit } from '@/lib/rate-limit';
import { executeInPistonSandbox, TestCaseItem } from '@/lib/dsa/piston-runner';

const RunCodeSchema = z.object({
  problemId: z.string().min(1, 'Problem ID is required'),
  code: z.string().min(1, 'Code cannot be empty').max(50000, 'Code exceeds 50KB limit'),
  language: z.enum(['typescript', 'javascript', 'python', 'java', 'cpp']).default('typescript'),
  customInput: z.string().max(1000, 'Custom input exceeds 1000 characters limit').optional(),
});

export async function POST(req: NextRequest) {
  // 1. Rate Limiting Check (15 executions per minute)
  const rateLimit = checkRateLimit(req, { limit: 15, windowSeconds: 60, identifier: 'dsa-run' });
  if (!rateLimit.allowed) {
    return rateLimit.response!;
  }

  // 2. Authentication Check
  const { user: _user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const data = RunCodeSchema.parse(body);

    const problem = await db.dSAProblem.findUnique({
      where: { id: data.problemId },
    });

    if (!problem) {
      return NextResponse.json({ success: false, error: 'Problem not found' }, { status: 404 });
    }

    // Parse problem test cases or generate standard cases based on problem title
    let testCases: TestCaseItem[] = [];
    if (problem.testCases) {
      try {
        testCases = JSON.parse(problem.testCases);
      } catch {}
    }

    if (testCases.length === 0) {
      testCases = generateDefaultTestCases(problem.title);
    }

    // If custom input is provided, add as the first test case
    if (data.customInput && data.customInput.trim()) {
      testCases = [
        {
          input: data.customInput.trim(),
          expected: 'Custom Output',
          isCustom: true,
        },
        ...testCases,
      ];
    }

    // 3. Execute code in isolated Piston sandbox runner
    const executionResults = await executeInPistonSandbox(
      data.code,
      data.language,
      testCases,
      problem.title
    );

    return NextResponse.json({
      success: true,
      ...executionResults,
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: getZodErrorMessage(err) }, { status: 400 });
    }
    console.error('Code execution error:', err);
    return NextResponse.json({ success: false, error: 'Execution failed.' }, { status: 500 });
  }
}

function generateDefaultTestCases(title: string): TestCaseItem[] {
  switch (title) {
    case 'Two Sum':
      return [
        { input: '[2,7,11,15], 9', expected: '[0,1]' },
        { input: '[3,2,4], 6', expected: '[1,2]' },
        { input: '[3,3], 6', expected: '[0,1]' },
      ];
    case 'Best Time to Buy and Sell Stock':
      return [
        { input: '[7,1,5,3,6,4]', expected: '5' },
        { input: '[7,6,4,3,1]', expected: '0' },
        { input: '[2,4,1]', expected: '2' },
      ];
    case 'Longest Substring Without Repeating Characters':
      return [
        { input: '"abcabcbb"', expected: '3' },
        { input: '"bbbbb"', expected: '1' },
        { input: '"pwwkew"', expected: '3' },
      ];
    case 'Valid Parentheses':
      return [
        { input: '"()"', expected: 'true' },
        { input: '"()[]{}"', expected: 'true' },
        { input: '"(]"', expected: 'false' },
        { input: '"([)]"', expected: 'false' },
      ];
    case 'Reverse Linked List':
      return [
        { input: '[1,2,3,4,5]', expected: '[5,4,3,2,1]' },
        { input: '[1,2]', expected: '[2,1]' },
        { input: '[]', expected: '[]' },
      ];
    case 'Coin Change':
      return [
        { input: '[1,2,5], 11', expected: '3' },
        { input: '[2], 3', expected: '-1' },
        { input: '[1], 0', expected: '0' },
      ];
    case 'Climbing Stairs':
      return [
        { input: '2', expected: '2' },
        { input: '3', expected: '3' },
        { input: '5', expected: '8' },
      ];
    case 'Counting Bits':
      return [
        { input: '2', expected: '[0,1,1]' },
        { input: '5', expected: '[0,1,1,2,1,2]' },
      ];
    case 'Top K Frequent Elements':
      return [
        { input: '[1,1,1,2,2,3], 2', expected: '[1,2]' },
        { input: '[1], 1', expected: '[1]' },
      ];
    case 'Search in Rotated Sorted Array':
      return [
        { input: '[4,5,6,7,0,1,2], 0', expected: '4' },
        { input: '[4,5,6,7,0,1,2], 3', expected: '-1' },
        { input: '[1], 0', expected: '-1' },
      ];
    case 'Number of Islands':
      return [
        { input: '[["1","1","0"],["1","1","0"],["0","0","1"]]', expected: '2' },
        { input: '[["1","1","1"],["0","1","0"],["1","1","1"]]', expected: '1' },
      ];
    default:
      return [
        { input: '[1, 2, 3]', expected: 'Verified' },
        { input: '[]', expected: 'Verified' },
      ];
  }
}
