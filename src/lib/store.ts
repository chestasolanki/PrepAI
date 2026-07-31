/**
 * Lightweight localStorage-based store for PrepAI.
 * Tracks: question completion, mock interview scores, custom companies.
 */

export interface Question {
  id: string;
  title: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  company: string;
  link: string; // LeetCode / GFG URL
  platform: 'LeetCode' | 'GFG' | 'HackerRank' | 'Other';
  frequency?: number; // 1-5 stars
}

export interface Company {
  id: string;
  name: string;
  logo?: string;
  color: string;
  roles: string[];
  isCustom?: boolean;
}

export interface MockInterviewResult {
  id: string;
  date: string;
  company: string;
  topic: string;
  difficulty: string;
  score: number;
  totalQuestions: number;
}

// ─── Default Companies ─────────────────────────────────────────────────────────

export const DEFAULT_COMPANIES: Company[] = [
  { id: 'google', name: 'Google', color: '#4285F4', roles: ['SWE', 'SDE-1', 'ML Engineer'] },
  { id: 'amazon', name: 'Amazon', color: '#FF9900', roles: ['SDE-1', 'SDE-2', 'Data Engineer'] },
  { id: 'microsoft', name: 'Microsoft', color: '#00A4EF', roles: ['SWE', 'SDE-1', 'PM'] },
  { id: 'meta', name: 'Meta', color: '#0866FF', roles: ['SWE', 'SDE-1', 'Data Scientist'] },
  { id: 'adobe', name: 'Adobe', color: '#FF0000', roles: ['SWE', 'SDE-1'] },
  { id: 'flipkart', name: 'Flipkart', color: '#F7C600', roles: ['SDE-1', 'SDE-2'] },
  { id: 'infosys', name: 'Infosys', color: '#007CC3', roles: ['Systems Engineer', 'DSE'] },
  { id: 'tcs', name: 'TCS', color: '#0033A0', roles: ['Ninja', 'Digital', 'Prime'] },
];

// ─── Default Questions ─────────────────────────────────────────────────────────

