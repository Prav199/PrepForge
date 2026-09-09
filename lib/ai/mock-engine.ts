import {
  ResumeAnalysisType,
  JobAnalysisType,
  InterviewEvaluationType,
  StudyRoadmapType,
  DSAProgressiveHintType,
  CompanyPrepPlanType,
} from './schemas';

export class MockAIEngine {
  // 1. Mock Resume Analysis
  static analyzeResume(rawText: string, fileName: string): ResumeAnalysisType {
    const textLower = rawText.toLowerCase();

    const detectedSkills: string[] = [];
    const skillList = [
      'react', 'node.js', 'typescript', 'javascript', 'python', 'java', 'c++', 'sql',
      'postgresql', 'mongodb', 'docker', 'aws', 'redis', 'graphql', 'system design',
      'git', 'express', 'next.js', 'tailwind css', 'dsa'
    ];

    skillList.forEach((s) => {
      if (textLower.includes(s)) {
        detectedSkills.push(s.toUpperCase());
      }
    });

    if (detectedSkills.length === 0) {
      detectedSkills.push('TypeScript', 'React', 'Node.js', 'SQL', 'Git');
    }

    const hasNumbers = /\d+%|\d+\s*users|\d+\s*rps|\d+\s*ms|\d+\s*gb|\d+\s*k/i.test(rawText);
    const hasEducation = /b\.?tech|bachelor|degree|gpa|cgpa|university|college|institute/i.test(rawText);
    const hasProjects = /project|built|developed|engineered|implemented/i.test(rawText);
    const hasExperience = /intern|engineer|developer|experience|work/i.test(rawText);

    const atsScore = Math.min(95, 70 + (hasEducation ? 10 : 0) + (hasProjects ? 10 : 0));
    const technicalScore = Math.min(95, 60 + Math.min(30, detectedSkills.length * 3));
    const impactScore = hasNumbers ? 85 : 62;
    const projectScore = hasProjects ? 84 : 60;
    const experienceScore = hasExperience ? 80 : 65;
    const formattingScore = 88;
    const keywordScore = Math.min(92, 65 + detectedSkills.length * 2);
    const completenessScore = 84;

    const overallScore = Math.round(
      (atsScore * 0.2 +
        technicalScore * 0.2 +
        impactScore * 0.15 +
        projectScore * 0.15 +
        experienceScore * 0.15 +
        keywordScore * 0.15)
    );

    const strengths: string[] = [
      `Identified ${detectedSkills.length} relevant technical competencies: ${detectedSkills.slice(0, 5).join(', ')}.`,
      'Clean structural flow with distinct sections for Education, Skills, and Projects.',
      hasNumbers
        ? 'Good presence of quantitative indicators and performance metrics.'
        : 'Technical vocabulary shows good foundational understanding of modern frameworks.'
    ];

    const weaknesses: string[] = [];
    if (!hasNumbers) {
      weaknesses.push('Project descriptions lack measurable business or performance metrics (e.g. latency, user volume, RPS).');
    }
    if (!textLower.includes('docker') && !textLower.includes('aws') && !textLower.includes('cloud')) {
      weaknesses.push('Cloud deployment and containerization (Docker, AWS, CI/CD) are missing or underrepresented.');
    }
    if (!textLower.includes('test') && !textLower.includes('jest') && !textLower.includes('ci/cd')) {
      weaknesses.push('Automated testing, code quality tooling, and CI/CD pipelines are not mentioned.');
    }

    const suggestions: string[] = [
      'Rewrite project bullets with the Action-Context-Result formula: e.g., "Engineered REST API endpoints using Node.js & PostgreSQL, reducing query latency by 28% via indexing."',
      'Add a dedicated "Cloud & DevOps" section highlighting Docker containerization and cloud hosting experience.',
      'Highlight competitive programming milestones (e.g., "Solved 150+ DSA problems across LeetCode and GeeksforGeeks").'
    ];

    return {
      overallScore,
      atsScore,
      technicalScore,
      projectScore,
      experienceScore,
      impactScore,
      formattingScore,
      keywordScore,
      completenessScore,
      extractedData: {
        name: 'Candidate Profile',
        education: [
          {
            institution: 'Computer Science Department',
            degree: 'B.Tech in Computer Science & Engineering',
            year: '2022 - 2026',
            cgpa: '8.6/10'
          }
        ],
        skills: detectedSkills,
        projects: [
          {
            title: 'Full-Stack Distributed System',
            tech: detectedSkills.slice(0, 4).join(', '),
            description: 'Scalable web platform with relational database, caching layer, and responsive UI.'
          }
        ],
        experience: hasExperience
          ? [
              {
                company: 'Tech Internships / Labs',
                role: 'Software Engineering Trainee',
                duration: 'Summer 2025',
                description: 'Collaborated on developing and optimizing backend REST services.'
              }
            ]
          : []
      },
      strengths,
      weaknesses,
      suggestions
    };
  }

