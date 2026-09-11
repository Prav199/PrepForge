const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const expandedProblems = [
  // --- ARRAYS & HASHING ---
  {
    title: 'Two Sum',
    difficulty: 'Easy',
    topic: 'Arrays',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/two-sum/',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nExample 1:\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]\n\nConstraints:\n• 2 <= nums.length <= 10^4\n• -10^9 <= nums[i] <= 10^9\n• -10^9 <= target <= 10^9',
    hints: JSON.stringify([
      'A brute force approach checking every pair takes O(N^2) time.',
      'As you iterate, what number do you need to reach target?',
      'Use a Hash Map to store elements seen so far and their index.',
      'Check if (target - num) exists in the map. If so, return [map.get(target-num), index].',
      'Optimal Solution: Single-pass Hash Table in O(N) time and O(N) space.'
    ]),
    approach: 'Single-pass Hash Map storing element-to-index mapping.',
    complexity: 'Time: O(N) | Space: O(N)',
    solution: `function twoSum(nums: number[], target: number): number[] {
  const map = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) return [map.get(complement)!, i];
    map.set(nums[i], i);
  }
  return [];
}`,
    starterCode: JSON.stringify({
      typescript: `function twoSum(nums: number[], target: number): number[] {\n  // Write your solution here\n  \n}`,
      python: `def twoSum(nums: list[int], target: int) -> list[int]:\n    # Write your solution here\n    pass`,
      java: `class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your solution here\n    }\n};`
    }),
    testCases: JSON.stringify([
      { input: '[2,7,11,15], 9', expected: '[0,1]' },
      { input: '[3,2,4], 6', expected: '[1,2]' },
      { input: '[3,3], 6', expected: '[0,1]' }
    ]),
    similarProblems: JSON.stringify(['3Sum', '4Sum', 'Two Sum II', 'Subarray Sum Equals K'])
  },
  {
    title: 'Contains Duplicate',
    difficulty: 'Easy',
    topic: 'Arrays',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/contains-duplicate/',
    description: 'Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.\n\nExample 1:\nInput: nums = [1,2,3,1]\nOutput: true\n\nConstraints:\n• 1 <= nums.length <= 10^5',
    hints: JSON.stringify([
      'Sorting the array allows checking adjacent elements in O(N log N).',
      'Can we achieve linear O(N) time with auxiliary storage?',
      'Use a Hash Set to track seen numbers.',
      'If set already contains num, return true immediately.',
      'Optimal Solution: Set lookup in O(N) time and O(N) space.'
    ]),
    approach: 'Hash Set lookup during single linear iteration.',
    complexity: 'Time: O(N) | Space: O(N)',
    solution: `function containsDuplicate(nums: number[]): boolean {
  const set = new Set<number>();
  for (const n of nums) {
    if (set.has(n)) return true;
    set.add(n);
  }
  return false;
}`,
    starterCode: JSON.stringify({
      typescript: `function containsDuplicate(nums: number[]): boolean {\n  // Write your code here\n  \n}`,
      python: `def containsDuplicate(nums: list[int]) -> bool:\n    # Write your code here\n    pass`
    }),
    testCases: JSON.stringify([
      { input: '[1,2,3,1]', expected: 'true' },
      { input: '[1,2,3,4]', expected: 'false' },
      { input: '[1,1,1,3,3,4,3,2,4,2]', expected: 'true' }
    ]),
    similarProblems: JSON.stringify(['Contains Duplicate II', 'Valid Anagram'])
  },
  {
    title: 'Product of Array Except Self',
    difficulty: 'Medium',
    topic: 'Arrays',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/product-of-array-except-self/',
    description: 'Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i].\n\nYou must write an algorithm that runs in O(n) time and without using the division operation.',
    hints: JSON.stringify([
      'Think of product as prefix product multiplied by suffix product.',
      'Calculate prefix products in a first pass from left to right.',
      'Calculate suffix products in a second pass from right to left.',
      'Multiply prefix[i] * suffix[i] to get answer[i].',
      'Optimize space to O(1) auxiliary by building answer array directly.'
    ]),
    approach: 'Prefix and suffix product accumulators.',
    complexity: 'Time: O(N) | Space: O(1) auxiliary',
    solution: `function productExceptSelf(nums: number[]): number[] {
  const n = nums.length;
  const res = new Array(n).fill(1);
  let prefix = 1;
  for (let i = 0; i < n; i++) {
    res[i] = prefix;
    prefix *= nums[i];
  }
  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    res[i] *= suffix;
    suffix *= nums[i];
  }
  return res;
}`,
    starterCode: JSON.stringify({
      typescript: `function productExceptSelf(nums: number[]): number[] {\n  // Write solution here\n}`,
      python: `def productExceptSelf(nums: list[int]) -> list[int]:\n    pass`
    }),
    testCases: JSON.stringify([
      { input: '[1,2,3,4]', expected: '[24,12,8,6]' },
      { input: '[-1,1,0,-3,3]', expected: '[0,0,9,0,0]' }
    ]),
    similarProblems: JSON.stringify(['Trapping Rain Water', 'Maximum Product Subarray'])
  },
  {
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    topic: 'Arrays',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/maximum-subarray/',
    description: 'Given an integer array nums, find the subarray with the largest sum, and return its sum.\n\nExample 1:\nInput: nums = [-2,1,-3,4,-1,2,1,-5,4]\nOutput: 6 (Subarray [4,-1,2,1])',
    hints: JSON.stringify([
      'Kadane\'s Algorithm: Track current running sum vs resetting to current element.',
      'If currentSum drops below 0, it contributes negatively to subsequent sums.',
      'At each index: currentSum = Math.max(nums[i], currentSum + nums[i]).',
      'maxSum = Math.max(maxSum, currentSum).',
      'Single pass O(N) time and O(1) extra space.'
    ]),
    approach: 'Kadane\'s Dynamic Programming algorithm.',
    complexity: 'Time: O(N) | Space: O(1)',
    solution: `function maxSubArray(nums: number[]): number {
  let cur = nums[0], max = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    max = Math.max(max, cur);
  }
  return max;
}`,
    starterCode: JSON.stringify({
      typescript: `function maxSubArray(nums: number[]): number {\n  // Write your code here\n}`,
      python: `def maxSubArray(nums: list[int]) -> int:\n    pass`
    }),
    testCases: JSON.stringify([
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', expected: '6' },
      { input: '[1]', expected: '1' },
      { input: '[5,4,-1,7,8]', expected: '23' }
    ]),
    similarProblems: JSON.stringify(['Maximum Product Subarray', 'Best Time to Buy and Sell Stock'])
  },
  {
    title: '3Sum',
    difficulty: 'Medium',
    topic: 'Arrays',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/3sum/',
    description: 'Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.\n\nNotice that the solution set must not contain duplicate triplets.',
    hints: JSON.stringify([
      'Sort the array first to enable two-pointer traversal.',
      'Iterate index i from 0 to n-3. If nums[i] > 0, break early.',
      'Skip duplicate values of nums[i] (nums[i] === nums[i-1]).',
      'Set left = i + 1 and right = n - 1. If sum === 0, record triplet and advance both pointers past duplicates.',
      'Time complexity: O(N^2) with sorting O(N log N).'
    ]),
    approach: 'Sorting followed by fixed outer loop with two-pointer inner scan.',
    complexity: 'Time: O(N^2) | Space: O(1) auxiliary',
    solution: `function threeSum(nums: number[]): number[][] {
  nums.sort((a, b) => a - b);
  const res: number[][] = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let l = i + 1, r = nums.length - 1;
    while (l < r) {
      const sum = nums[i] + nums[l] + nums[r];
      if (sum === 0) {
        res.push([nums[i], nums[l], nums[r]]);
        while (l < r && nums[l] === nums[l + 1]) l++;
        while (l < r && nums[r] === nums[r - 1]) r--;
        l++; r--;
      } else if (sum < 0) l++;
      else r--;
    }
  }
  return res;
}`,
    starterCode: JSON.stringify({
      typescript: `function threeSum(nums: number[]): number[][] {\n  // Write solution here\n}`,
      python: `def threeSum(nums: list[int]) -> list[list[int]]:\n    pass`
    }),
    testCases: JSON.stringify([
      { input: '[-1,0,1,2,-1,-4]', expected: '[[-1,-1,2],[-1,0,1]]' },
      { input: '[0,1,1]', expected: '[]' },
      { input: '[0,0,0]', expected: '[[0,0,0]]' }
    ]),
    similarProblems: JSON.stringify(['Two Sum', '3Sum Closest', '4Sum'])
  },
  {
    title: 'Container With Most Water',
    difficulty: 'Medium',
    topic: 'Arrays',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/container-with-most-water/',
    description: 'You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]).\n\nFind two lines that together with the x-axis form a container, such that the container contains the most water.\n\nReturn the maximum amount of water a container can store.',
    hints: JSON.stringify([
      'Start with the widest container: left at 0, right at n-1.',
      'Area = Math.min(height[left], height[right]) * (right - left).',
      'To potentially find a larger area, move the pointer pointing to the shorter line inward.',
      'Continue until left and right pointers meet.',
      'Greedy two-pointer approach in O(N) time.'
    ]),
    approach: 'Two pointers starting at extremities moving shorter wall inward.',
    complexity: 'Time: O(N) | Space: O(1)',
    solution: `function maxArea(height: number[]): number {
  let l = 0, r = height.length - 1, max = 0;
  while (l < r) {
    const h = Math.min(height[l], height[r]);
    max = Math.max(max, h * (r - l));
    if (height[l] < height[r]) l++;
    else r--;
  }
  return max;
}`,
    starterCode: JSON.stringify({
      typescript: `function maxArea(height: number[]): number {\n  // Write solution here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[1,8,6,2,5,4,8,3,7]', expected: '49' },
      { input: '[1,1]', expected: '1' }
    ]),
    similarProblems: JSON.stringify(['Trapping Rain Water'])
  },
  {
    title: 'Trapping Rain Water',
    difficulty: 'Hard',
    topic: 'Arrays',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/trapping-rain-water/',
    description: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
    hints: JSON.stringify([
      'Water trapped above bar i = Math.max(0, Math.min(maxLeft, maxRight) - height[i]).',
      'Can be solved with DP arrays, monotonic stacks, or two pointers.',
      'Two pointer method: track leftMax and rightMax while moving the smaller boundary inward.',
      'If height[l] <= height[r]: if height[l] >= leftMax update leftMax; else add (leftMax - height[l]). l++.',
      'Time: O(N), Space: O(1).'
    ]),
    approach: 'Two pointers tracking leftMax and rightMax.',
    complexity: 'Time: O(N) | Space: O(1)',
    solution: `function trap(height: number[]): number {
  let l = 0, r = height.length - 1;
  let maxL = 0, maxR = 0, water = 0;
  while (l < r) {
    if (height[l] <= height[r]) {
      if (height[l] >= maxL) maxL = height[l];
      else water += maxL - height[l];
      l++;
    } else {
      if (height[r] >= maxR) maxR = height[r];
      else water += maxR - height[r];
      r--;
    }
  }
  return water;
}`,
    starterCode: JSON.stringify({
      typescript: `function trap(height: number[]): number {\n  // Write your code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[0,1,0,2,1,0,1,3,2,1,2,1]', expected: '6' },
      { input: '[4,2,0,3,2,5]', expected: '9' }
    ]),
    similarProblems: JSON.stringify(['Container With Most Water', 'Product of Array Except Self'])
  },

  // --- STRINGS ---
  {
    title: 'Valid Palindrome',
    difficulty: 'Easy',
    topic: 'Strings',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/valid-palindrome/',
    description: 'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.\n\nGiven a string s, return true if it is a palindrome, or false otherwise.',
    hints: JSON.stringify([
      'Filter out non-alphanumeric characters and lowercase the string.',
      'Use two pointers: left at index 0, right at index n-1.',
      'Compare characters at left and right pointers.',
      'Advance left and decrement right while characters match.',
      'Return false if mismatch occurs.'
    ]),
    approach: 'Two-pointer inward scan filtering non-alphanumeric characters.',
    complexity: 'Time: O(N) | Space: O(1)',
    solution: `function isPalindrome(s: string): boolean {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  let l = 0, r = clean.length - 1;
  while (l < r) {
    if (clean[l] !== clean[r]) return false;
    l++; r--;
  }
  return true;
}`,
    starterCode: JSON.stringify({
      typescript: `function isPalindrome(s: string): boolean {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '"A man, a plan, a canal: Panama"', expected: 'true' },
      { input: '"race a car"', expected: 'false' },
      { input: '" "', expected: 'true' }
    ]),
    similarProblems: JSON.stringify(['Valid Palindrome II', 'Longest Palindromic Substring'])
  },
  {
    title: 'Valid Anagram',
    difficulty: 'Easy',
    topic: 'Strings',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/valid-anagram/',
    description: 'Given two strings s and t, return true if t is an anagram of s, and false otherwise.\n\nAn Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.',
    hints: JSON.stringify([
      'If lengths differ, they cannot be anagrams.',
      'Count character frequencies of s and subtract for t.',
      'Use an integer array of size 26 or a hash map.',
      'If all frequency counts return to 0, they are anagrams.',
      'Time: O(N), Space: O(1) for fixed alphabet.'
    ]),
    approach: 'Character frequency array / hash map.',
    complexity: 'Time: O(N) | Space: O(1)',
    solution: `function isAnagram(s: string, t: string): boolean {
  if (s.length !== t.length) return false;
  const count = new Array(26).fill(0);
  for (let i = 0; i < s.length; i++) {
    count[s.charCodeAt(i) - 97]++;
    count[t.charCodeAt(i) - 97]--;
  }
  return count.every((c) => c === 0);
}`,
    starterCode: JSON.stringify({
      typescript: `function isAnagram(s: string, t: string): boolean {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '"anagram", "nagaram"', expected: 'true' },
      { input: '"rat", "car"', expected: 'false' }
    ]),
    similarProblems: JSON.stringify(['Group Anagrams', 'Find All Anagrams in a String'])
  },
  {
    title: 'Group Anagrams',
    difficulty: 'Medium',
    topic: 'Strings',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/group-anagrams/',
    description: 'Given an array of strings strs, group the anagrams together. You can return the answer in any order.',
    hints: JSON.stringify([
      'Anagrams have the exact same sorted character sequence.',
      'Use sorted string or frequency tuple as a Hash Map key.',
      'Map: sortedKey -> list of original strings.',
      'Iterate through strings, insert into map, return map.values().',
      'Time: O(N * K log K) where K is max string length.'
    ]),
    approach: 'Categorize strings by sorted character key in Hash Map.',
    complexity: 'Time: O(N * K log K) | Space: O(N * K)',
    solution: `function groupAnagrams(strs: string[]): string[][] {
  const map = new Map<string, string[]>();
  for (const str of strs) {
    const key = str.split('').sort().join('');
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(str);
  }
  return Array.from(map.values());
}`,
    starterCode: JSON.stringify({
      typescript: `function groupAnagrams(strs: string[]): string[][] {\n  // Write solution here\n}`
    }),
    testCases: JSON.stringify([
      { input: '["eat","tea","tan","ate","nat","bat"]', expected: '[["eat","tea","ate"],["tan","nat"],["bat"]]' },
      { input: '[""]', expected: '[[""]]' },
      { input: '["a"]', expected: '[["a"]]' }
    ]),
    similarProblems: JSON.stringify(['Valid Anagram'])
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
      'Use a hash map to keep track of the most recent index of each character.',
      'When right encounters a duplicate, jump left to map.get(char) + 1.',
      'Update maxLen = Math.max(maxLen, right - left + 1).',
      'Time: O(N), Space: O(min(N, M)).'
    ]),
    approach: 'Sliding window with character index hash map.',
    complexity: 'Time: O(N) | Space: O(min(N, M))',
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
    starterCode: JSON.stringify({
      typescript: `function lengthOfLongestSubstring(s: string): number {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '"abcabcbb"', expected: '3' },
      { input: '"bbbbb"', expected: '1' },
      { input: '"pwwkew"', expected: '3' }
    ]),
    similarProblems: JSON.stringify(['Minimum Window Substring', 'Longest Repeating Character Replacement'])
  },
  {
    title: 'Minimum Window Substring',
    difficulty: 'Hard',
    topic: 'Strings',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/minimum-window-substring/',
    description: 'Given two strings s and t of lengths m and n respectively, return the minimum window substring of s such that every character in t (including duplicates) is included in the window. If there is no such substring, return the empty string "".',
    hints: JSON.stringify([
      'Sliding window with target character frequency map.',
      'Maintain count of matched characters needed.',
      'Expand right pointer until all characters of t are satisfied.',
      'Contract left pointer while maintaining valid window to find minimal length.',
      'Time: O(M + N), Space: O(M + N).'
    ]),
    approach: 'Two-pointer sliding window with match count accumulator.',
    complexity: 'Time: O(M + N) | Space: O(Total charset size)',
    solution: `function minWindow(s: string, t: string): string {
  if (t.length > s.length) return '';
  const need = new Map<string, number>();
  for (const c of t) need.set(c, (need.get(c) || 0) + 1);
  let missing = t.length, l = 0, start = 0, minLen = Infinity;
  for (let r = 0; r < s.length; r++) {
    if ((need.get(s[r]) || 0) > 0) missing--;
    need.set(s[r], (need.get(s[r]) || 0) - 1);
    while (missing === 0) {
      if (r - l + 1 < minLen) { minLen = r - l + 1; start = l; }
      need.set(s[l], (need.get(s[l]) || 0) + 1);
      if (need.get(s[l])! > 0) missing++;
      l++;
    }
  }
  return minLen === Infinity ? '' : s.slice(start, start + minLen);
}`,
    starterCode: JSON.stringify({
      typescript: `function minWindow(s: string, t: string): string {\n  // Write solution here\n}`
    }),
    testCases: JSON.stringify([
      { input: '"ADOBECODEBANC", "ABC"', expected: '"BANC"' },
      { input: '"a", "a"', expected: '"a"' },
      { input: '"a", "aa"', expected: '""' }
    ]),
    similarProblems: JSON.stringify(['Substring with Concatenation of All Words', 'Longest Substring with At Most Two Distinct Characters'])
  },

  // --- LINKED LISTS ---
  {
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    topic: 'Linked Lists',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/reverse-linked-list/',
    description: 'Given the head of a singly linked list, reverse the list, and return the reversed list.',
    hints: JSON.stringify([
      'Maintain three pointers: prev (null), curr (head), and nextTemp.',
      'Store curr.next into nextTemp before rewiring.',
      'Set curr.next = prev to reverse the pointer.',
      'Advance prev = curr, curr = nextTemp.',
      'Return prev when curr becomes null.'
    ]),
    approach: 'Three-pointer iterative link reversal.',
    complexity: 'Time: O(N) | Space: O(1)',
    solution: `function reverseList(head: any): any {
  let prev = null, curr = head;
  while (curr) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}`,
    starterCode: JSON.stringify({
      typescript: `function reverseList(head: ListNode | null): ListNode | null {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[1,2,3,4,5]', expected: '[5,4,3,2,1]' },
      { input: '[1,2]', expected: '[2,1]' },
      { input: '[]', expected: '[]' }
    ]),
    similarProblems: JSON.stringify(['Reverse Linked List II', 'Palindrome Linked List'])
  },
  {
    title: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    topic: 'Linked Lists',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/merge-two-sorted-lists/',
    description: 'You are given the heads of two sorted linked lists list1 and list2. Merge the two lists into one sorted list. The list should be made by splicing together the nodes of the first two lists. Return the head of the merged linked list.',
    hints: JSON.stringify([
      'Use a dummy head node to simplify edge cases.',
      'Compare list1.val and list2.val.',
      'Attach smaller node to current pointer and advance that list pointer.',
      'Attach remaining non-null list after loop terminates.',
      'Return dummy.next.'
    ]),
    approach: 'Dummy head iterative node splicing.',
    complexity: 'Time: O(N + M) | Space: O(1)',
    solution: `function mergeTwoLists(l1: any, l2: any): any {
  const dummy = { val: 0, next: null };
  let cur = dummy;
  while (l1 && l2) {
    if (l1.val <= l2.val) { cur.next = l1; l1 = l1.next; }
    else { cur.next = l2; l2 = l2.next; }
    cur = cur.next;
  }
  cur.next = l1 || l2;
  return dummy.next;
}`,
    starterCode: JSON.stringify({
      typescript: `function mergeTwoLists(list1: ListNode | null, list2: ListNode | null): ListNode | null {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[1,2,4], [1,3,4]', expected: '[1,1,2,3,4,4]' },
      { input: '[], []', expected: '[]' },
      { input: '[], [0]', expected: '[0]' }
    ]),
    similarProblems: JSON.stringify(['Merge k Sorted Lists', 'Sort List'])
  },
  {
    title: 'Linked List Cycle',
    difficulty: 'Easy',
    topic: 'Linked Lists',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/linked-list-cycle/',
    description: 'Given head, the head of a linked list, determine if the linked list has a cycle in it. Return true if there is a cycle in the linked list. Otherwise, return false.',
    hints: JSON.stringify([
      'Floyd\'s Tortoise and Hare algorithm.',
      'Slow pointer moves 1 step, fast pointer moves 2 steps.',
      'If fast reaches null, there is no cycle.',
      'If slow and fast meet, a cycle is confirmed.',
      'Time: O(N), Space: O(1).'
    ]),
    approach: 'Floyd\'s cycle-finding fast and slow pointer algorithm.',
    complexity: 'Time: O(N) | Space: O(1)',
    solution: `function hasCycle(head: any): boolean {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`,
    starterCode: JSON.stringify({
      typescript: `function hasCycle(head: ListNode | null): boolean {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[3,2,0,-4], pos = 1', expected: 'true' },
      { input: '[1,2], pos = 0', expected: 'true' },
      { input: '[1], pos = -1', expected: 'false' }
    ]),
    similarProblems: JSON.stringify(['Linked List Cycle II', 'Find the Duplicate Number'])
  },
  {
    title: 'LRU Cache',
    difficulty: 'Medium',
    topic: 'Linked Lists',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/lru-cache/',
    description: 'Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.\n\nImplement the LRUCache class with get(key) and put(key, value) in O(1) average time complexity.',
    hints: JSON.stringify([
      'To achieve O(1) get and put, combine a Hash Map with a Doubly Linked List.',
      'Hash Map stores key -> Doubly Linked List Node.',
      'Doubly Linked List maintains access order: Most Recently Used at head, Least Recently Used at tail.',
      'On get/put: move accessed node to head.',
      'On capacity overflow: remove node from tail and delete from map.'
    ]),
    approach: 'Hash Map + Doubly Linked List with dummy head and tail sentinel nodes.',
    complexity: 'Time: O(1) get & put | Space: O(Capacity)',
    solution: `class LRUCache {
  private cap: number;
  private map = new Map<number, number>();
  constructor(capacity: number) { this.cap = capacity; }
  get(key: number): number {
    if (!this.map.has(key)) return -1;
    const val = this.map.get(key)!;
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }
  put(key: number, value: number): void {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.cap) {
      const oldestKey = this.map.keys().next().value;
      this.map.delete(oldestKey);
    }
    this.map.set(key, value);
  }
}`,
    starterCode: JSON.stringify({
      typescript: `class LRUCache {\n  constructor(capacity: number) {}\n  get(key: number): number { return -1; }\n  put(key: number, value: number): void {}\n}`
    }),
    testCases: JSON.stringify([
      { input: '["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"]', expected: '[null,null,null,1,null,-1,null,-1,3,4]' }
    ]),
    similarProblems: JSON.stringify(['LFU Cache', 'Design In-Memory File System'])
  },

  // --- STACKS & QUEUES ---
  {
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    topic: 'Stacks',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/valid-parentheses/',
    description: 'Given a string s containing just the characters "(", ")", "{", "}", "[" and "]", determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.',
    hints: JSON.stringify([
      'LIFO structure needed: Last opened bracket must be first closed.',
      'Use a Stack to push opening brackets.',
      'When encountering a closing bracket, pop from stack and check if it matches.',
      'If stack is empty or popped bracket does not match, return false.',
      'Return stack.length === 0 at end.'
    ]),
    approach: 'Stack-based bracket matching with hash table lookup.',
    complexity: 'Time: O(N) | Space: O(N)',
    solution: `function isValid(s: string): boolean {
  const stack: string[] = [];
  const map: Record<string, string> = { ')': '(', '}': '{', ']': '[' };
  for (const c of s) {
    if (map[c]) {
      if (stack.pop() !== map[c]) return false;
    } else stack.push(c);
  }
  return stack.length === 0;
}`,
    starterCode: JSON.stringify({
      typescript: `function isValid(s: string): boolean {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '"()"', expected: 'true' },
      { input: '"()[]{}"', expected: 'true' },
      { input: '"(]"', expected: 'false' }
    ]),
    similarProblems: JSON.stringify(['Generate Parentheses', 'Longest Valid Parentheses'])
  },
  {
    title: 'Daily Temperatures',
    difficulty: 'Medium',
    topic: 'Stacks',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/daily-temperatures/',
    description: 'Given an array of integers temperatures represents the daily temperatures, return an array answer such that answer[i] is the number of days you have to wait after the ith day to get a warmer temperature. If there is no future day for which this is possible, keep answer[i] == 0 instead.',
    hints: JSON.stringify([
      'Next Greater Element problem: Monotonic Decreasing Stack.',
      'Stack stores indices of temperatures.',
      'When current temperature > temperature at top of stack, pop index and record days = i - poppedIndex.',
      'Push current index i onto stack.',
      'Single pass O(N) time and O(N) space.'
    ]),
    approach: 'Monotonic decreasing stack storing indices.',
    complexity: 'Time: O(N) | Space: O(N)',
    solution: `function dailyTemperatures(temps: number[]): number[] {
  const res = new Array(temps.length).fill(0);
  const stack: number[] = [];
  for (let i = 0; i < temps.length; i++) {
    while (stack.length > 0 && temps[i] > temps[stack[stack.length - 1]]) {
      const prev = stack.pop()!;
      res[prev] = i - prev;
    }
    stack.push(i);
  }
  return res;
}`,
    starterCode: JSON.stringify({
      typescript: `function dailyTemperatures(temperatures: number[]): number[] {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[73,74,75,71,69,72,76,73]', expected: '[1,1,4,2,1,1,0,0]' },
      { input: '[30,40,50,60]', expected: '[1,1,1,0]' },
      { input: '[30,60,90]', expected: '[1,1,0]' }
    ]),
    similarProblems: JSON.stringify(['Next Greater Element I', 'Online Stock Span'])
  },

  // --- BINARY SEARCH ---
  {
    title: 'Binary Search',
    difficulty: 'Easy',
    topic: 'Binary Search',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/binary-search/',
    description: 'Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums. If target exists, then return its index. Otherwise, return -1.\n\nYou must write an algorithm with O(log n) runtime complexity.',
    hints: JSON.stringify([
      'Maintain left = 0, right = nums.length - 1.',
      'Compute mid = Math.floor((left + right) / 2).',
      'If nums[mid] === target, return mid.',
      'If target > nums[mid], search right half: left = mid + 1.',
      'Else search left half: right = mid - 1.'
    ]),
    approach: 'Standard iterative binary search divide and conquer.',
    complexity: 'Time: O(log N) | Space: O(1)',
    solution: `function search(nums: number[], target: number): number {
  let l = 0, r = nums.length - 1;
  while (l <= r) {
    const m = Math.floor((l + r) / 2);
    if (nums[m] === target) return m;
    if (nums[m] < target) l = m + 1;
    else r = m - 1;
  }
  return -1;
}`,
    starterCode: JSON.stringify({
      typescript: `function search(nums: number[], target: number): number {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[-1,0,3,5,9,12], 9', expected: '4' },
      { input: '[-1,0,3,5,9,12], 2', expected: '-1' }
    ]),
    similarProblems: JSON.stringify(['Search in Rotated Sorted Array', 'First Bad Version'])
  },
  {
    title: 'Search in Rotated Sorted Array',
    difficulty: 'Medium',
    topic: 'Binary Search',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
    description: 'Given the array nums after the possible rotation and an integer target, return the index of target if it is in nums, or -1 if it is not in nums. You must write an algorithm with O(log n) runtime complexity.',
    hints: JSON.stringify([
      'Even after rotation, at least one half of the array [left..mid] or [mid..right] is strictly sorted.',
      'Check if left half is sorted (nums[l] <= nums[m]).',
      'If left is sorted, verify if target is within [nums[l]..nums[m]]. If yes, search left; else search right.',
      'If right half is sorted, do the symmetric check.',
      'O(log N) time.'
    ]),
    approach: 'Modified binary search checking sorted partitions.',
    complexity: 'Time: O(log N) | Space: O(1)',
    solution: `function search(nums: number[], target: number): number {
  let l = 0, r = nums.length - 1;
  while (l <= r) {
    const m = Math.floor((l + r) / 2);
    if (nums[m] === target) return m;
    if (nums[l] <= nums[m]) {
      if (target >= nums[l] && target < nums[m]) r = m - 1;
      else l = m + 1;
    } else {
      if (target > nums[m] && target <= nums[r]) l = m + 1;
      else r = m - 1;
    }
  }
  return -1;
}`,
    starterCode: JSON.stringify({
      typescript: `function search(nums: number[], target: number): number {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[4,5,6,7,0,1,2], 0', expected: '4' },
      { input: '[4,5,6,7,0,1,2], 3', expected: '-1' },
      { input: '[1], 0', expected: '-1' }
    ]),
    similarProblems: JSON.stringify(['Find Minimum in Rotated Sorted Array'])
  },

  // --- TREES & BST ---
  {
    title: 'Invert Binary Tree',
    difficulty: 'Easy',
    topic: 'Trees',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/invert-binary-tree/',
    description: 'Given the root of a binary tree, invert the tree, and return its root.',
    hints: JSON.stringify([
      'To invert a tree, swap its left and right children recursively.',
      'Base case: if root is null, return null.',
      'Recursively invert root.left and root.right.',
      'Swap [root.left, root.right] = [invertedRight, invertedLeft].',
      'Time: O(N), Space: O(H).'
    ]),
    approach: 'Recursive DFS post-order child swap.',
    complexity: 'Time: O(N) | Space: O(H)',
    solution: `function invertTree(root: any): any {
  if (!root) return null;
  const left = invertTree(root.left);
  const right = invertTree(root.right);
  root.left = right;
  root.right = left;
  return root;
}`,
    starterCode: JSON.stringify({
      typescript: `function invertTree(root: TreeNode | null): TreeNode | null {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[4,2,7,1,3,6,9]', expected: '[4,7,2,9,6,3,1]' },
      { input: '[2,1,3]', expected: '[2,3,1]' },
      { input: '[]', expected: '[]' }
    ]),
    similarProblems: JSON.stringify(['Maximum Depth of Binary Tree', 'Symmetric Tree'])
  },
  {
    title: 'Maximum Depth of Binary Tree',
    difficulty: 'Easy',
    topic: 'Trees',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
    description: 'Given the root of a binary tree, return its maximum depth. A binary tree\'s maximum depth is the number of nodes along the longest path from the root node down to the farthest leaf node.',
    hints: JSON.stringify([
      'Base case: if root === null, depth is 0.',
      'Recursive relation: depth = 1 + Math.max(depth(root.left), depth(root.right)).',
      'Can also be solved with level-order BFS traversal counting levels.',
      'Time: O(N), Space: O(H).'
    ]),
    approach: 'Recursive DFS depth-first post-order traversal.',
    complexity: 'Time: O(N) | Space: O(H)',
    solution: `function maxDepth(root: any): number {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`,
    starterCode: JSON.stringify({
      typescript: `function maxDepth(root: TreeNode | null): number {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[3,9,20,null,null,15,7]', expected: '3' },
      { input: '[1,null,2]', expected: '2' }
    ]),
    similarProblems: JSON.stringify(['Minimum Depth of Binary Tree', 'Balanced Binary Tree'])
  },
  {
    title: 'Lowest Common Ancestor of a Binary Tree',
    difficulty: 'Medium',
    topic: 'Trees',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/',
    description: 'Given a binary tree, find the lowest common ancestor (LCA) of two given nodes, p and q.',
    hints: JSON.stringify([
      'If root is null or equals p or q, root is a candidate ancestor.',
      'Recurse on left and right subtrees.',
      'If both left and right return non-null, root is the LCA split point.',
      'If only one returns non-null, propagate that non-null node upward.',
      'Time: O(N), Space: O(H).'
    ]),
    approach: 'Recursive post-order DFS propagation.',
    complexity: 'Time: O(N) | Space: O(H)',
    solution: `function lowestCommonAncestor(root: any, p: any, q: any): any {
  if (!root || root === p || root === q) return root;
  const l = lowestCommonAncestor(root.left, p, q);
  const r = lowestCommonAncestor(root.right, p, q);
  if (l && r) return root;
  return l || r;
}`,
    starterCode: JSON.stringify({
      typescript: `function lowestCommonAncestor(root: TreeNode | null, p: TreeNode | null, q: TreeNode | null): TreeNode | null {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 1', expected: '3' },
      { input: '[3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 4', expected: '5' }
    ]),
    similarProblems: JSON.stringify(['Lowest Common Ancestor of BST'])
  },
  {
    title: 'Validate Binary Search Tree',
    difficulty: 'Medium',
    topic: 'BST',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/validate-binary-search-tree/',
    description: 'Given the root of a binary tree, determine if it is a valid binary search tree (BST).',
    hints: JSON.stringify([
      'All nodes in left subtree must be strictly less than root.val.',
      'All nodes in right subtree must be strictly greater than root.val.',
      'Pass valid (min, max) range recursively during DFS traversal.',
      'Left child bounds: (min, root.val). Right child bounds: (root.val, max).',
      'Time: O(N), Space: O(H).'
    ]),
    approach: 'Recursive DFS with valid min/max interval boundary constraints.',
    complexity: 'Time: O(N) | Space: O(H)',
    solution: `function isValidBST(root: any, min = -Infinity, max = Infinity): boolean {
  if (!root) return true;
  if (root.val <= min || root.val >= max) return false;
  return isValidBST(root.left, min, root.val) && isValidBST(root.right, root.val, max);
}`,
    starterCode: JSON.stringify({
      typescript: `function isValidBST(root: TreeNode | null): boolean {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[2,1,3]', expected: 'true' },
      { input: '[5,1,4,null,null,3,6]', expected: 'false' }
    ]),
    similarProblems: JSON.stringify(['Binary Search Tree Iterator', 'Kth Smallest Element in a BST'])
  },

  // --- DYNAMIC PROGRAMMING ---
  {
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    topic: 'Dynamic Programming',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/climbing-stairs/',
    description: 'You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?',
    hints: JSON.stringify([
      'To reach step i, you can arrive from step i-1 (1 step) or step i-2 (2 steps).',
      'dp[i] = dp[i-1] + dp[i-2].',
      'This follows the Fibonacci sequence: 1, 2, 3, 5, 8...',
      'Maintain two variables for constant O(1) space.',
      'Time: O(N), Space: O(1).'
    ]),
    approach: 'Bottom-up Fibonacci recurrence with two variables.',
    complexity: 'Time: O(N) | Space: O(1)',
    solution: `function climbStairs(n: number): number {
  if (n <= 2) return n;
  let p1 = 1, p2 = 2;
  for (let i = 3; i <= n; i++) {
    const cur = p1 + p2;
    p1 = p2;
    p2 = cur;
  }
  return p2;
}`,
    starterCode: JSON.stringify({
      typescript: `function climbStairs(n: number): number {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '2', expected: '2' },
      { input: '3', expected: '3' },
      { input: '5', expected: '8' }
    ]),
    similarProblems: JSON.stringify(['Min Cost Climbing Stairs', 'House Robber'])
  },
  {
    title: 'Coin Change',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/coin-change/',
    description: 'You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money. Return the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return -1.',
    hints: JSON.stringify([
      'Define dp[i] as the minimum coins needed for amount i.',
      'Initialize dp array of size (amount + 1) with Infinity, dp[0] = 0.',
      'For each amount from 1 to amount, iterate through all coins.',
      'If coin <= amount: dp[i] = Math.min(dp[i], dp[i - coin] + 1).',
      'Return dp[amount] === Infinity ? -1 : dp[amount].'
    ]),
    approach: 'Bottom-up 1D unbounded knapsack DP.',
    complexity: 'Time: O(amount * len(coins)) | Space: O(amount)',
    solution: `function coinChange(coins: number[], amount: number): number {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let i = 1; i <= amount; i++) {
    for (const c of coins) {
      if (i >= c) dp[i] = Math.min(dp[i], dp[i - c] + 1);
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    starterCode: JSON.stringify({
      typescript: `function coinChange(coins: number[], amount: number): number {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[1,2,5], 11', expected: '3' },
      { input: '[2], 3', expected: '-1' },
      { input: '[1], 0', expected: '0' }
    ]),
    similarProblems: JSON.stringify(['Coin Change II', 'Combination Sum IV'])
  },
  {
    title: 'House Robber',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/house-robber/',
    description: 'You are a professional robber planning to rob houses along a street. Each house has a certain amount of money stashed, the only constraint stopping you from robbing each of them is that adjacent houses have security systems connected and it will automatically contact the police if two adjacent houses were broken into on the same night.\n\nGiven an integer array nums representing the amount of money of each house, return the maximum amount of money you can rob tonight without alerting the police.',
    hints: JSON.stringify([
      'At house i: either rob house i (nums[i] + maxAt(i-2)) or skip house i (maxAt(i-1)).',
      'Recurrence: rob[i] = Math.max(rob[i-1], nums[i] + rob[i-2]).',
      'Track rob1 and rob2 for constant O(1) extra space.',
      'Time: O(N), Space: O(1).'
    ]),
    approach: 'Linear DP with two previous maximum variables.',
    complexity: 'Time: O(N) | Space: O(1)',
    solution: `function rob(nums: number[]): number {
  let rob1 = 0, rob2 = 0;
  for (const n of nums) {
    const temp = Math.max(n + rob1, rob2);
    rob1 = rob2;
    rob2 = temp;
  }
  return rob2;
}`,
    starterCode: JSON.stringify({
      typescript: `function rob(nums: number[]): number {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[1,2,3,1]', expected: '4' },
      { input: '[2,7,9,3,1]', expected: '12' }
    ]),
    similarProblems: JSON.stringify(['House Robber II', 'House Robber III'])
  },

  // --- GRAPHS ---
  {
    title: 'Number of Islands',
    difficulty: 'Medium',
    topic: 'Graphs',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/number-of-islands/',
    description: 'Given an m x n 2D binary grid grid which represents a map of 1s (land) and 0s (water), return the number of islands. An island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically.',
    hints: JSON.stringify([
      'Treat grid as unweighted graph where adjacent "1"s share edges.',
      'Iterate through every cell (r, c).',
      'When encountering an unvisited "1", increment island count and trigger DFS/BFS.',
      'Mark visited cells as "0" to sink the island.',
      'Time: O(M * N), Space: O(M * N).'
    ]),
    approach: 'Connected components grid flood fill DFS.',
    complexity: 'Time: O(M * N) | Space: O(M * N)',
    solution: `function numIslands(grid: string[][]): number {
  if (!grid.length) return 0;
  let count = 0;
  const rows = grid.length, cols = grid[0].length;
  function dfs(r: number, c: number) {
    if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] === '0') return;
    grid[r][c] = '0';
    dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '1') { count++; dfs(r, c); }
    }
  }
  return count;
}`,
    starterCode: JSON.stringify({
      typescript: `function numIslands(grid: string[][]): number {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', expected: '1' },
      { input: '[["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]', expected: '3' }
    ]),
    similarProblems: JSON.stringify(['Max Area of Island', 'Surrounded Regions', 'Rotting Oranges'])
  },
  {
    title: 'Course Schedule',
    difficulty: 'Medium',
    topic: 'Graphs',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/course-schedule/',
    description: 'There are a total of numCourses courses you have to take, labeled from 0 to numCourses - 1. You are given an array prerequisites where prerequisites[i] = [a_i, b_i] indicates that you must take course b_i first if you want to take course a_i.\n\nReturn true if you can finish all courses. Otherwise, return false.',
    hints: JSON.stringify([
      'Directed Cycle Detection / Topological Sort (Kahn\'s Algorithm).',
      'Build adjacency list and in-degree array for each course.',
      'Initialize queue with all courses having 0 in-degree.',
      'Process queue: decrement in-degrees of neighbors. If in-degree reaches 0, push to queue.',
      'If total processed courses === numCourses, no cycle exists.'
    ]),
    approach: 'Kahn\'s Algorithm for Topological Sort using In-Degrees and Queue.',
    complexity: 'Time: O(V + E) | Space: O(V + E)',
    solution: `function canFinish(numCourses: number, prerequisites: number[][]): boolean {
  const inDegree = new Array(numCourses).fill(0);
  const adj = Array.from({ length: numCourses }, () => [] as number[]);
  for (const [course, pre] of prerequisites) {
    adj[pre].push(course);
    inDegree[course]++;
  }
  const q: number[] = [];
  for (let i = 0; i < numCourses; i++) if (inDegree[i] === 0) q.push(i);
  let count = 0;
  while (q.length) {
    const node = q.shift()!;
    count++;
    for (const next of adj[node]) {
      inDegree[next]--;
      if (inDegree[next] === 0) q.push(next);
    }
  }
  return count === numCourses;
}`,
    starterCode: JSON.stringify({
      typescript: `function canFinish(numCourses: number, prerequisites: number[][]): boolean {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '2, [[1,0]]', expected: 'true' },
      { input: '2, [[1,0],[0,1]]', expected: 'false' }
    ]),
    similarProblems: JSON.stringify(['Course Schedule II', 'Alien Dictionary'])
  },

  // --- BIT MANIPULATION ---
  {
    title: 'Single Number',
    difficulty: 'Easy',
    topic: 'Bit Manipulation',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/single-number/',
    description: 'Given a non-empty array of integers nums, every element appears twice except for one. Find that single one.\n\nYou must implement a solution with a linear runtime complexity and use only constant extra space.',
    hints: JSON.stringify([
      'XOR properties: x ^ x = 0 and x ^ 0 = x.',
      'XOR is commutative and associative.',
      'XORing all elements together cancels out duplicate pairs.',
      'The final accumulator value is the single unique number.',
      'Time: O(N), Space: O(1).'
    ]),
    approach: 'Bitwise XOR reduction across all elements.',
    complexity: 'Time: O(N) | Space: O(1)',
    solution: `function singleNumber(nums: number[]): number {
  return nums.reduce((acc, n) => acc ^ n, 0);
}`,
    starterCode: JSON.stringify({
      typescript: `function singleNumber(nums: number[]): number {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '[2,2,1]', expected: '1' },
      { input: '[4,1,2,1,2]', expected: '4' },
      { input: '[1]', expected: '1' }
    ]),
    similarProblems: JSON.stringify(['Single Number II', 'Counting Bits'])
  },
  {
    title: 'Counting Bits',
    difficulty: 'Easy',
    topic: 'Bit Manipulation',
    platform: 'LeetCode',
    url: 'https://leetcode.com/problems/counting-bits/',
    description: 'Given an integer n, return an array ans of length n + 1 such that for each i (0 <= i <= n), ans[i] is the number of 1s in the binary representation of i.',
    hints: JSON.stringify([
      'Notice the relation between x and x >> 1 (x / 2).',
      'ans[i] = ans[i >> 1] + (i & 1).',
      'Single loop from 1 to n computing ans[i] in O(1) each.',
      'Time: O(N), Space: O(1) auxiliary.'
    ]),
    approach: 'DP with bit shift recurrence ans[i] = ans[i >> 1] + (i & 1).',
    complexity: 'Time: O(N) | Space: O(1)',
    solution: `function countBits(n: number): number[] {
  const ans = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) ans[i] = ans[i >> 1] + (i & 1);
  return ans;
}`,
    starterCode: JSON.stringify({
      typescript: `function countBits(n: number): number[] {\n  // Write code here\n}`
    }),
    testCases: JSON.stringify([
      { input: '2', expected: '[0,1,1]' },
      { input: '5', expected: '[0,1,1,2,1,2]' }
    ]),
    similarProblems: JSON.stringify(['Number of 1 Bits', 'Reverse Bits'])
  }
];

