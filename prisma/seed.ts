import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding for PrepAI...');

  const passwordHash = await bcrypt.hash('Student123!', 10);
  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);

  // 1. Create Student User (Safe upsert)
  const student = await prisma.user.upsert({
    where: { email: 'student@prepai.dev' },
    update: {},
    create: {
      email: 'student@prepai.dev',
      password: passwordHash,
      name: 'Praveen Kumar',
      role: 'STUDENT',
      college: 'National Institute of Technology',
      degree: 'B.Tech',
      branch: 'Computer Science and Engineering',
      gradYear: 2026,
      streak: 12,
      lastActiveDate: new Date(),
    },
  });

  // 2. Create Admin User (Safe upsert)
  const _admin = await prisma.user.upsert({
    where: { email: 'admin@prepai.dev' },
    update: {},
    create: {
      email: 'admin@prepai.dev',
      password: adminPasswordHash,
      name: 'Platform Admin',
      role: 'ADMIN',
      college: 'PrepAI HQ',
      degree: 'M.Tech',
      branch: 'Computer Science',
      gradYear: 2020,
      streak: 45,
    },
  });

  // 3. Create Profile for Student
  await prisma.profile.upsert({
    where: { userId: student.id },
    update: {},
    create: {
      userId: student.id,
      targetRole: 'Backend Developer',
      preferredDomain: 'Distributed Systems & Cloud',
      targetCompanies: JSON.stringify(['Google', 'Amazon', 'Microsoft', 'Atlassian']),
      preferredLocation: 'Bengaluru / Hyderabad / Remote',
      expectedPackage: '18-24 LPA',
      cgpa: 8.8,
      backlogs: 0,
      dsaExp: 'Intermediate',
      problemsSolved: 68,
      devExp: 'Intermediate',
      projectsCount: 4,
      internships: 'Software Engineering Intern at CloudScale (3 months)',
      interviewExp: 'Attempted 4 mock interviews and 2 actual technical rounds',
    },
  });

  // 4. Create Skills for Student
  const skillsData = [
    { name: 'Data Structures & Algorithms', category: 'Core CS', proficiency: 'Advanced', verified: true },
    { name: 'JavaScript', category: 'Languages', proficiency: 'Advanced', verified: true },
    { name: 'TypeScript', category: 'Languages', proficiency: 'Advanced', verified: true },
    { name: 'Node.js', category: 'Frameworks', proficiency: 'Intermediate', verified: true },
    { name: 'React', category: 'Frameworks', proficiency: 'Advanced', verified: true },
    { name: 'SQL', category: 'Databases', proficiency: 'Intermediate', verified: true },
    { name: 'PostgreSQL', category: 'Databases', proficiency: 'Intermediate', verified: false },
    { name: 'MongoDB', category: 'Databases', proficiency: 'Intermediate', verified: false },
    { name: 'Redis', category: 'Databases', proficiency: 'Beginner', verified: false },
    { name: 'System Design', category: 'Core CS', proficiency: 'Beginner', verified: false },
    { name: 'Docker', category: 'Cloud & DevOps', proficiency: 'Beginner', verified: false },
    { name: 'AWS', category: 'Cloud & DevOps', proficiency: 'Beginner', verified: false },
    { name: 'C++', category: 'Languages', proficiency: 'Intermediate', verified: true },
    { name: 'Git & GitHub', category: 'Tools', proficiency: 'Advanced', verified: true },
  ];

  for (const s of skillsData) {
    await prisma.userSkill.upsert({
      where: {
        userId_name: {
          userId: student.id,
          name: s.name,
        },
      },
      update: {},
      create: {
        userId: student.id,
        name: s.name,
        category: s.category,
        proficiency: s.proficiency,
        verified: s.verified,
      },
    });
  }

  // 5. Create Resume & Analysis for Student
  const existingResume = await prisma.resume.findFirst({
    where: { userId: student.id },
  });

  if (!existingResume) {
    await prisma.resume.create({
    data: {
      userId: student.id,
      fileName: 'Praveen_Kumar_Resume_2026.pdf',
      fileSize: 1048576,
      rawText: `Praveen Kumar - Backend & Full Stack Developer. Email: praveen@example.com. Education: B.Tech CSE (CGPA 8.8). Skills: TypeScript, React, Node.js, Express, PostgreSQL, Prisma, C++, DSA. Projects: E-Commerce Microservices Platform (React, Node.js, Docker, Stripe), Realtime Collaborative Editor (WebSockets, Redis). Experience: SDE Intern at CloudScale.`,
      parsedData: JSON.stringify({
        name: 'Praveen Kumar',
        email: 'praveen@example.com',
        education: [{ institution: 'National Institute of Technology', degree: 'B.Tech CSE', year: '2022-2026', cgpa: '8.8' }],
        skills: ['TypeScript', 'Node.js', 'React', 'PostgreSQL', 'Redis', 'Docker', 'C++', 'System Design'],
        projects: [
          { title: 'E-Commerce Microservices Platform', tech: 'Node.js, PostgreSQL, Docker', description: 'Engineered backend order processing handling 1000+ RPS with JWT auth and Redis caching.' },
          { title: 'Realtime Collaborative Editor', tech: 'React, WebSockets, Redis', description: 'Built operational transformation engine supporting concurrent document edits with sub-50ms latency.' }
        ],
        experience: [{ company: 'CloudScale', role: 'Software Engineering Intern', duration: 'May 2025 - Aug 2025', description: 'Optimized REST API query throughput by 35% using PostgreSQL indexing and caching.' }]
      }),
      overallScore: 82,
      atsScore: 85,
      technicalScore: 88,
      projectScore: 84,
      experienceScore: 78,
      impactScore: 72,
      formattingScore: 90,
      keywordScore: 80,
      completenessScore: 86,
      strengths: JSON.stringify([
        'Strong technical stack alignment with backend & full stack roles',
        'Clean ATS-friendly single-column structure and clear headings',
        'Quantified performance metrics present in internship experience (35% API throughput optimization)',
        'Good demonstration of real-time communication & distributed concepts in projects'
      ]),
      weaknesses: JSON.stringify([
        'Project descriptions lack explicit business scale and user traffic metrics',
        'Cloud deployment details (AWS/GCP/CI-CD pipelines) are underrepresented',
        'Missing unit testing & code coverage benchmarks in project portfolio'
      ]),
      suggestions: JSON.stringify([
        'Add measurable metrics to the E-Commerce project: specify latency reduction, stress-test concurrency limits, or simulated transaction volume.',
        'Explicitly mention AWS services (e.g. S3, EC2, CloudFront) or Docker orchestration used during project deployments.',
        'Include a dedicated certifications or competitive programming section (LeetCode rating / CodeForces handle).'
      ])
    }
  });
  }

  // 6. Create Curated DSA Problems
  const dsaProblemsData = [
    {
      title: 'Two Sum',
      difficulty: 'Easy',
      topic: 'Arrays',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/two-sum/',
      description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.',
      hints: JSON.stringify([
        'A brute-force search checking all pairs takes O(N^2) time. Can we do better with auxiliary memory?',
        'As you iterate through the array, what value are you looking for to complete the target sum?',
        'Use a Hash Map to store elements you have seen so far as keys, with their index as the value.',
        'For each number x at index i, check if (target - x) already exists in the Hash Map. If it does, return [map.get(target - x), i]. Otherwise, insert x -> i.',
        'Optimal Code Approach: One-pass Hash Table. Time: O(N), Space: O(N).'
      ]),
      approach: 'Use a single-pass hash map to lookup complement (target - nums[i]) in O(1) average time.',
      complexity: 'Time: O(N) | Space: O(N)',
      solution: `function twoSum(nums: number[], target: number): number[] {
  const map = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement)!, i];
    }
    map.set(nums[i], i);
  }
  return [];
}`,
      similarProblems: JSON.stringify(['3Sum', '4Sum', 'Two Sum II - Input Array Is Sorted', 'Subarray Sum Equals K'])
    },
    {
      title: 'Best Time to Buy and Sell Stock',
      difficulty: 'Easy',
      topic: 'Arrays',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
      description: 'You are given an array prices where prices[i] is the price of a given stock on the ith day. You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.',
      hints: JSON.stringify([
        'You must buy before you can sell.',
        'Track the minimum price seen so far as you iterate from left to right.',
        'At each day i, calculate potential profit: prices[i] - minPrice.',
        'Maintain the maximum profit observed across all days.',
        'Single pass O(N) algorithm with O(1) extra variables.'
      ]),
      approach: 'Greedy single pass tracking minPrice and maxProfit.',
      complexity: 'Time: O(N) | Space: O(1)',
      solution: `function maxProfit(prices: number[]): number {
  let minPrice = Infinity;
  let maxProfit = 0;
  for (const price of prices) {
    if (price < minPrice) minPrice = price;
    else if (price - minPrice > maxProfit) maxProfit = price - minPrice;
  }
  return maxProfit;
}`,
      similarProblems: JSON.stringify(['Best Time to Buy and Sell Stock II', 'Maximum Subarray'])
    },
    {
      title: 'Longest Substring Without Repeating Characters',
      difficulty: 'Medium',
      topic: 'Strings',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
      description: 'Given a string s, find the length of the longest substring without repeating characters.',
      hints: JSON.stringify([
        'Think of a contiguous sliding window [left, right] over the string.',
        'Use a hash set or map to keep track of characters currently inside the window.',
        'When right encounter a duplicate character, shrink left until the window becomes valid again.',
        'To jump left directly, map each character to its most recent index + 1.',
        'Keep updating maxLen = Math.max(maxLen, right - left + 1).'
      ]),
      approach: 'Sliding window with character index hash map.',
      complexity: 'Time: O(N) | Space: O(min(N, M)) where M is charset size',
      solution: `function lengthOfLongestSubstring(s: string): number {
  const map = new Map<string, number>();
  let maxLen = 0, left = 0;
  for (let right = 0; right < s.length; right++) {
    if (map.has(s[right])) {
      left = Math.max(left, map.get(s[right])! + 1);
    }
    map.set(s[right], right);
    maxLen = Math.max(maxLen, right - left + 1);
  }
  return maxLen;
}`,
      similarProblems: JSON.stringify(['Minimum Window Substring', 'Longest Repeating Character Replacement'])
    },
    {
      title: 'Reverse Linked List',
      difficulty: 'Easy',
      topic: 'Linked Lists',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/reverse-linked-list/',
      description: 'Given the head of a singly linked list, reverse the list, and return the reversed list.',
      hints: JSON.stringify([
        'You need three pointers: prev (initially null), curr (initially head), and nextTemp.',
        'Before overwriting curr.next, store curr.next in nextTemp.',
        'Set curr.next = prev to reverse the link pointer.',
        'Advance prev = curr, and curr = nextTemp.',
        'Return prev when curr becomes null.'
      ]),
      approach: 'Iterative three-pointer link reversal.',
      complexity: 'Time: O(N) | Space: O(1)',
      solution: `function reverseList(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null;
  let curr = head;
  while (curr !== null) {
    const nextTemp = curr.next;
    curr.next = prev;
    prev = curr;
    curr = nextTemp;
  }
  return prev;
}`,
      similarProblems: JSON.stringify(['Reverse Linked List II', 'Palindrome Linked List'])
    },
    {
      title: 'Valid Parentheses',
      difficulty: 'Easy',
      topic: 'Stacks',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/valid-parentheses/',
      description: 'Given a string s containing just the characters "(", ")", "{", "}", "[" and "]", determine if the input string is valid.',
      hints: JSON.stringify([
        'Opening brackets must be closed in reverse order of appearance (LIFO).',
        'Use a Stack data structure.',
        'Push opening brackets onto stack; when encountering a closing bracket, check top of stack.',
        'If stack is empty or top does not match matching bracket type, string is invalid.',
        'Finally verify stack is completely empty.'
      ]),
      approach: 'Stack-based bracket matching with hash table.',
      complexity: 'Time: O(N) | Space: O(N)',
      solution: `function isValid(s: string): boolean {
  const stack: string[] = [];
  const map: Record<string, string> = { ')': '(', '}': '{', ']': '[' };
  for (const char of s) {
    if (map[char]) {
      if (stack.pop() !== map[char]) return false;
    } else {
      stack.push(char);
    }
  }
  return stack.length === 0;
}`,
      similarProblems: JSON.stringify(['Generate Parentheses', 'Longest Valid Parentheses'])
    },
    {
      title: 'Binary Tree Level Order Traversal',
      difficulty: 'Medium',
      topic: 'Trees',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
      description: 'Given the root of a binary tree, return the level order traversal of its nodes values (i.e., from left to right, level by level).',
      hints: JSON.stringify([
        'Level order traversal corresponds to Breadth-First Search (BFS).',
        'Use a Queue to hold tree nodes.',
        'Process nodes level by level by recording queue.length at the start of each level iteration.',
        'Extract nodes from queue, push children (left then right) back to queue.',
        'Append current level array to main result list.'
      ]),
      approach: 'Queue-based BFS level by level processing.',
      complexity: 'Time: O(N) | Space: O(N)',
      solution: `function levelOrder(root: TreeNode | null): number[][] {
  if (!root) return [];
  const result: number[][] = [];
  const queue: TreeNode[] = [root];
  while (queue.length > 0) {
    const levelSize = queue.length;
    const currentLevel: number[] = [];
    for (let i = 0; i < levelSize; i++) {
      const node = queue.shift()!;
      currentLevel.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    result.push(currentLevel);
  }
  return result;
}`,
      similarProblems: JSON.stringify(['Binary Tree Zigzag Level Order Traversal', 'Binary Tree Right Side View'])
    },
    {
      title: 'Lowest Common Ancestor of a Binary Tree',
      difficulty: 'Medium',
      topic: 'Trees',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/',
      description: 'Given a binary tree, find the lowest common ancestor (LCA) of two given nodes, p and q.',
      hints: JSON.stringify([
        'If root is null, or root is either p or q, root is the candidate LCA for this subtree.',
        'Recurse on the left subtree and right subtree.',
        'If both left and right return non-null, root is the LCA split point.',
        'If only one side returns non-null, pass that non-null node up.',
        'Post-order DFS returns the LCA in O(N) time.'
      ]),
      approach: 'Recursive DFS post-order traversal.',
      complexity: 'Time: O(N) | Space: O(H) recursion stack',
      solution: `function lowestCommonAncestor(root: TreeNode | null, p: TreeNode | null, q: TreeNode | null): TreeNode | null {
  if (!root || root === p || root === q) return root;
  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);
  if (left && right) return root;
  return left ? left : right;
}`,
      similarProblems: JSON.stringify(['Lowest Common Ancestor of BST'])
    },
    {
      title: 'Number of Islands',
      difficulty: 'Medium',
      topic: 'Graphs',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/number-of-islands/',
      description: 'Given an m x n 2D binary grid grid which represents a map of 1s (land) and 0s (water), return the number of islands. An island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically.',
      hints: JSON.stringify([
        'Treat the 2D grid as an unweighted graph where adjacent 1s have edges.',
        'Iterate through every cell (r, c) in the grid.',
        'When you find an unvisited "1", increment island counter and launch DFS or BFS.',
        'Sink the island by marking visited cells as "0" to avoid separate visited set overhead.',
        'Explore 4 cardinal directions: up, down, left, right.'
      ]),
      approach: 'Connected components via Grid DFS / Flood Fill.',
      complexity: 'Time: O(M * N) | Space: O(M * N) recursion stack in worst case',
      solution: `function numIslands(grid: string[][]): number {
  if (!grid || grid.length === 0) return 0;
  let count = 0;
  const rows = grid.length, cols = grid[0].length;
  function dfs(r: number, c: number) {
    if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] === '0') return;
    grid[r][c] = '0'; // mark visited
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '1') {
        count++;
        dfs(r, c);
      }
    }
  }
  return count;
}`,
      similarProblems: JSON.stringify(['Max Area of Island', 'Surrounded Regions', 'Rotting Oranges'])
    },
    {
      title: 'Coin Change',
      difficulty: 'Medium',
      topic: 'Dynamic Programming',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/coin-change/',
      description: 'You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money. Return the fewest number of coins that you need to make up that amount.',
      hints: JSON.stringify([
        'Notice optimal substructure: to find min coins for amount A, check min coins for (A - coin) + 1.',
        'Define dp[i] as the minimum coins needed for amount i.',
        'Initialize dp array of size (amount + 1) with Infinity, dp[0] = 0.',
        'For each amount from 1 to amount, iterate through every coin c. If c <= i, dp[i] = Math.min(dp[i], dp[i - c] + 1).',
        'Return dp[amount] === Infinity ? -1 : dp[amount].'
      ]),
      approach: 'Bottom-up 1D Dynamic Programming.',
      complexity: 'Time: O(amount * len(coins)) | Space: O(amount)',
      solution: `function coinChange(coins: number[], amount: number): number {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let i = 1; i <= amount; i++) {
    for (const coin of coins) {
      if (i >= coin) {
        dp[i] = Math.min(dp[i], dp[i - coin] + 1);
      }
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
      similarProblems: JSON.stringify(['Coin Change II', 'Combination Sum IV', 'Perfect Squares'])
    },
    {
      title: 'Longest Increasing Subsequence',
      difficulty: 'Medium',
      topic: 'Dynamic Programming',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/longest-increasing-subsequence/',
      description: 'Given an integer array nums, return the length of the longest strictly increasing subsequence.',
      hints: JSON.stringify([
        'Subsequence elements do not need to be consecutive.',
        'O(N^2) DP approach: dp[i] is length of LIS ending at index i.',
        'dp[i] = 1 + max(dp[j]) for all j < i where nums[j] < nums[i].',
        'Can we optimize to O(N log N)?',
        'Use patience sorting with binary search (tails array storing minimum ending elements of increasing subsequences).'
      ]),
      approach: 'Binary search with patience sorting (or DP array).',
      complexity: 'Time: O(N log N) | Space: O(N)',
      solution: `function lengthOfLIS(nums: number[]): number {
  const tails: number[] = [];
  for (const x of nums) {
    let l = 0, r = tails.length;
    while (l < r) {
      const m = Math.floor((l + r) / 2);
      if (tails[m] < x) l = m + 1;
      else r = m;
    }
    tails[l] = x;
  }
  return tails.length;
}`,
      similarProblems: JSON.stringify(['Russian Doll Envelopes', 'Maximum Length of Pair Chain'])
    },
    {
      title: 'Search in Rotated Sorted Array',
      difficulty: 'Medium',
      topic: 'Binary Search',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
      description: 'Given the array nums after the possible rotation and an integer target, return the index of target if it is in nums, or -1 if it is not in nums. You must write an algorithm with O(log n) runtime complexity.',
      hints: JSON.stringify([
        'Even after rotation, dividing the array at midpoint leaves at least one half strictly sorted.',
        'Find mid = Math.floor((left + right) / 2).',
        'Check if left half [left...mid] is sorted (nums[left] <= nums[mid]).',
        'If left is sorted, check if target lies between nums[left] and nums[mid]. If so, search left; else search right.',
        'If right half is sorted, do the symmetric range check.'
      ]),
      approach: 'Modified Binary Search checking sorted half.',
      complexity: 'Time: O(log N) | Space: O(1)',
      solution: `function search(nums: number[], target: number): number {
  let l = 0, r = nums.length - 1;
  while (l <= r) {
    const mid = Math.floor((l + r) / 2);
    if (nums[mid] === target) return mid;
    if (nums[l] <= nums[mid]) {
      if (target >= nums[l] && target < nums[mid]) r = mid - 1;
      else l = mid + 1;
    } else {
      if (target > nums[mid] && target <= nums[r]) l = mid + 1;
      else r = mid - 1;
    }
  }
  return -1;
}`,
      similarProblems: JSON.stringify(['Find Minimum in Rotated Sorted Array', 'Search in Rotated Sorted Array II'])
    },
    {
      title: 'Top K Frequent Elements',
      difficulty: 'Medium',
      topic: 'Heap',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/top-k-frequent-elements/',
      description: 'Given an integer array nums and an integer k, return the k most frequent elements. You may return the answer in any order.',
      hints: JSON.stringify([
        'Count frequencies using a Hash Map.',
        'To find top K: use a Min-Heap of size K, or Bucket Sort.',
        'Bucket Sort method: array of buckets where index represents frequency count.',
        'Fill buckets with elements, then iterate backwards from maximum frequency to extract K items.',
        'Bucket sort achieves O(N) time complexity and O(N) space.'
      ]),
      approach: 'Bucket sort by frequency in O(N) time.',
      complexity: 'Time: O(N) | Space: O(N)',
      solution: `function topKFrequent(nums: number[], k: number): number[] {
  const map = new Map<number, number>();
  for (const n of nums) map.set(n, (map.get(n) || 0) + 1);
  const buckets: number[][] = Array.from({ length: nums.length + 1 }, () => []);
  for (const [n, count] of map.entries()) {
    buckets[count].push(n);
  }
  const res: number[] = [];
  for (let i = buckets.length - 1; i >= 0 && res.length < k; i--) {
    if (buckets[i].length > 0) res.push(...buckets[i]);
  }
  return res.slice(0, k);
}`,
      similarProblems: JSON.stringify(['Kth Largest Element in an Array', 'Sort Characters By Frequency'])
    },
    {
      title: 'Implement Queue using Stacks',
      difficulty: 'Easy',
      topic: 'Queues',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/implement-queue-using-stacks/',
      description: 'Implement a first in first out (FIFO) queue using only two stacks. The implemented queue should support all standard functions (push, peek, pop, and empty).',
      hints: JSON.stringify([
        'Use two stacks: inputStack for enqueue operations and outputStack for dequeue operations.',
        'Push elements directly into inputStack.',
        'When pop or peek is called, if outputStack is empty, transfer all elements from inputStack to outputStack.',
        'This inverts the order so that the oldest element sits at top of outputStack.',
        'Amortized time complexity for each operation is O(1).'
      ]),
      approach: 'Two-stack transfer with amortized O(1) operations.',
      complexity: 'Time: Amortized O(1) | Space: O(N)',
      solution: `class MyQueue {
  private inStack: number[] = [];
  private outStack: number[] = [];

  push(x: number): void {
    this.inStack.push(x);
  }

  pop(): number {
    this.peek();
    return this.outStack.pop()!;
  }

  peek(): number {
    if (this.outStack.length === 0) {
      while (this.inStack.length > 0) {
        this.outStack.push(this.inStack.pop()!);
      }
    }
    return this.outStack[this.outStack.length - 1];
  }

  empty(): boolean {
    return this.inStack.length === 0 && this.outStack.length === 0;
  }
}`,
      similarProblems: JSON.stringify(['Implement Stack using Queues'])
    },
    {
      title: 'Validate Binary Search Tree',
      difficulty: 'Medium',
      topic: 'BST',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/validate-binary-search-tree/',
      description: 'Given the root of a binary tree, determine if it is a valid binary search tree (BST).',
      hints: JSON.stringify([
        'A BST is valid if all nodes in left subtree are strictly less than root, and all nodes in right subtree are strictly greater.',
        'Checking node.left.val < node.val is NOT sufficient; whole subtree range must satisfy boundaries.',
        'Pass down valid range (minVal, maxVal) recursively during DFS traversal.',
        'For left child: update maxVal to root.val. For right child: update minVal to root.val.',
        'Alternatively: In-order traversal of a valid BST yields strictly increasing values.'
      ]),
      approach: 'Recursive DFS range validation with (min, max) bounds.',
      complexity: 'Time: O(N) | Space: O(H)',
      solution: `function isValidBST(root: TreeNode | null, min = -Infinity, max = Infinity): boolean {
  if (!root) return true;
  if (root.val <= min || root.val >= max) return false;
  return isValidBST(root.left, min, root.val) && isValidBST(root.right, root.val, max);
}`,
      similarProblems: JSON.stringify(['Kth Smallest Element in a BST', 'Inorder Successor in BST'])
    },
    {
      title: 'Climbing Stairs',
      difficulty: 'Easy',
      topic: 'Dynamic Programming',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/climbing-stairs/',
      description: 'You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?',
      hints: JSON.stringify([
        'To reach step i, you can arrive from step (i - 1) by taking 1 step, or step (i - 2) by taking 2 steps.',
        'Formula: ways(i) = ways(i - 1) + ways(i - 2).',
        'This is the Fibonacci sequence.',
        'Iterate from 3 to n maintaining two previous values.',
        'Time: O(N), Space: O(1).'
      ]),
      approach: 'Fibonacci recurrence relation with constant space.',
      complexity: 'Time: O(N) | Space: O(1)',
      solution: `function climbStairs(n: number): number {
  if (n <= 2) return n;
  let prev2 = 1, prev1 = 2;
  for (let i = 3; i <= n; i++) {
    const cur = prev1 + prev2;
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}`,
      similarProblems: JSON.stringify(['Min Cost Climbing Stairs', 'House Robber'])
    },
    {
      title: 'Counting Bits',
      difficulty: 'Easy',
      topic: 'Bit Manipulation',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/counting-bits/',
      description: 'Given an integer n, return an array ans of length n + 1 such that for each i (0 <= i <= n), ans[i] is the number of 1s in the binary representation of i.',
      hints: JSON.stringify([
        'Notice relation between number x and x >> 1 (x / 2).',
        'x >> 1 has the same bits except the least significant bit.',
        'Number of set bits in x = ans[x >> 1] + (x & 1).',
        'Iterate from 1 to n computing ans[i] in O(1) per step.',
        'Overall Time: O(N), Space: O(N).'
      ]),
      approach: 'DP with bit shift relation ans[i] = ans[i >> 1] + (i & 1).',
      complexity: 'Time: O(N) | Space: O(1) auxiliary',
      solution: `function countBits(n: number): number[] {
  const ans = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    ans[i] = ans[i >> 1] + (i & 1);
  }
  return ans;
}`,
      similarProblems: JSON.stringify(['Number of 1 Bits', 'Single Number'])
    }
  ];

  for (const prob of dsaProblemsData) {
    let createdProblem = await prisma.dSAProblem.findFirst({
      where: { title: prob.title },
    });
    if (!createdProblem) {
      createdProblem = await prisma.dSAProblem.create({ data: prob });
    }

    // Add progress status for student for some problems
    if (prob.title === 'Two Sum' || prob.title === 'Best Time to Buy and Sell Stock' || prob.title === 'Reverse Linked List' || prob.title === 'Climbing Stairs') {
      await prisma.dSAProgress.upsert({
        where: {
          userId_problemId: {
            userId: student.id,
            problemId: createdProblem.id,
          },
        },
        update: {},
        create: {
          userId: student.id,
          problemId: createdProblem.id,
          status: 'SOLVED',
          attemptCount: 1,
          timeTaken: 18,
          dateSolved: new Date(),
          notes: 'Solved with optimal one-pass hash map / greedy pointers.',
          hintLevelUsed: 1,
        },
      });
    } else if (prob.title === 'Number of Islands' || prob.title === 'Coin Change') {
      await prisma.dSAProgress.upsert({
        where: {
          userId_problemId: {
            userId: student.id,
            problemId: createdProblem.id,
          },
        },
        update: {},
        create: {
          userId: student.id,
          problemId: createdProblem.id,
          status: 'NEEDS_REVISION',
          attemptCount: 2,
          timeTaken: 35,
          dateSolved: new Date(Date.now() - 86400000 * 3),
          notes: 'Revisit graph boundary conditions & DP base cases.',
          hintLevelUsed: 3,
        },
      });
    }
  }

  // 7. Create Top Company Profiles
  const companiesData = [
    {
      name: 'Google',
      logo: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=128&auto=format&fit=crop&q=80',
      industry: 'Big Tech / Cloud / Search',
      description: 'World-renowned technology company focusing on search, cloud computing, AI, and distributed systems.',
      commonRoles: JSON.stringify(['Software Engineer L3/L4', 'Cloud Solutions Architect', 'Site Reliability Engineer']),
      requiredSkills: JSON.stringify(['Data Structures & Algorithms', 'C++', 'Java', 'Python', 'System Design', 'Concurrency']),
      interviewRounds: JSON.stringify(['Online Assessment (2 DSA problems)', 'Technical Screen (1 DSA medium-hard)', 'Onsite Round 1 (DSA Trees/Graphs)', 'Onsite Round 2 (DSA Dynamic Programming/DP)', 'Onsite Round 3 (System Design / Architecture)', 'Googlyness & Leadership']),
      frequentTopics: JSON.stringify(['Graphs (BFS/DFS/Dijkstra)', 'Dynamic Programming', 'Trees & BST', 'Trie & Segment Trees', 'Scalable System Architecture']),
      dsaDifficulty: 'Hard',
      prepResources: JSON.stringify([
        { title: 'Google Interview Guide', url: 'https://techdevguide.withgoogle.com/' },
        { title: 'Top 50 Google LeetCode Curated', url: 'https://leetcode.com/company/google/' },
        { title: 'Distributed Systems Patterns', url: 'https://cloud.google.com/architecture' }
      ])
    },
    {
      name: 'Amazon',
      logo: 'https://images.unsplash.com/photo-1523474253243-282a0762b113?w=128&auto=format&fit=crop&q=80',
      industry: 'E-Commerce / Cloud / AWS',
      description: 'Global e-commerce and cloud computing leader prioritizing Leadership Principles and scalable architecture.',
      commonRoles: JSON.stringify(['Software Development Engineer (SDE-1)', 'SDE-2', 'Frontend Engineer']),
      requiredSkills: JSON.stringify(['DSA', 'Java/C++/TypeScript', 'Object-Oriented Design', 'Low-Level Design', 'Amazon 16 Leadership Principles']),
      interviewRounds: JSON.stringify(['Online Assessment (Coding + Work Style Assessment)', 'Technical Round 1 (DSA + LP)', 'Technical Round 2 (DSA/LLD + LP)', 'Technical Round 3 (System Design / OOP + LP)', 'Bar Raiser Round']),
      frequentTopics: JSON.stringify(['Trees & Binary Search Trees', 'Heaps & Priority Queues', 'Graph Shortest Paths', 'Object-Oriented Parking Lot / Elevator Design', 'STAR Leadership Stories']),
      dsaDifficulty: 'Medium-Hard',
      prepResources: JSON.stringify([
        { title: 'Amazon Leadership Principles Framework', url: 'https://www.amazon.jobs/content/en/our-workplace/leadership-principles' },
        { title: 'Top Amazon DSA Problem Set', url: 'https://leetcode.com/company/amazon/' }
      ])
    },
    {
      name: 'Microsoft',
      logo: 'https://images.unsplash.com/photo-1642104704074-907c0698cbd9?w=128&auto=format&fit=crop&q=80',
      industry: 'Enterprise Software / Azure / AI',
      description: 'Leading global developer of personal-computer software, cloud services, operating systems, and developer tools.',
      commonRoles: JSON.stringify(['Software Engineer', 'Azure Cloud Engineer', 'Full Stack Developer']),
      requiredSkills: JSON.stringify(['C# / Java / C++', 'Data Structures', 'Operating Systems', 'DBMS', 'Computer Networks']),
      interviewRounds: JSON.stringify(['Codility Online Assessment', 'Technical Round 1 (DSA & Problem Solving)', 'Technical Round 2 (CS Fundamentals & Code Quality)', 'Technical Round 3 (Design & Problem Solving)', 'AA (As Appropriate) Director Round']),
      frequentTopics: JSON.stringify(['Linked Lists & Trees', 'Binary Search', 'Arrays & Strings', 'OS Threading & Deadlocks', 'SQL Queries & Indexing']),
      dsaDifficulty: 'Medium',
      prepResources: JSON.stringify([
        { title: 'Microsoft Technical Preparation', url: 'https://careers.microsoft.com/' },
        { title: 'Microsoft Top Interview Questions', url: 'https://leetcode.com/company/microsoft/' }
      ])
    },
    {
      name: 'TCS',
      logo: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=128&auto=format&fit=crop&q=80',
      industry: 'IT Services & Consulting',
      description: 'Multinational information technology services and consulting giant recruiting across Ninja, Digital, and Prime cadences.',
      commonRoles: JSON.stringify(['TCS Digital Developer', 'TCS Prime Innovator', 'Systems Engineer']),
      requiredSkills: JSON.stringify(['Core Java / Python / C', 'Basic DSA', 'SQL', 'Aptitude & Logical Reasoning', 'Communication Skills']),
      interviewRounds: JSON.stringify(['TCS NQT (Aptitude + Advanced Coding)', 'Technical Interview (Core Java, OOP, SQL, Project discussion)', 'Managerial Interview', 'HR Interview']),
      frequentTopics: JSON.stringify(['Array Manipulations & String Matching', 'OOP Concepts & Polymorphism', 'SQL Joins & Group By', 'Database Normalization', 'Final Year Project Walkthrough']),
      dsaDifficulty: 'Easy-Medium',
      prepResources: JSON.stringify([
        { title: 'TCS NQT Preparation Masterclass', url: 'https://learning.tcsionhub.in/' },
        { title: 'TCS Digital Coding Archives', url: 'https://www.geeksforgeeks.org/tag/tcs/' }
      ])
    }
  ];

  for (const comp of companiesData) {
    await prisma.company.upsert({
      where: { name: comp.name },
      update: {},
      create: comp,
    });
  }

  // 8. Create Curated Jobs
  const jobsData = [
    {
      title: 'Backend Software Engineer (Fresher / SDE 1)',
      company: 'TechCorp Distributed Systems',
      location: 'Bengaluru, India (Hybrid)',
      salary: '₹14 - ₹18 LPA',
      experience: '0 - 1 years',
      description: 'Join our high-throughput platform engineering group building scalable microservices, low-latency Redis caching layers, and PostgreSQL relational backends.',
      requiredSkills: JSON.stringify(['Node.js', 'TypeScript', 'PostgreSQL', 'Data Structures & Algorithms', 'REST APIs']),
      preferredSkills: JSON.stringify(['Docker', 'Redis', 'AWS', 'Kafka']),
      category: 'Backend',
      responsibilities: JSON.stringify([
        'Design and implement high-availability RESTful and GraphQL APIs.',
        'Optimize database queries and schema performance in PostgreSQL.',
        'Collaborate with frontend engineers to ship end-to-end features with high test coverage.'
      ])
    },
    {
      title: 'Full Stack Engineer - Early Career',
      company: 'NextGen SaaS Labs',
      location: 'Hyderabad, India (Remote)',
      salary: '₹12 - ₹16 LPA',
      experience: '0 - 2 years',
      description: 'Looking for a passionate Full Stack developer proficient in React, Next.js, and Node.js to build delightful customer-facing experiences.',
      requiredSkills: JSON.stringify(['React', 'Next.js', 'TypeScript', 'Node.js', 'SQL', 'Tailwind CSS']),
      preferredSkills: JSON.stringify(['Prisma', 'GraphQL', 'Jest / Vitest']),
      category: 'Full Stack',
      responsibilities: JSON.stringify([
        'Build responsive, accessible frontend interfaces with React & Tailwind CSS.',
        'Develop server-side business logic and authentication workflows.',
        'Maintain automated integration and component unit tests.'
      ])
    },
    {
      title: 'Software Development Engineer - SDE 1',
      company: 'CloudScale Technologies',
      location: 'Bengaluru, India (On-site)',
      salary: '₹20 - ₹26 LPA',
      experience: '0 - 1 years',
      description: 'Build enterprise-grade cloud observability and logging pipeline infrastructure handling multi-terabyte log aggregation.',
      requiredSkills: JSON.stringify(['Data Structures & Algorithms', 'Java', 'C++', 'System Design', 'PostgreSQL']),
      preferredSkills: JSON.stringify(['Kubernetes', 'Go', 'Distributed Systems']),
      category: 'Software Engineer',
      responsibilities: JSON.stringify([
        'Write clean, modular, and performant backend code.',
        'Solve complex algorithmic and data pipeline bottlenecks.',
        'Participate in architecture reviews and on-call rotation.'
      ])
    }
  ];

  for (const j of jobsData) {
    const existingJob = await prisma.job.findFirst({
      where: { title: j.title, company: j.company },
    });
    if (!existingJob) {
      await prisma.job.create({ data: j });
    }
  }

  // 9. Create Job Applications for Student in various Kanban columns
  const studentApplications = [
    {
      userId: student.id,
      company: 'Google',
      position: 'Software Engineer - University Graduate 2026',
      jobUrl: 'https://careers.google.com/jobs/results/12345',
      location: 'Bengaluru / Hyderabad',
      salary: '₹28 - ₹34 LPA',
      appliedDate: new Date(Date.now() - 86400000 * 14),
      interviewDate: new Date(Date.now() + 86400000 * 2),
      status: 'TECHNICAL_INTERVIEW',
      notes: 'Cleared OA with 100% test cases. Technical Round 1 scheduled for Thursday 3:00 PM.',
      resumeVersion: 'Praveen_Kumar_Resume_2026.pdf',
      jobDescription: 'Software Engineer role for graduating batch of 2026.'
    },
    {
      userId: student.id,
      company: 'Amazon',
      position: 'SDE-1 (Graduate)',
      jobUrl: 'https://amazon.jobs/en/jobs/45678',
      location: 'Bengaluru, India',
      salary: '₹22 - ₹28 LPA',
      appliedDate: new Date(Date.now() - 86400000 * 20),
      interviewDate: new Date(Date.now() + 86400000 * 5),
      status: 'OA',
      notes: 'Received HackerRank assessment link. 90 minutes test with 2 questions + work simulation.',
      resumeVersion: 'Praveen_Kumar_Resume_2026.pdf',
      jobDescription: 'Amazon SDE 1 Campus hiring.'
    },
    {
      userId: student.id,
      company: 'Microsoft',
      position: 'Software Engineer',
      jobUrl: 'https://careers.microsoft.com/us/en/job/98765',
      location: 'Hyderabad, India',
      salary: '₹24 - ₹30 LPA',
      appliedDate: new Date(Date.now() - 86400000 * 30),
      interviewDate: new Date(Date.now() + 86400000 * 8),
      status: 'HR_INTERVIEW',
      notes: 'Cleared technical interview round 1 and 2! Final hiring manager conversation coming up.',
      resumeVersion: 'Praveen_Kumar_Resume_2026.pdf',
      jobDescription: 'Core developer position.'
    },
    {
      userId: student.id,
      company: 'TechCorp Distributed Systems',
      position: 'Backend Software Engineer',
      jobUrl: 'https://techcorp.io/careers/sde',
      location: 'Bengaluru, India',
      salary: '₹16 LPA',
      appliedDate: new Date(Date.now() - 86400000 * 5),
      status: 'APPLIED',
      notes: 'Submitted application through campus portal referral.',
      resumeVersion: 'Praveen_Kumar_Resume_2026.pdf',
      jobDescription: 'Backend Engineer'
    },
    {
      userId: student.id,
      company: 'NextGen SaaS Labs',
      position: 'Full Stack Engineer',
      jobUrl: 'https://nextgen.dev/jobs',
      location: 'Remote',
      salary: '₹14 LPA',
      appliedDate: new Date(Date.now() - 86400000 * 2),
      status: 'SAVED',
      notes: 'Need to tailor resume to emphasize Next.js & GraphQL before submitting.',
      resumeVersion: 'Praveen_Kumar_Resume_2026.pdf',
      jobDescription: 'Full stack development role'
    }
  ];

  for (const app of studentApplications) {
    const existingApp = await prisma.jobApplication.findFirst({
      where: { userId: student.id, company: app.company, position: app.position },
    });
    if (!existingApp) {
      await prisma.jobApplication.create({ data: app });
    }
  }

  // 10. Create Study Plan & Tasks for Student
  let studyPlan = await prisma.studyPlan.findFirst({
    where: { userId: student.id },
  });

  if (!studyPlan) {
    studyPlan = await prisma.studyPlan.create({
      data: {
        userId: student.id,
        targetRole: 'Backend Developer',
        targetCompany: 'Google & Amazon',
        weeklyHours: 18,
        targetDate: new Date(Date.now() + 86400000 * 60), // 60 days
        status: 'ACTIVE'
      }
    });

    const studyTasksData = [
      {
        studyPlanId: studyPlan.id,
        weekNumber: 1,
        dayNumber: 1,
        category: 'DSA',
        title: 'Solve 2 Graph Problems (BFS & DFS Traversal)',
        description: 'Practice Number of Islands and Rotting Oranges on LeetCode.',
        status: 'COMPLETED',
        difficultyRating: 3,
        notes: 'Mastered grid boundary checks and visited matrix marking.',
        completedAt: new Date(Date.now() - 86400000 * 2)
      },
      {
        studyPlanId: studyPlan.id,
        weekNumber: 1,
        dayNumber: 2,
        category: 'DEV',
        title: 'Implement Redis Caching in REST API Project',
        description: 'Add cache-aside pattern with TTL expiration for user profile queries.',
        status: 'COMPLETED',
        difficultyRating: 2,
        notes: 'Integrated ioredis with fallback to PostgreSQL queries.',
        completedAt: new Date(Date.now() - 86400000 * 1)
      },
      {
        studyPlanId: studyPlan.id,
        weekNumber: 1,
        dayNumber: 3,
        category: 'CS_FUNDAMENTALS',
        title: 'Revise DBMS Indexing & B-Trees vs Hash Indexes',
        description: 'Study clustered vs non-clustered indexes and EXPLAIN ANALYZE query plans.',
        status: 'PENDING',
        difficultyRating: null,
        notes: null,
        completedAt: null
      },
      {
        studyPlanId: studyPlan.id,
        weekNumber: 1,
        dayNumber: 4,
        category: 'INTERVIEW',
        title: 'Complete 1 AI Mock Interview (Backend & Concurrency)',
        description: 'Take a 20-minute simulated technical interview in PrepAI.',
        status: 'PENDING',
        difficultyRating: null,
        notes: null,
        completedAt: null
      },
      {
        studyPlanId: studyPlan.id,
        weekNumber: 1,
        dayNumber: 5,
        category: 'RESUME',
        title: 'Add Quantified Throughput Metrics to E-Commerce Project',
        description: 'Update project bullet points with stress-tested 1000+ RPS latency numbers.',
        status: 'PENDING',
        difficultyRating: null,
        notes: null,
        completedAt: null
      },
      {
        studyPlanId: studyPlan.id,
        weekNumber: 2,
        dayNumber: 1,
        category: 'DSA',
        title: 'Dynamic Programming: 0/1 Knapsack & Subset Sum',
        description: 'Solve Coin Change and Partition Equal Subset Sum.',
        status: 'PENDING',
        difficultyRating: null,
        notes: null,
        completedAt: null
      }
    ];

    for (const t of studyTasksData) {
      await prisma.studyTask.create({ data: t });
    }
  }

  // 11. Create Past Mock Interview for Student
  const existingInterview = await prisma.interview.findFirst({
    where: { userId: student.id },
  });

  if (!existingInterview) {
    const pastInterview = await prisma.interview.create({
      data: {
        userId: student.id,
        targetRole: 'Backend Developer',
        difficulty: 'Intermediate',
        type: 'TECHNICAL',
        companyName: 'Google',
        overallScore: 78,
        correctnessScore: 82,
        clarityScore: 80,
        depthScore: 75,
        communicationScore: 78,
        confidenceScore: 74,
        structureScore: 80,
        problemSolvingScore: 75,
        strengths: JSON.stringify([
          'Demonstrated strong knowledge of relational database indexing and schema normalization',
          'Clear articulation of RESTful API status codes and idempotent endpoints',
          'Quickly recognized Hash Map optimization for Two Sum'
        ]),
        weaknesses: JSON.stringify([
          'Did not proactively discuss boundary edge cases (empty array, single element, integer overflow)',
          'Omitted time and space complexity analysis until prompted',
          'Needs deeper understanding of distributed consensus protocols (Raft/Paxos)'
        ]),
        recommendations: JSON.stringify([
          'Always state Big-O Time and Space complexities before writing code.',
          'Use the STAR framework when describing past project engineering trade-offs.',
          'Practice live problem solving with continuous aloud thought explanation.'
        ]),
        status: 'COMPLETED',
        completedAt: new Date(Date.now() - 86400000 * 2)
      }
    });

    await prisma.interviewMessage.createMany({
      data: [
        {
          interviewId: pastInterview.id,
          role: 'ASSISTANT',
          content: 'Hello Praveen! Welcome to your technical interview for the Backend Developer role. Let us begin: Can you explain how database indexing works in PostgreSQL and when an index might degrade write performance?',
          evaluation: null,
          score: null
        },
        {
          interviewId: pastInterview.id,
          role: 'USER',
          content: 'In PostgreSQL, indexes are typically B-Tree structures that allow O(log N) lookup rather than O(N) sequential scans. When you create an index on a column, the database creates a separate pointer structure. However, whenever you perform INSERT, UPDATE, or DELETE operations, the database must write to both the heap table and update every index, which introduces write amplification and I/O overhead.',
          evaluation: JSON.stringify({
            score: 85,
            feedback: 'Excellent answer. You clearly identified B-Trees, logarithmic lookup, and the write amplification trade-off.'
          }),
          score: 85
        },
        {
          interviewId: pastInterview.id,
          role: 'ASSISTANT',
          content: 'Great explanation. Now suppose we have a table with 50 million rows and we run a query filtering on both `user_id` and `created_at`. How would you design the index to optimize this query?',
          evaluation: null,
          score: null
        },
        {
          interviewId: pastInterview.id,
          role: 'USER',
          content: 'I would create a composite index on `(user_id, created_at)`. Because equality filters should come first, indexing `user_id` first allows exact matching, and then `created_at` allows range scans or sorting without extra sort operations.',
          evaluation: JSON.stringify({
            score: 88,
            feedback: 'Accurate and concise! Placing the equality column before the range/sort column in composite indexes is the optimal practice.'
          }),
          score: 88
        }
      ]
    });
  }

  // 12. Create Notifications for Student
  const notificationsData = [
    {
      userId: student.id,
      title: '🎯 Upcoming Google Technical Interview',
      message: 'Your Google Technical Interview is scheduled in 2 days. Review your Trees & Graphs DSA notes.',
      type: 'ALERT',
      isRead: false,
      link: '/applications'
    },
    {
      userId: student.id,
      title: '📈 Weekly Placement Readiness Update',
      message: 'Your Placement Readiness Score increased by +4% this week (now 81/100). Keep up the streak!',
      type: 'SUCCESS',
      isRead: false,
      link: '/dashboard'
    },
    {
      userId: student.id,
      title: '💡 DSA Revision Alert',
      message: '2 DSA problems (Number of Islands, Coin Change) are marked for revision.',
      type: 'WARNING',
      isRead: true,
      link: '/dsa'
    }
  ];

  for (const n of notificationsData) {
    const existingNotif = await prisma.notification.findFirst({
      where: { userId: student.id, title: n.title },
    });
    if (!existingNotif) {
      await prisma.notification.create({ data: n });
    }
  }

  console.log('✅ Database seeded successfully with users, DSA problems, company profiles, jobs, applications, and study tasks!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