  // 2. Mock Job Description Analysis
  static analyzeJobDescription(jdText: string): JobAnalysisType {
    const textLower = jdText.toLowerCase();

    let jobTitle = 'Software Engineer';
    if (textLower.includes('backend')) jobTitle = 'Backend Software Engineer';
    else if (textLower.includes('frontend')) jobTitle = 'Frontend Engineer';
    else if (textLower.includes('full stack') || textLower.includes('fullstack')) jobTitle = 'Full Stack Developer';
    else if (textLower.includes('data analyst')) jobTitle = 'Data Analyst';
    else if (textLower.includes('data scientist') || textLower.includes('machine learning')) jobTitle = 'ML / Data Scientist';

    let company = 'Enterprise Tech';
    const compMatch = jdText.match(/(?:at|company|team at)\s+([A-Z][A-Za-z0-9\s]+)(?:\.|\n|,)/);
    if (compMatch && compMatch[1]) company = compMatch[1].trim().slice(0, 30);

    const requiredSkills: string[] = [];
    const preferredSkills: string[] = [];

    const skillCatalog = [
      { name: 'JavaScript', cat: 'programming' },
      { name: 'TypeScript', cat: 'programming' },
      { name: 'Python', cat: 'programming' },
      { name: 'Java', cat: 'programming' },
      { name: 'C++', cat: 'programming' },
      { name: 'React', cat: 'frameworks' },
      { name: 'Node.js', cat: 'frameworks' },
      { name: 'Next.js', cat: 'frameworks' },
      { name: 'Express', cat: 'frameworks' },
      { name: 'PostgreSQL', cat: 'databases' },
      { name: 'MongoDB', cat: 'databases' },
      { name: 'Redis', cat: 'databases' },
      { name: 'SQL', cat: 'databases' },
      { name: 'AWS', cat: 'cloud' },
      { name: 'GCP', cat: 'cloud' },
      { name: 'Docker', cat: 'devOps' },
      { name: 'Kubernetes', cat: 'devOps' },
      { name: 'CI/CD', cat: 'devOps' },
      { name: 'DSA', cat: 'dsa' },
      { name: 'System Design', cat: 'systemDesign' },
      { name: 'REST APIs', cat: 'frameworks' },
    ];

    skillCatalog.forEach((item) => {
      if (textLower.includes(item.name.toLowerCase())) {
        requiredSkills.push(item.name);
      }
    });

    if (requiredSkills.length === 0) {
      requiredSkills.push('Data Structures & Algorithms', 'TypeScript', 'Node.js', 'PostgreSQL', 'System Design');
    }

    if (textLower.includes('docker') || textLower.includes('aws') || textLower.includes('redis')) {
      preferredSkills.push('Docker', 'Redis', 'AWS Cloud Infrastructure');
    } else {
      preferredSkills.push('Microservices', 'GraphQL', 'Kafka');
    }

    return {
      jobTitle,
      company,
      location: textLower.includes('remote') ? 'Remote (India)' : 'Bengaluru / Hybrid',
      salary: textLower.includes('lpa') ? '₹12 - ₹20 LPA' : 'Competitive Market Standard',
      experience: textLower.includes('senior') ? '3-5 years' : '0-2 years (Campus / Early Career)',
      education: 'B.Tech/B.E in Computer Science, IT, or related technical disciplines',
      requiredSkills: Array.from(new Set(requiredSkills)),
      preferredSkills: Array.from(new Set(preferredSkills)),
      responsibilities: [
        'Design, build, and maintain efficient, testable, and reliable software components.',
        'Collaborate closely with cross-functional product and engineering teams.',
        'Participate in code reviews, design discussions, and system observability maintenance.',
        'Troubleshoot and resolve performance bottlenecks across services and database layers.'
      ],
      categories: {
        programming: requiredSkills.filter((s) => ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++'].includes(s)),
        frameworks: requiredSkills.filter((s) => ['React', 'Node.js', 'Next.js', 'Express', 'REST APIs'].includes(s)),
        databases: requiredSkills.filter((s) => ['PostgreSQL', 'MongoDB', 'Redis', 'SQL'].includes(s)),
        cloud: ['AWS', 'GCP'].filter((s) => textLower.includes(s.toLowerCase())),
        devOps: ['Docker', 'Kubernetes', 'CI/CD'].filter((s) => textLower.includes(s.toLowerCase())),
        dsa: ['DSA', 'Data Structures & Algorithms'].filter((s) => requiredSkills.includes(s)),
        systemDesign: ['System Design', 'Microservices'].filter((s) => textLower.includes(s.toLowerCase()) || requiredSkills.includes(s)),
        softSkills: ['Problem Solving', 'Communication', 'Team Collaboration']
      },
      summary: `Exciting opportunity for a ${jobTitle} at ${company} focusing on scalable software delivery and modern distributed systems.`
    };
  }

  // 3. Mock Interview Evaluation
  static evaluateInterviewAnswer(
    question: string,
    userAnswer: string,
    topic: string,
    difficulty: string
  ): InterviewEvaluationType {
    const answerLen = userAnswer.trim().split(/\s+/).length;
    const lowerAns = userAnswer.toLowerCase();

    let score = 70;
    if (answerLen > 40) score += 10;
    if (answerLen > 80) score += 5;
    if (lowerAns.includes('because') || lowerAns.includes('trade-off') || lowerAns.includes('complexity') || lowerAns.includes('time') || lowerAns.includes('o(')) {
      score += 10;
    }
    score = Math.min(95, Math.max(50, score));

    const correctness = Math.min(95, score + 2);
    const clarity = Math.min(95, score - 2);
    const technicalDepth = Math.min(95, answerLen > 60 ? score + 3 : score - 5);
    const communication = Math.min(95, score + 1);
    const confidence = Math.min(95, score);
    const structure = Math.min(95, answerLen > 50 ? score + 2 : score - 4);
    const problemSolving = Math.min(95, score);

    const strengths: string[] = [
      'Directly addressed the core concepts of the question without excessive digression.',
      'Used precise technical terminology relevant to the topic.'
    ];

    const weaknesses: string[] = [];
    if (!lowerAns.includes('complexity') && !lowerAns.includes('o(') && !lowerAns.includes('time')) {
      weaknesses.push('Did not explicitly state Big-O Time and Space complexity trade-offs.');
    }
    if (answerLen < 40) {
      weaknesses.push('Response was relatively brief; consider expanding on real-world edge cases.');
    }
    if (!lowerAns.includes('example') && !lowerAns.includes('for instance')) {
      weaknesses.push('Could be strengthened by anchoring with a concrete project or architecture example.');
    }

    const followUpQuestions: Record<string, string> = {
      default: 'How would your solution behave if the input size grew by a factor of 1000x, and what caching or indexing strategy would you introduce?',
      sql: 'How would you write a database migration to add an index on a table containing 10 million rows without taking a table-level write lock?',
      dsa: 'What are the boundary edge cases for this approach (e.g. negative numbers, empty arrays, single element), and how would you safeguard against stack overflow?',
      system: 'How would you guarantee data consistency across microservices if one database write fails midway through a distributed transaction?'
    };

    let followUp = followUpQuestions.default;
    if (lowerAns.includes('sql') || lowerAns.includes('database') || lowerAns.includes('index')) followUp = followUpQuestions.sql;
    else if (lowerAns.includes('array') || lowerAns.includes('tree') || lowerAns.includes('graph')) followUp = followUpQuestions.dsa;
    else if (lowerAns.includes('service') || lowerAns.includes('api') || lowerAns.includes('system')) followUp = followUpQuestions.system;

    return {
      score,
      correctness,
      clarity,
      technicalDepth,
      communication,
      confidence,
      structure,
      problemSolving,
      feedback: `You provided a solid technical foundation. Your answer shows familiarity with ${topic}, but make sure to always articulate time/space complexity and potential edge cases.`,
      strengths,
      weaknesses,
      recommendedImprovement: 'When answering in technical rounds, always state: 1) Core intuition, 2) Algorithm / Architecture steps, 3) Time & Space Complexity, 4) Edge cases handled.',
      followUpQuestion: followUp
    };
  }

  // 4. Mock Progressive DSA Hints
  static getDSAHint(problemTitle: string, hintLevel: number): DSAProgressiveHintType {
    const levelNames: Array<DSAProgressiveHintType['levelName']> = [
      'Hint 1',
      'Hint 2',
      'Approach',
      'Detailed Explanation',
      'Solution'
    ];

    const safeLevel = Math.max(1, Math.min(5, hintLevel));
    const levelName = levelNames[safeLevel - 1];

    const hintMap: Record<number, string> = {
      1: `[Hint 1]: Break down the problem inputs and constraints. What is the brute-force time complexity, and what repeated work can be avoided?`,
      2: `[Hint 2]: Consider using an auxiliary data structure (such as a Hash Map, Two Pointers, or a Monotonic Stack) to look up past states in O(1) time.`,
      3: `[Approach]: Formulate the invariant: As you scan the array/tree, maintain the optimal state seen so far. If you encounter a new element, update the candidate answer before modifying the state.`,
      4: `[Detailed Explanation]: 1. Initialize variables (e.g. map or pointers). 2. Iterate through each element i. 3. Check if complement/target exists in current window. 4. Update the running answer. 5. Return the accumulated result.`,
      5: `[Solution]: Complete reference code in TypeScript:\n// Optimal O(N) solution with single-pass traversal\nfunction solveProblem(items: number[]): number {\n  const seen = new Map<number, number>();\n  let best = 0;\n  for (let i = 0; i < items.length; i++) {\n    if (seen.has(items[i])) best = Math.max(best, i - seen.get(items[i])!);\n    else seen.set(items[i], i);\n  }\n  return best;\n}`
    };

    return {
      hintLevel: safeLevel,
      levelName,
      content: hintMap[safeLevel] || hintMap[1],
      timeComplexity: 'O(N) single pass',
      spaceComplexity: 'O(N) auxiliary hash table',
      edgeCases: ['Empty input array', 'All elements identical', 'Negative numbers and extreme integer bounds'],
      similarProblems: ['Two Sum II', 'Subarray Sum Equals K', 'Longest Substring Without Repeating Characters']
    };
  }

  // 5. Mock Study Plan Generator
  static generateStudyPlan(
    targetRole: string,
    targetCompany: string,
    weeklyHours: number,
    weakTopics: string[] = []
  ): StudyRoadmapType {
    return {
      title: `${targetRole} Placement Acceleration Plan (${targetCompany || 'Top Tech'})`,
      targetRole,
      targetCompany: targetCompany || 'Top Product Companies',
      weeklyHours,
      weeks: [
        {
          weekNumber: 1,
          theme: 'DSA Core: Arrays, Two Pointers & Hash Maps + Backend REST Basics',
          tasks: [
            {
              category: 'DSA',
              title: 'Master Two Sum, 3Sum, and Subarray Sum Equals K',
              description: 'Solve 6 array and hashing problems on LeetCode focusing on O(N) single-pass patterns.',
              estimatedMinutes: 180
            },
            {
              category: 'DEV',
              title: 'Refactor REST API with Zod validation & Error Middleware',
              description: 'Implement standardized JSON response envelopes and custom error classes in Express/Next.js.',
              estimatedMinutes: 120
            },
            {
              category: 'CS_FUNDAMENTALS',
              title: 'DBMS: Relational Normalization (1NF, 2NF, 3NF, BCNF) & ACID Properties',
              description: 'Review transaction isolation levels (Read Committed, Repeatable Read, Serializable).',
              estimatedMinutes: 90
            },
            {
              category: 'RESUME',
              title: 'Quantify Top 2 Project Descriptions with Metrics',
              description: 'Incorporate RPS, latency reduction, or test coverage numbers into project bullet points.',
              estimatedMinutes: 60
            }
          ]
        },
        {
          weekNumber: 2,
          theme: 'DSA Linked Lists & Sliding Window + Database Indexing Deep Dive',
          tasks: [
            {
              category: 'DSA',
              title: 'Sliding Window: Longest Substring Without Repeating Characters & Minimum Window Substring',
              description: 'Practice dynamic window resizing with hash map character frequencies.',
              estimatedMinutes: 180
            },
            {
              category: 'CS_FUNDAMENTALS',
              title: 'Database Indexing: B-Trees vs Hash Indexes & EXPLAIN ANALYZE',
              description: 'Understand composite indexing column ordering (equality before range queries).',
              estimatedMinutes: 90
            },
            {
              category: 'INTERVIEW',
              title: 'Complete 1 AI Mock Technical Interview (DSA + CS Fundamentals)',
              description: 'Practice answering 3 live questions with continuous aloud reasoning.',
              estimatedMinutes: 45
            }
          ]
        },
        {
          weekNumber: 3,
          theme: 'DSA Trees, BST & BFS/DFS + System Design Caching (Redis)',
          tasks: [
            {
              category: 'DSA',
              title: 'Binary Trees: Level Order Traversal, Lowest Common Ancestor, and Diameter of Binary Tree',
              description: 'Master post-order DFS and queue-based BFS level-by-level processing.',
              estimatedMinutes: 180
            },
            {
              category: 'DEV',
              title: 'Integrate Redis Cache-Aside Pattern with TTL Eviction',
              description: 'Implement distributed in-memory caching for frequently queried endpoints.',
              estimatedMinutes: 120
            },
            {
              category: 'INTERVIEW',
              title: 'STAR Method Behavioral Prep: Leadership & Conflict Resolution',
              description: 'Draft 3 structured STAR stories for behavioral hiring manager rounds.',
              estimatedMinutes: 60
            }
          ]
        },
        {
          weekNumber: 4,
          theme: 'DSA Graphs & Dynamic Programming + High-Level System Architecture',
          tasks: [
            {
              category: 'DSA',
              title: 'Graphs: Number of Islands, Rotting Oranges, and Course Schedule (Topological Sort)',
              description: 'Practice 2D grid flood-fill and cycle detection with Kahn’s BFS algorithm.',
              estimatedMinutes: 200
            },
            {
              category: 'CS_FUNDAMENTALS',
              title: 'System Design: Load Balancers, Rate Limiting, and Horizontal Scaling',
              description: 'Study Token Bucket algorithm and Consistent Hashing principles.',
              estimatedMinutes: 120
            },
            {
              category: 'INTERVIEW',
              title: 'Comprehensive Mock Interview (Company Specific Simulation)',
              description: 'Full 45-minute simulation matching target company interview rounds.',
              estimatedMinutes: 60
            }
          ]
        }
      ],
      adaptiveNotes: `This plan prioritizes your identified gap in system design and graph algorithms while maintaining your strong foundation in web frameworks.`
    };
  }

  // 6. Mock Company Prep Plan
  static generateCompanyPrepPlan(companyName: string, studentSkills: string[]): CompanyPrepPlanType {
    return {
      company: companyName,
      hiringOverview: `${companyName} conducts a structured 4 to 5 round interview loop focusing on rigorous problem solving, CS fundamentals, scalable architecture, and leadership alignment.`,
      roundsStrategy: [
        {
          roundName: 'Round 1: Online Assessment (OA)',
          focusTopics: ['DSA Arrays/Strings', 'Dynamic Programming', 'Logical Aptitude'],
          preparationTips: 'Complete 2 coding questions within 90 minutes. Strive for optimal time complexity to pass all hidden edge test cases.'
        },
        {
          roundName: 'Round 2: Technical Interview 1 (DSA & Problem Solving)',
          focusTopics: ['Trees & Graphs', 'Heaps', 'Recursion & Backtracking'],
          preparationTips: 'Clarify constraints upfront, state Big-O complexity before coding, and test code manually on an example input.'
        },
        {
          roundName: 'Round 3: Technical Interview 2 (CS Fundamentals & LLD)',
          focusTopics: ['DBMS Indexing & ACID', 'Operating Systems Concurrency', 'Object-Oriented Design'],
          preparationTips: 'Demonstrate clean modular code structure and explain solid OOP design principles.'
        },
        {
          roundName: 'Round 4: Hiring Manager / Culture Fit',
          focusTopics: ['STAR Behavioral Framework', 'Past Project Challenges', 'Company Motivation'],
          preparationTips: 'Use the STAR framework (Situation, Task, Action, Result) with quantified outcomes.'
        }
      ],
      priorityDSATopics: [
        'Graphs (BFS, DFS, Dijkstra, Topological Sort)',
        'Trees & Binary Search Trees',
        'Dynamic Programming (Knapsack, LCS, LIS)',
        'Sliding Window & Hash Maps'
      ],
      mockInterviewQuestions: [
        {
          question: `Why do you want to join ${companyName}, and how does your engineering background fit our platform?`,
          category: 'Behavioral / Motivation',
          modelAnswerTip: 'Highlight specific tech stack alignment, scale of company products, and your passion for high-impact systems.'
        },
        {
          question: 'Given a distributed stream of transactions, how would you detect fraud patterns with sub-second latency?',
          category: 'System Architecture',
          modelAnswerTip: 'Mention Kafka message brokers, sliding window stream aggregation, in-memory Redis feature stores, and ML scoring.'
        }
      ],
      timelineWeeks: 4
    };
  }
}