async function seed() {
  console.log('Seeding expanded DSA questions into PrepAI database via raw SQL...');
  let count = 0;
  for (const prob of expandedProblems) {
    const problemId = `dsa-${prob.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    
    // Check if exists
    const existing = await prisma.$queryRawUnsafe(
      `SELECT id FROM "DSAProblem" WHERE id = ? OR title = ?`,
      problemId,
      prob.title
    );

    if (Array.isArray(existing) && existing.length > 0) {
      await prisma.$executeRawUnsafe(
        `UPDATE "DSAProblem" SET difficulty = ?, topic = ?, description = ?, hints = ?, approach = ?, complexity = ?, solution = ?, similarProblems = ? WHERE id = ?`,
        prob.difficulty,
        prob.topic,
        prob.description,
        prob.hints,
        prob.approach || '',
        prob.complexity || '',
        prob.solution || '',
        prob.similarProblems || '[]',
        existing[0].id
      );
    } else {
      await prisma.$executeRawUnsafe(
        `INSERT INTO "DSAProblem" (id, title, difficulty, topic, platform, url, description, hints, approach, complexity, solution, similarProblems, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
        problemId,
        prob.title,
        prob.difficulty,
        prob.topic,
        prob.platform || 'LeetCode',
        prob.url || '',
        prob.description,
        prob.hints,
        prob.approach || '',
        prob.complexity || '',
        prob.solution || '',
        prob.similarProblems || '[]'
      );
    }
    count++;
  }
  console.log(`Successfully seeded/updated ${count} curated DSA problems into database!`);
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