export const DEFAULT_QUESTIONS: Question[] = [
  // ── Google (20 questions) ──────────────────────────────────────────────────
  { id: 'g1',  title: 'Two Sum', topic: 'Arrays', difficulty: 'Easy', company: 'google', link: 'https://leetcode.com/problems/two-sum/', platform: 'LeetCode', frequency: 5 },
  { id: 'g2',  title: 'Longest Substring Without Repeating Characters', topic: 'Sliding Window', difficulty: 'Medium', company: 'google', link: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', platform: 'LeetCode', frequency: 5 },
  { id: 'g3',  title: 'Median of Two Sorted Arrays', topic: 'Binary Search', difficulty: 'Hard', company: 'google', link: 'https://leetcode.com/problems/median-of-two-sorted-arrays/', platform: 'LeetCode', frequency: 4 },
  { id: 'g4',  title: 'Word Ladder', topic: 'BFS/Graph', difficulty: 'Hard', company: 'google', link: 'https://leetcode.com/problems/word-ladder/', platform: 'LeetCode', frequency: 4 },
  { id: 'g5',  title: 'LRU Cache', topic: 'Design', difficulty: 'Medium', company: 'google', link: 'https://leetcode.com/problems/lru-cache/', platform: 'LeetCode', frequency: 5 },
  { id: 'g6',  title: 'Number of Islands', topic: 'DFS/BFS', difficulty: 'Medium', company: 'google', link: 'https://leetcode.com/problems/number-of-islands/', platform: 'LeetCode', frequency: 4 },
  { id: 'g7',  title: 'Trapping Rain Water', topic: 'Arrays', difficulty: 'Hard', company: 'google', link: 'https://leetcode.com/problems/trapping-rain-water/', platform: 'LeetCode', frequency: 4 },
  { id: 'g8',  title: 'Serialize and Deserialize Binary Tree', topic: 'Trees', difficulty: 'Hard', company: 'google', link: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/', platform: 'LeetCode', frequency: 3 },
  { id: 'g9',  title: 'Course Schedule', topic: 'Graphs', difficulty: 'Medium', company: 'google', link: 'https://leetcode.com/problems/course-schedule/', platform: 'LeetCode', frequency: 4 },
  { id: 'g10', title: 'Merge K Sorted Lists', topic: 'Heap', difficulty: 'Hard', company: 'google', link: 'https://leetcode.com/problems/merge-k-sorted-lists/', platform: 'LeetCode', frequency: 4 },
  { id: 'g11', title: 'Jump Game II', topic: 'Greedy', difficulty: 'Medium', company: 'google', link: 'https://leetcode.com/problems/jump-game-ii/', platform: 'LeetCode', frequency: 4 },
  { id: 'g12', title: 'Alien Dictionary', topic: 'Graphs', difficulty: 'Hard', company: 'google', link: 'https://leetcode.com/problems/alien-dictionary/', platform: 'LeetCode', frequency: 4 },
  { id: 'g13', title: 'Strobogrammatic Number II', topic: 'Recursion', difficulty: 'Medium', company: 'google', link: 'https://leetcode.com/problems/strobogrammatic-number-ii/', platform: 'LeetCode', frequency: 3 },
  { id: 'g14', title: 'Next Permutation', topic: 'Arrays', difficulty: 'Medium', company: 'google', link: 'https://leetcode.com/problems/next-permutation/', platform: 'LeetCode', frequency: 4 },
  { id: 'g15', title: 'Longest Increasing Subsequence', topic: 'Dynamic Programming', difficulty: 'Medium', company: 'google', link: 'https://leetcode.com/problems/longest-increasing-subsequence/', platform: 'LeetCode', frequency: 4 },
  { id: 'g16', title: 'Find All Anagrams in a String', topic: 'Sliding Window', difficulty: 'Medium', company: 'google', link: 'https://leetcode.com/problems/find-all-anagrams-in-a-string/', platform: 'LeetCode', frequency: 4 },
  { id: 'g17', title: 'Minimum Cost to Hire K Workers', topic: 'Heap', difficulty: 'Hard', company: 'google', link: 'https://leetcode.com/problems/minimum-cost-to-hire-k-workers/', platform: 'LeetCode', frequency: 3 },
  { id: 'g18', title: 'Decode String', topic: 'Stack', difficulty: 'Medium', company: 'google', link: 'https://leetcode.com/problems/decode-string/', platform: 'LeetCode', frequency: 4 },
  { id: 'g19', title: 'Unique Paths', topic: 'Dynamic Programming', difficulty: 'Medium', company: 'google', link: 'https://leetcode.com/problems/unique-paths/', platform: 'LeetCode', frequency: 4 },
  { id: 'g20', title: 'Diameter of Binary Tree', topic: 'Trees', difficulty: 'Easy', company: 'google', link: 'https://leetcode.com/problems/diameter-of-binary-tree/', platform: 'LeetCode', frequency: 4 },

  // ── Amazon (20 questions) ──────────────────────────────────────────────────
  { id: 'a1',  title: 'Best Time to Buy and Sell Stock', topic: 'Arrays', difficulty: 'Easy', company: 'amazon', link: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', platform: 'LeetCode', frequency: 5 },
  { id: 'a2',  title: 'Maximum Subarray', topic: 'Dynamic Programming', difficulty: 'Medium', company: 'amazon', link: 'https://leetcode.com/problems/maximum-subarray/', platform: 'LeetCode', frequency: 5 },
  { id: 'a3',  title: 'Reorder Data in Log Files', topic: 'Strings', difficulty: 'Easy', company: 'amazon', link: 'https://leetcode.com/problems/reorder-data-in-log-files/', platform: 'LeetCode', frequency: 5 },
  { id: 'a4',  title: 'Top K Frequent Elements', topic: 'Heap', difficulty: 'Medium', company: 'amazon', link: 'https://leetcode.com/problems/top-k-frequent-elements/', platform: 'LeetCode', frequency: 4 },
  { id: 'a5',  title: 'Rotting Oranges', topic: 'BFS', difficulty: 'Medium', company: 'amazon', link: 'https://leetcode.com/problems/rotting-oranges/', platform: 'LeetCode', frequency: 4 },
  { id: 'a6',  title: 'Minimum Cost to Connect Sticks', topic: 'Heap', difficulty: 'Medium', company: 'amazon', link: 'https://leetcode.com/problems/minimum-cost-to-connect-sticks/', platform: 'LeetCode', frequency: 4 },
  { id: 'a7',  title: 'Critical Connections in a Network', topic: 'Graphs', difficulty: 'Hard', company: 'amazon', link: 'https://leetcode.com/problems/critical-connections-in-a-network/', platform: 'LeetCode', frequency: 3 },
  { id: 'a8',  title: 'Sliding Window Maximum', topic: 'Sliding Window', difficulty: 'Hard', company: 'amazon', link: 'https://leetcode.com/problems/sliding-window-maximum/', platform: 'LeetCode', frequency: 4 },
  { id: 'a9',  title: 'Copy List with Random Pointer', topic: 'Linked List', difficulty: 'Medium', company: 'amazon', link: 'https://leetcode.com/problems/copy-list-with-random-pointer/', platform: 'LeetCode', frequency: 4 },
  { id: 'a10', title: 'K Closest Points to Origin', topic: 'Heap', difficulty: 'Medium', company: 'amazon', link: 'https://leetcode.com/problems/k-closest-points-to-origin/', platform: 'LeetCode', frequency: 5 },
  { id: 'a11', title: 'Two Sum II - Input Array Is Sorted', topic: 'Two Pointers', difficulty: 'Medium', company: 'amazon', link: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/', platform: 'LeetCode', frequency: 4 },
  { id: 'a12', title: 'Number of Visible People in a Queue', topic: 'Stack', difficulty: 'Hard', company: 'amazon', link: 'https://leetcode.com/problems/number-of-visible-people-in-a-queue/', platform: 'LeetCode', frequency: 3 },
  { id: 'a13', title: 'Partition Labels', topic: 'Greedy', difficulty: 'Medium', company: 'amazon', link: 'https://leetcode.com/problems/partition-labels/', platform: 'LeetCode', frequency: 4 },
  { id: 'a14', title: 'Word Break', topic: 'Dynamic Programming', difficulty: 'Medium', company: 'amazon', link: 'https://leetcode.com/problems/word-break/', platform: 'LeetCode', frequency: 4 },
  { id: 'a15', title: 'Longest Palindromic Substring', topic: 'Dynamic Programming', difficulty: 'Medium', company: 'amazon', link: 'https://leetcode.com/problems/longest-palindromic-substring/', platform: 'LeetCode', frequency: 4 },
  { id: 'a16', title: 'Pacific Atlantic Water Flow', topic: 'DFS/BFS', difficulty: 'Medium', company: 'amazon', link: 'https://leetcode.com/problems/pacific-atlantic-water-flow/', platform: 'LeetCode', frequency: 3 },
  { id: 'a17', title: 'Minimum Difficulty of a Job Schedule', topic: 'Dynamic Programming', difficulty: 'Hard', company: 'amazon', link: 'https://leetcode.com/problems/minimum-difficulty-of-a-job-schedule/', platform: 'LeetCode', frequency: 4 },
  { id: 'a18', title: 'Robot Bounded In Circle', topic: 'Math', difficulty: 'Medium', company: 'amazon', link: 'https://leetcode.com/problems/robot-bounded-in-circle/', platform: 'LeetCode', frequency: 3 },
  { id: 'a19', title: 'Merge Sorted Array', topic: 'Arrays', difficulty: 'Easy', company: 'amazon', link: 'https://leetcode.com/problems/merge-sorted-array/', platform: 'LeetCode', frequency: 5 },
  { id: 'a20', title: 'Group Anagrams', topic: 'Strings', difficulty: 'Medium', company: 'amazon', link: 'https://leetcode.com/problems/group-anagrams/', platform: 'LeetCode', frequency: 5 },

  // ── Microsoft (18 questions) ───────────────────────────────────────────────
  { id: 'm1',  title: 'Reverse Linked List', topic: 'Linked List', difficulty: 'Easy', company: 'microsoft', link: 'https://leetcode.com/problems/reverse-linked-list/', platform: 'LeetCode', frequency: 5 },
  { id: 'm2',  title: 'Valid Parentheses', topic: 'Stack', difficulty: 'Easy', company: 'microsoft', link: 'https://leetcode.com/problems/valid-parentheses/', platform: 'LeetCode', frequency: 5 },
  { id: 'm3',  title: 'Binary Tree Level Order Traversal', topic: 'Trees', difficulty: 'Medium', company: 'microsoft', link: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', platform: 'LeetCode', frequency: 4 },
  { id: 'm4',  title: 'Clone Graph', topic: 'Graphs', difficulty: 'Medium', company: 'microsoft', link: 'https://leetcode.com/problems/clone-graph/', platform: 'LeetCode', frequency: 4 },
  { id: 'm5',  title: 'Design HashMap', topic: 'Design', difficulty: 'Easy', company: 'microsoft', link: 'https://leetcode.com/problems/design-hashmap/', platform: 'LeetCode', frequency: 4 },
  { id: 'm6',  title: 'Spiral Matrix', topic: 'Arrays', difficulty: 'Medium', company: 'microsoft', link: 'https://leetcode.com/problems/spiral-matrix/', platform: 'LeetCode', frequency: 4 },
  { id: 'm7',  title: 'Minimum Window Substring', topic: 'Sliding Window', difficulty: 'Hard', company: 'microsoft', link: 'https://leetcode.com/problems/minimum-window-substring/', platform: 'LeetCode', frequency: 3 },
  { id: 'm8',  title: 'Decode Ways', topic: 'Dynamic Programming', difficulty: 'Medium', company: 'microsoft', link: 'https://leetcode.com/problems/decode-ways/', platform: 'LeetCode', frequency: 4 },
  { id: 'm9',  title: 'Linked List Cycle', topic: 'Linked List', difficulty: 'Easy', company: 'microsoft', link: 'https://leetcode.com/problems/linked-list-cycle/', platform: 'LeetCode', frequency: 5 },
  { id: 'm10', title: 'Maximum Depth of Binary Tree', topic: 'Trees', difficulty: 'Easy', company: 'microsoft', link: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/', platform: 'LeetCode', frequency: 5 },
  { id: 'm11', title: 'Permutations', topic: 'Backtracking', difficulty: 'Medium', company: 'microsoft', link: 'https://leetcode.com/problems/permutations/', platform: 'LeetCode', frequency: 4 },
  { id: 'm12', title: 'Subsets', topic: 'Backtracking', difficulty: 'Medium', company: 'microsoft', link: 'https://leetcode.com/problems/subsets/', platform: 'LeetCode', frequency: 4 },
  { id: 'm13', title: 'Validate Binary Search Tree', topic: 'Trees', difficulty: 'Medium', company: 'microsoft', link: 'https://leetcode.com/problems/validate-binary-search-tree/', platform: 'LeetCode', frequency: 4 },
  { id: 'm14', title: 'Flatten Binary Tree to Linked List', topic: 'Trees', difficulty: 'Medium', company: 'microsoft', link: 'https://leetcode.com/problems/flatten-binary-tree-to-linked-list/', platform: 'LeetCode', frequency: 3 },
  { id: 'm15', title: 'Find Median from Data Stream', topic: 'Heap', difficulty: 'Hard', company: 'microsoft', link: 'https://leetcode.com/problems/find-median-from-data-stream/', platform: 'LeetCode', frequency: 4 },
  { id: 'm16', title: 'Intersection of Two Linked Lists', topic: 'Linked List', difficulty: 'Easy', company: 'microsoft', link: 'https://leetcode.com/problems/intersection-of-two-linked-lists/', platform: 'LeetCode', frequency: 4 },
  { id: 'm17', title: 'Palindrome Linked List', topic: 'Linked List', difficulty: 'Easy', company: 'microsoft', link: 'https://leetcode.com/problems/palindrome-linked-list/', platform: 'LeetCode', frequency: 4 },
  { id: 'm18', title: 'Count of Smaller Numbers After Self', topic: 'Binary Search', difficulty: 'Hard', company: 'microsoft', link: 'https://leetcode.com/problems/count-of-smaller-numbers-after-self/', platform: 'LeetCode', frequency: 3 },

  // ── Meta (18 questions) ────────────────────────────────────────────────────
  { id: 'f1',  title: 'Valid Palindrome', topic: 'Strings', difficulty: 'Easy', company: 'meta', link: 'https://leetcode.com/problems/valid-palindrome/', platform: 'LeetCode', frequency: 5 },
  { id: 'f2',  title: 'Merge Intervals', topic: 'Arrays', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/merge-intervals/', platform: 'LeetCode', frequency: 5 },
  { id: 'f3',  title: 'Binary Tree Right Side View', topic: 'Trees', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/binary-tree-right-side-view/', platform: 'LeetCode', frequency: 4 },
  { id: 'f4',  title: 'Subarray Sum Equals K', topic: 'Arrays', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/subarray-sum-equals-k/', platform: 'LeetCode', frequency: 4 },
  { id: 'f5',  title: 'Accounts Merge', topic: 'Union Find', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/accounts-merge/', platform: 'LeetCode', frequency: 4 },
  { id: 'f6',  title: 'Longest Consecutive Sequence', topic: 'Arrays', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/longest-consecutive-sequence/', platform: 'LeetCode', frequency: 4 },
  { id: 'f7',  title: 'Flatten a Multilevel Doubly Linked List', topic: 'Linked List', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/flatten-a-multilevel-doubly-linked-list/', platform: 'LeetCode', frequency: 3 },
  { id: 'f8',  title: 'Add and Search Word', topic: 'Trie', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/', platform: 'LeetCode', frequency: 4 },
  { id: 'f9',  title: 'Minimum Remove to Make Valid Parentheses', topic: 'Stack', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/minimum-remove-to-make-valid-parentheses/', platform: 'LeetCode', frequency: 5 },
  { id: 'f10', title: 'Dot Product of Two Sparse Vectors', topic: 'Arrays', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/dot-product-of-two-sparse-vectors/', platform: 'LeetCode', frequency: 4 },
  { id: 'f11', title: 'Random Pick with Weight', topic: 'Math', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/random-pick-with-weight/', platform: 'LeetCode', frequency: 4 },
  { id: 'f12', title: 'Kth Smallest Element in a BST', topic: 'Trees', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/', platform: 'LeetCode', frequency: 4 },
  { id: 'f13', title: 'Expression Add Operators', topic: 'Backtracking', difficulty: 'Hard', company: 'meta', link: 'https://leetcode.com/problems/expression-add-operators/', platform: 'LeetCode', frequency: 3 },
  { id: 'f14', title: 'Nested List Weight Sum', topic: 'DFS/BFS', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/nested-list-weight-sum/', platform: 'LeetCode', frequency: 4 },
  { id: 'f15', title: 'Continuous Subarray Sum', topic: 'Arrays', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/continuous-subarray-sum/', platform: 'LeetCode', frequency: 4 },
  { id: 'f16', title: 'Shortest Path in Binary Matrix', topic: 'BFS', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/shortest-path-in-binary-matrix/', platform: 'LeetCode', frequency: 3 },
  { id: 'f17', title: 'Find Peak Element', topic: 'Binary Search', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/find-peak-element/', platform: 'LeetCode', frequency: 4 },
  { id: 'f18', title: 'Pow(x, n)', topic: 'Math', difficulty: 'Medium', company: 'meta', link: 'https://leetcode.com/problems/powx-n/', platform: 'LeetCode', frequency: 4 },

  // ── Adobe (15 questions) ───────────────────────────────────────────────────
  { id: 'ad1',  title: 'Largest Rectangle in Histogram', topic: 'Stack', difficulty: 'Hard', company: 'adobe', link: 'https://leetcode.com/problems/largest-rectangle-in-histogram/', platform: 'LeetCode', frequency: 4 },
  { id: 'ad2',  title: 'Implement Trie', topic: 'Trie', difficulty: 'Medium', company: 'adobe', link: 'https://leetcode.com/problems/implement-trie-prefix-tree/', platform: 'LeetCode', frequency: 4 },
  { id: 'ad3',  title: 'Kth Largest Element in an Array', topic: 'Heap', difficulty: 'Medium', company: 'adobe', link: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', platform: 'LeetCode', frequency: 4 },
  { id: 'ad4',  title: 'Jump Game', topic: 'Greedy', difficulty: 'Medium', company: 'adobe', link: 'https://leetcode.com/problems/jump-game/', platform: 'LeetCode', frequency: 3 },
  { id: 'ad5',  title: 'Rotate Image', topic: 'Arrays', difficulty: 'Medium', company: 'adobe', link: 'https://leetcode.com/problems/rotate-image/', platform: 'LeetCode', frequency: 3 },
  { id: 'ad6',  title: 'Set Matrix Zeroes', topic: 'Arrays', difficulty: 'Medium', company: 'adobe', link: 'https://leetcode.com/problems/set-matrix-zeroes/', platform: 'LeetCode', frequency: 4 },
  { id: 'ad7',  title: 'Pascal\'s Triangle', topic: 'Arrays', difficulty: 'Easy', company: 'adobe', link: 'https://leetcode.com/problems/pascals-triangle/', platform: 'LeetCode', frequency: 4 },
  { id: 'ad8',  title: 'Container With Most Water', topic: 'Two Pointers', difficulty: 'Medium', company: 'adobe', link: 'https://leetcode.com/problems/container-with-most-water/', platform: 'LeetCode', frequency: 4 },
  { id: 'ad9',  title: 'Combination Sum', topic: 'Backtracking', difficulty: 'Medium', company: 'adobe', link: 'https://leetcode.com/problems/combination-sum/', platform: 'LeetCode', frequency: 4 },
  { id: 'ad10', title: 'Letter Combinations of a Phone Number', topic: 'Backtracking', difficulty: 'Medium', company: 'adobe', link: 'https://leetcode.com/problems/letter-combinations-of-a-phone-number/', platform: 'LeetCode', frequency: 4 },
  { id: 'ad11', title: 'Sort Colors', topic: 'Arrays', difficulty: 'Medium', company: 'adobe', link: 'https://leetcode.com/problems/sort-colors/', platform: 'LeetCode', frequency: 4 },
  { id: 'ad12', title: 'Word Search', topic: 'Backtracking', difficulty: 'Medium', company: 'adobe', link: 'https://leetcode.com/problems/word-search/', platform: 'LeetCode', frequency: 4 },
  { id: 'ad13', title: 'Maximal Square', topic: 'Dynamic Programming', difficulty: 'Medium', company: 'adobe', link: 'https://leetcode.com/problems/maximal-square/', platform: 'LeetCode', frequency: 3 },
  { id: 'ad14', title: 'Count and Say', topic: 'Strings', difficulty: 'Medium', company: 'adobe', link: 'https://leetcode.com/problems/count-and-say/', platform: 'LeetCode', frequency: 3 },
  { id: 'ad15', title: 'Minimum Path Sum', topic: 'Dynamic Programming', difficulty: 'Medium', company: 'adobe', link: 'https://leetcode.com/problems/minimum-path-sum/', platform: 'LeetCode', frequency: 3 },

  // ── Flipkart (15 questions) ────────────────────────────────────────────────
  { id: 'fl1',  title: 'Maximum Product Subarray', topic: 'Dynamic Programming', difficulty: 'Medium', company: 'flipkart', link: 'https://leetcode.com/problems/maximum-product-subarray/', platform: 'LeetCode', frequency: 4 },
  { id: 'fl2',  title: 'Find the Duplicate Number', topic: 'Arrays', difficulty: 'Medium', company: 'flipkart', link: 'https://leetcode.com/problems/find-the-duplicate-number/', platform: 'LeetCode', frequency: 4 },
  { id: 'fl3',  title: 'Lowest Common Ancestor of BST', topic: 'Trees', difficulty: 'Easy', company: 'flipkart', link: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/', platform: 'LeetCode', frequency: 4 },
  { id: 'fl4',  title: 'Search in Rotated Sorted Array', topic: 'Binary Search', difficulty: 'Medium', company: 'flipkart', link: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', platform: 'LeetCode', frequency: 4 },
  { id: 'fl5',  title: 'Coin Change', topic: 'Dynamic Programming', difficulty: 'Medium', company: 'flipkart', link: 'https://leetcode.com/problems/coin-change/', platform: 'LeetCode', frequency: 3 },
  { id: 'fl6',  title: 'Merge Two Sorted Lists', topic: 'Linked List', difficulty: 'Easy', company: 'flipkart', link: 'https://leetcode.com/problems/merge-two-sorted-lists/', platform: 'LeetCode', frequency: 5 },
  { id: 'fl7',  title: 'Remove Nth Node From End of List', topic: 'Linked List', difficulty: 'Medium', company: 'flipkart', link: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/', platform: 'LeetCode', frequency: 4 },
  { id: 'fl8',  title: 'Climbing Stairs', topic: 'Dynamic Programming', difficulty: 'Easy', company: 'flipkart', link: 'https://leetcode.com/problems/climbing-stairs/', platform: 'LeetCode', frequency: 5 },
  { id: 'fl9',  title: 'House Robber', topic: 'Dynamic Programming', difficulty: 'Medium', company: 'flipkart', link: 'https://leetcode.com/problems/house-robber/', platform: 'LeetCode', frequency: 4 },
  { id: 'fl10', title: 'Product of Array Except Self', topic: 'Arrays', difficulty: 'Medium', company: 'flipkart', link: 'https://leetcode.com/problems/product-of-array-except-self/', platform: 'LeetCode', frequency: 4 },
  { id: 'fl11', title: 'Find Minimum in Rotated Sorted Array', topic: 'Binary Search', difficulty: 'Medium', company: 'flipkart', link: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/', platform: 'LeetCode', frequency: 4 },
  { id: 'fl12', title: 'Majority Element', topic: 'Arrays', difficulty: 'Easy', company: 'flipkart', link: 'https://leetcode.com/problems/majority-element/', platform: 'LeetCode', frequency: 4 },
  { id: 'fl13', title: 'Intersection of Two Arrays II', topic: 'Arrays', difficulty: 'Easy', company: 'flipkart', link: 'https://leetcode.com/problems/intersection-of-two-arrays-ii/', platform: 'LeetCode', frequency: 4 },
  { id: 'fl14', title: 'Minimum Depth of Binary Tree', topic: 'Trees', difficulty: 'Easy', company: 'flipkart', link: 'https://leetcode.com/problems/minimum-depth-of-binary-tree/', platform: 'LeetCode', frequency: 3 },
  { id: 'fl15', title: 'Sqrt(x)', topic: 'Binary Search', difficulty: 'Easy', company: 'flipkart', link: 'https://leetcode.com/problems/sqrtx/', platform: 'LeetCode', frequency: 4 },

  // ── Infosys (15 questions) ─────────────────────────────────────────────────
  { id: 'in1',  title: 'Fibonacci Number', topic: 'Recursion', difficulty: 'Easy', company: 'infosys', link: 'https://www.geeksforgeeks.org/program-for-nth-fibonacci-number/', platform: 'GFG', frequency: 5 },
  { id: 'in2',  title: 'Bubble Sort', topic: 'Sorting', difficulty: 'Easy', company: 'infosys', link: 'https://www.geeksforgeeks.org/bubble-sort/', platform: 'GFG', frequency: 5 },
  { id: 'in3',  title: 'Find Second Largest Element', topic: 'Arrays', difficulty: 'Easy', company: 'infosys', link: 'https://www.geeksforgeeks.org/find-second-largest-element-array/', platform: 'GFG', frequency: 5 },
  { id: 'in4',  title: 'Check Palindrome String', topic: 'Strings', difficulty: 'Easy', company: 'infosys', link: 'https://www.geeksforgeeks.org/c-program-check-given-string-palindrome/', platform: 'GFG', frequency: 4 },
  { id: 'in5',  title: 'Anagram Check', topic: 'Strings', difficulty: 'Easy', company: 'infosys', link: 'https://www.geeksforgeeks.org/check-whether-two-strings-are-anagram-of-each-other/', platform: 'GFG', frequency: 4 },
  { id: 'in6',  title: 'Selection Sort', topic: 'Sorting', difficulty: 'Easy', company: 'infosys', link: 'https://www.geeksforgeeks.org/selection-sort/', platform: 'GFG', frequency: 5 },
  { id: 'in7',  title: 'Binary Search', topic: 'Binary Search', difficulty: 'Easy', company: 'infosys', link: 'https://www.geeksforgeeks.org/binary-search/', platform: 'GFG', frequency: 5 },
  { id: 'in8',  title: 'Stack using Arrays', topic: 'Stack', difficulty: 'Easy', company: 'infosys', link: 'https://www.geeksforgeeks.org/stack-data-structure-introduction-program/', platform: 'GFG', frequency: 4 },
  { id: 'in9',  title: 'Queue using Arrays', topic: 'Stack', difficulty: 'Easy', company: 'infosys', link: 'https://www.geeksforgeeks.org/queue-set-1introduction-and-array-implementation/', platform: 'GFG', frequency: 4 },
  { id: 'in10', title: 'Linked List Insertion', topic: 'Linked List', difficulty: 'Easy', company: 'infosys', link: 'https://www.geeksforgeeks.org/linked-list-set-2-inserting-a-node/', platform: 'GFG', frequency: 4 },
  { id: 'in11', title: 'GCD and LCM', topic: 'Math', difficulty: 'Easy', company: 'infosys', link: 'https://www.geeksforgeeks.org/c-program-find-gcd-hcf-two-numbers/', platform: 'GFG', frequency: 5 },
  { id: 'in12', title: 'Pattern Printing Programs', topic: 'Recursion', difficulty: 'Easy', company: 'infosys', link: 'https://www.geeksforgeeks.org/programs-printing-pyramid-patterns-python/', platform: 'GFG', frequency: 4 },
  { id: 'in13', title: 'Infix to Postfix Conversion', topic: 'Stack', difficulty: 'Medium', company: 'infosys', link: 'https://www.geeksforgeeks.org/stack-set-2-infix-to-postfix/', platform: 'GFG', frequency: 3 },
  { id: 'in14', title: 'Level Order Traversal of Tree', topic: 'Trees', difficulty: 'Easy', company: 'infosys', link: 'https://www.geeksforgeeks.org/level-order-tree-traversal/', platform: 'GFG', frequency: 4 },
  { id: 'in15', title: 'Detect Loop in Linked List', topic: 'Linked List', difficulty: 'Easy', company: 'infosys', link: 'https://www.geeksforgeeks.org/detect-loop-in-a-linked-list/', platform: 'GFG', frequency: 4 },

  // ── TCS (15 questions) ─────────────────────────────────────────────────────
  { id: 'tc1',  title: 'Prime Number Check', topic: 'Math', difficulty: 'Easy', company: 'tcs', link: 'https://www.geeksforgeeks.org/prime-numbers/', platform: 'GFG', frequency: 5 },
  { id: 'tc2',  title: 'Reverse a String', topic: 'Strings', difficulty: 'Easy', company: 'tcs', link: 'https://www.geeksforgeeks.org/reverse-a-string-in-c-cpp-different-methods/', platform: 'GFG', frequency: 5 },
  { id: 'tc3',  title: 'Find Missing Number in Array', topic: 'Arrays', difficulty: 'Easy', company: 'tcs', link: 'https://www.geeksforgeeks.org/find-the-missing-number/', platform: 'GFG', frequency: 5 },
  { id: 'tc4',  title: 'Count Occurrences of Character', topic: 'Strings', difficulty: 'Easy', company: 'tcs', link: 'https://www.geeksforgeeks.org/count-occurrences-of-a-given-character-in-a-string/', platform: 'GFG', frequency: 4 },
  { id: 'tc5',  title: 'Matrix Multiplication', topic: 'Arrays', difficulty: 'Medium', company: 'tcs', link: 'https://www.geeksforgeeks.org/c-program-multiply-two-matrices/', platform: 'GFG', frequency: 4 },
  { id: 'tc6',  title: 'Armstrong Number', topic: 'Math', difficulty: 'Easy', company: 'tcs', link: 'https://www.geeksforgeeks.org/program-for-armstrong-numbers/', platform: 'GFG', frequency: 5 },
  { id: 'tc7',  title: 'Factorial using Recursion', topic: 'Recursion', difficulty: 'Easy', company: 'tcs', link: 'https://www.geeksforgeeks.org/program-for-factorial-of-a-number/', platform: 'GFG', frequency: 5 },
  { id: 'tc8',  title: 'Sum of Digits', topic: 'Math', difficulty: 'Easy', company: 'tcs', link: 'https://www.geeksforgeeks.org/program-for-sum-of-digits/', platform: 'GFG', frequency: 5 },
  { id: 'tc9',  title: 'Swap Two Numbers Without Temp', topic: 'Math', difficulty: 'Easy', company: 'tcs', link: 'https://www.geeksforgeeks.org/swap-two-numbers-without-using-temporary-variable/', platform: 'GFG', frequency: 4 },
  { id: 'tc10', title: 'Check if Array is Sorted', topic: 'Arrays', difficulty: 'Easy', company: 'tcs', link: 'https://www.geeksforgeeks.org/program-check-array-sorted-not-iterative-recursive/', platform: 'GFG', frequency: 4 },
  { id: 'tc11', title: 'Insertion Sort', topic: 'Sorting', difficulty: 'Easy', company: 'tcs', link: 'https://www.geeksforgeeks.org/insertion-sort/', platform: 'GFG', frequency: 5 },
  { id: 'tc12', title: 'String Compression', topic: 'Strings', difficulty: 'Easy', company: 'tcs', link: 'https://www.geeksforgeeks.org/run-length-encoding/', platform: 'GFG', frequency: 4 },
  { id: 'tc13', title: 'Remove Duplicates from Array', topic: 'Arrays', difficulty: 'Easy', company: 'tcs', link: 'https://www.geeksforgeeks.org/remove-duplicates-sorted-array/', platform: 'GFG', frequency: 4 },
  { id: 'tc14', title: 'Tower of Hanoi', topic: 'Recursion', difficulty: 'Medium', company: 'tcs', link: 'https://www.geeksforgeeks.org/c-program-for-tower-of-hanoi/', platform: 'GFG', frequency: 4 },
  { id: 'tc15', title: 'Merge Sort', topic: 'Sorting', difficulty: 'Medium', company: 'tcs', link: 'https://www.geeksforgeeks.org/merge-sort/', platform: 'GFG', frequency: 4 },
];

// ─── Store API ─────────────────────────────────────────────────────────────────

import { isUserLoggedIn } from '@/lib/auth/auth-client';

const KEYS = {
  completed: 'prepai_completed_questions',
  interviews: 'prepai_interview_results',
  companies: 'prepai_custom_companies',
  customQuestions: 'prepai_custom_questions',
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  // Only save progress if the user is logged in
  if (!isUserLoggedIn()) {
    return;
  }
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

// Completed question IDs
export function getCompletedQuestions(): Set<string> {
  return new Set<string>(load<string[]>(KEYS.completed, []));
}

export function toggleQuestion(id: string): Set<string> {
  const set = getCompletedQuestions();
  if (set.has(id)) set.delete(id);
  else set.add(id);
  save(KEYS.completed, Array.from(set));
  return set;
}

// Mock interview results
export function getInterviewResults(): MockInterviewResult[] {
  return load<MockInterviewResult[]>(KEYS.interviews, []);
}

export function saveInterviewResult(result: Omit<MockInterviewResult, 'id' | 'date'>): MockInterviewResult {
  const results = getInterviewResults();
  const newResult: MockInterviewResult = {
    ...result,
    id: Date.now().toString(),
    date: new Date().toISOString(),
  };
  results.unshift(newResult);
  save(KEYS.interviews, results.slice(0, 50)); // keep last 50
  return newResult;
}

// Custom companies
export function getCustomCompanies(): Company[] {
  return load<Company[]>(KEYS.companies, []);
}

export function addCustomCompany(company: Omit<Company, 'id' | 'isCustom'>): Company {
  const companies = getCustomCompanies();
  const newCompany: Company = {
    ...company,
    id: company.name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now(),
    isCustom: true,
  };
  companies.push(newCompany);
  save(KEYS.companies, companies);
  return newCompany;
}

export function removeCustomCompany(id: string) {
  const companies = getCustomCompanies().filter((c) => c.id !== id);
  save(KEYS.companies, companies);
}

// Custom questions (for custom companies)
export function getCustomQuestions(): Question[] {
  return load<Question[]>(KEYS.customQuestions, []);
}

export function addCustomQuestion(q: Omit<Question, 'id'>): Question {
  const questions = getCustomQuestions();
  const newQ: Question = { ...q, id: 'cq-' + Date.now() };
  questions.push(newQ);
  save(KEYS.customQuestions, questions);
  return newQ;
}

// All companies (default + custom)
export function getAllCompanies(): Company[] {
  return [...DEFAULT_COMPANIES, ...getCustomCompanies()];
}

// All questions (default + custom)
export function getAllQuestions(): Question[] {
  return [...DEFAULT_QUESTIONS, ...getCustomQuestions()];
}
