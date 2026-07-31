/**
 * Rule-based Mock Interview Engine
 * No external API — fully client-side logic.
 */

export type InterviewRole = 'SWE' | 'SDE-1' | 'Data Analyst' | 'ML Engineer';
export type InterviewCompany = 'Google' | 'Amazon' | 'Microsoft' | 'Meta' | 'General';
export type InterviewTopic = 'DSA' | 'System Design' | 'Core Subjects' | 'Behavioral' | 'Mixed';

export interface InterviewConfig {
  company: InterviewCompany;
  role: InterviewRole;
  topic: InterviewTopic;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface Message {
  id: string;
  role: 'interviewer' | 'candidate';
  content: string;
  timestamp: Date;
  feedback?: string;
  score?: number;
}

export interface InterviewState {
  phase: 'intro' | 'warmup' | 'technical' | 'followup' | 'behavioral' | 'closing' | 'done';
  questionIndex: number;
  totalQuestions: number;
  score: number;
  answeredCount: number;
}

// ─── Question Banks ────────────────────────────────────────────────────────────

const DSA_QUESTIONS: Record<string, string[]> = {
  Easy: [
    'Can you explain what a hash map is and when you would use it over an array?',
    'How would you reverse a linked list? Walk me through your approach.',
    'What is the time complexity of binary search and why?',
    'Explain the difference between a stack and a queue with real-world examples.',
    'How do you find duplicates in an array? What is the most efficient approach?',
  ],
  Medium: [
    'Given an array of integers, find two numbers that add up to a target sum. What is the optimal solution?',
    'How would you detect a cycle in a linked list? Explain Floyd\'s algorithm.',
    'Explain dynamic programming. How would you approach the coin change problem?',
    'How do you perform a level-order traversal of a binary tree?',
    'What is the sliding window technique? Give an example problem where you\'d use it.',
  ],
  Hard: [
    'Design an algorithm to find the median of a data stream in O(log n) time.',
    'How would you solve the N-Queens problem? Explain your backtracking approach.',
    'Explain Dijkstra\'s algorithm. When would you use Bellman-Ford instead?',
    'How do you serialize and deserialize a binary tree? Walk me through your solution.',
    'What is the time and space complexity of merge sort? Can you implement it in-place?',
  ],
};

const SYSTEM_DESIGN_QUESTIONS: Record<string, string[]> = {
  Easy: [
    'How would you design a URL shortener like bit.ly at a high level?',
    'Explain the difference between SQL and NoSQL databases. When would you choose each?',
    'What is caching and how does it improve system performance?',
  ],
  Medium: [
    'Design a notification system that can send millions of push notifications per day.',
    'How would you design a rate limiter for an API? What algorithms would you consider?',
    'Walk me through designing a simple key-value store. What are the trade-offs?',
  ],
  Hard: [
    'Design Twitter\'s feed generation system. How do you handle celebrity accounts with millions of followers?',
    'How would you design a distributed cache like Redis? Discuss consistency and availability trade-offs.',
    'Design a real-time collaborative document editor like Google Docs.',
  ],
};

const BEHAVIORAL_QUESTIONS: Record<string, string[]> = {
  Google: [
    'Tell me about a time you had to solve a technically ambiguous problem. How did you approach it?',
    'Describe a situation where you had to learn a new technology quickly. What was your process?',
    'Tell me about a project you\'re most proud of. What was your specific contribution?',
  ],
  Amazon: [
    'Tell me about a time you had to make a decision with incomplete information. What was the outcome?',
    'Describe a situation where you went above and beyond for a customer or stakeholder.',
    'Tell me about a time you failed. What did you learn from it?',
  ],
  Microsoft: [
    'Describe a time you had to collaborate with a difficult team member. How did you handle it?',
    'Tell me about a time you improved a process or system. What was the impact?',
    'How do you prioritize when you have multiple deadlines competing for your attention?',
  ],
  Meta: [
    'Tell me about a time you had to move fast and iterate on a product. What trade-offs did you make?',
    'Describe a situation where you had to influence others without direct authority.',
    'Tell me about a time you used data to make a decision. What was the outcome?',
  ],
  General: [
    'Tell me about yourself and why you\'re interested in this role.',
    'Where do you see yourself in 5 years?',
    'What is your greatest technical strength and how have you applied it?',
  ],
};

const CORE_SUBJECT_QUESTIONS: Record<string, string[]> = {
  Easy: [
    'What is the difference between a process and a thread?',
    'Explain what a primary key and foreign key are in a relational database.',
    'What is virtual memory and why is it useful?',
  ],
  Medium: [
    'Explain deadlock. What are the four necessary conditions for a deadlock to occur?',
    'What is database normalization? Explain 1NF, 2NF, and 3NF with examples.',
    'How does TCP differ from UDP? When would you choose one over the other?',
  ],
  Hard: [
    'Explain the CAP theorem. How does it apply to distributed database design?',
    'What are ACID properties in databases? How does a transaction ensure atomicity?',
    'Explain how a B-tree index works and why databases use it over a hash index.',
  ],
};

const WARMUP_QUESTIONS = [
  'Great! Let\'s start with a quick introduction. Can you tell me a bit about yourself, your background, and what you\'re currently working on?',
  'To kick things off — tell me about your technical background and what kind of projects you\'ve worked on recently.',
  'Let\'s begin! Give me a quick overview of your experience and what you\'re most passionate about in tech.',
];

// ─── Feedback Engine ───────────────────────────────────────────────────────────

interface FeedbackRule {
  keywords: string[];
  positive: string;
  negative: string;
  score: number;
}

const FEEDBACK_RULES: FeedbackRule[] = [
  {
    keywords: ['time complexity', 'space complexity', 'o(n)', 'o(log n)', 'o(1)', 'big o', 'complexity'],
    positive: 'Excellent — you mentioned time/space complexity which shows strong CS fundamentals.',
    negative: 'Consider discussing the time and space complexity of your solution.',
    score: 15,
  },
  {
    keywords: ['example', 'for instance', 'for example', 'e.g.', 'such as', 'like when'],
    positive: 'Good use of examples to illustrate your point — this is exactly what interviewers look for.',
    negative: 'Try to support your answer with a concrete example or use case.',
    score: 10,
  },
  {
    keywords: ['trade-off', 'trade off', 'pros and cons', 'advantage', 'disadvantage', 'however', 'on the other hand'],
    positive: 'Great — you discussed trade-offs, which shows mature engineering thinking.',
    negative: 'Consider discussing the trade-offs or alternative approaches.',
    score: 15,
  },
  {
    keywords: ['optimize', 'efficient', 'performance', 'scalable', 'scale', 'bottleneck'],
    positive: 'Strong answer — you thought about optimization and scalability.',
    negative: 'Think about how your solution would perform at scale.',
    score: 10,
  },
  {
    keywords: ['i would', 'i would first', 'step', 'approach', 'algorithm', 'solution'],
    positive: 'You structured your answer well with a clear approach.',
    negative: 'Try to structure your answer more clearly — outline your approach before diving in.',
    score: 10,
  },
];

const FOLLOW_UP_QUESTIONS: Record<string, string[]> = {
  complexity: [
    'Can you walk me through why the time complexity is what you stated?',
    'How would the complexity change if the input size doubled?',
    'Is there a way to reduce the space complexity of your solution?',
  ],
  optimization: [
    'How would you optimize this if the dataset was 10x larger?',
    'What if memory was a constraint — how would you adapt your solution?',
    'Can you think of an edge case that might break your current approach?',
  ],
  design: [
    'How would you handle failure scenarios in your design?',
    'What monitoring and alerting would you add to this system?',
    'How would you ensure data consistency across multiple nodes?',
  ],
  general: [
    'Interesting! Can you elaborate on that point a bit more?',
    'What would you do differently if you had more time?',
    'How does this compare to alternative approaches you considered?',
  ],
};

// ─── Engine Class ──────────────────────────────────────────────────────────────

export class InterviewEngine {
  private config: InterviewConfig;
  private questions: string[] = [];
  private followUpPool: string[] = [];

  constructor(config: InterviewConfig) {
    this.config = config;
    this.questions = this.buildQuestionSet();
    this.followUpPool = [
      ...FOLLOW_UP_QUESTIONS.general,
      ...FOLLOW_UP_QUESTIONS.optimization,
      ...(config.topic === 'System Design' ? FOLLOW_UP_QUESTIONS.design : FOLLOW_UP_QUESTIONS.complexity),
    ];
  }

  private buildQuestionSet(): string[] {
    const { topic, difficulty, company } = this.config;
    let pool: string[] = [];

    if (topic === 'DSA' || topic === 'Mixed') {
      pool.push(...(DSA_QUESTIONS[difficulty] || DSA_QUESTIONS.Medium));
    }
    if (topic === 'System Design' || topic === 'Mixed') {
      pool.push(...(SYSTEM_DESIGN_QUESTIONS[difficulty] || SYSTEM_DESIGN_QUESTIONS.Medium));
    }
    if (topic === 'Core Subjects') {
      pool.push(...(CORE_SUBJECT_QUESTIONS[difficulty] || CORE_SUBJECT_QUESTIONS.Medium));
    }
    if (topic === 'Behavioral' || topic === 'Mixed') {
      const bq = BEHAVIORAL_QUESTIONS[company] || BEHAVIORAL_QUESTIONS.General;
      pool.push(...bq);
    }
    if (pool.length === 0) {
      pool = [...DSA_QUESTIONS.Medium];
    }

    // Shuffle and pick 4-5 questions
    const shuffled = pool.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 5);
  }

  getIntroMessage(): string {
    const { company, role, topic, difficulty } = this.config;
    return `Hello! I'm your AI interviewer for today's ${company} ${role} mock interview.\n\nWe'll be focusing on **${topic}** questions at a **${difficulty}** level. This session will have ${this.questions.length + 1} questions.\n\nA few tips:\n• Think out loud — explain your reasoning as you go\n• It's okay to ask clarifying questions\n• Discuss trade-offs when relevant\n\nReady to begin? Let's start with a quick warm-up!`;
  }

  getWarmupQuestion(): string {
    return WARMUP_QUESTIONS[Math.floor(Math.random() * WARMUP_QUESTIONS.length)];
  }

  getQuestion(index: number): string | null {
    return this.questions[index] ?? null;
  }

  getTotalQuestions(): number {
    return this.questions.length;
  }

  evaluateAnswer(answer: string, questionIndex: number): { feedback: string; score: number; followUp: string | null } {
    const lowerAnswer = answer.toLowerCase().trim();
    const wordCount = lowerAnswer.split(/\s+/).filter(Boolean).length;

    let score = 40; // base score
    const positives: string[] = [];
    const negatives: string[] = [];

    // Word count check
    if (wordCount < 10) {
      return {
        feedback: 'Your answer was quite brief. In a real interview, try to elaborate more — explain your reasoning, give examples, and discuss trade-offs.',
        score: 20,
        followUp: this.getFollowUp(),
      };
    }

    // Apply rules
    for (const rule of FEEDBACK_RULES) {
      const matched = rule.keywords.some((kw) => lowerAnswer.includes(kw));
      if (matched) {
        score += rule.score;
        positives.push(rule.positive);
      } else {
        negatives.push(rule.negative);
      }
    }

    // Cap score
    score = Math.min(score, 100);

    // Build feedback
    const parts: string[] = [];

    if (score >= 80) {
      parts.push('**Excellent answer!** ' + (positives[0] || 'You covered the key points well.'));
    } else if (score >= 60) {
      parts.push('**Good answer.** ' + (positives[0] || 'You\'re on the right track.'));
    } else {
      parts.push('**Decent attempt.** There\'s room to strengthen this answer.');
    }

    if (positives.length > 1) {
      parts.push(positives.slice(1, 3).join(' '));
    }

    if (negatives.length > 0 && score < 85) {
      parts.push('**To improve:** ' + negatives.slice(0, 2).join(' '));
    }

    const followUp = score < 75 || Math.random() > 0.4 ? this.getFollowUp() : null;

    return { feedback: parts.join('\n\n'), score, followUp };
  }

  private getFollowUp(): string {
    const pool = this.followUpPool;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  getClosingMessage(totalScore: number, answeredCount: number): string {
    const avg = answeredCount > 0 ? Math.round(totalScore / answeredCount) : 0;
    let verdict = '';
    let tips = '';

    if (avg >= 80) {
      verdict = '🎉 **Outstanding performance!** You\'re well-prepared for this interview.';
      tips = 'Keep practicing system design and behavioral questions to stay sharp.';
    } else if (avg >= 65) {
      verdict = '👍 **Good performance!** You have a solid foundation.';
      tips = 'Focus on explaining your reasoning more clearly and discussing trade-offs.';
    } else if (avg >= 50) {
      verdict = '📈 **Fair performance.** You\'re on the right track but need more practice.';
      tips = 'Review core concepts, practice more problems, and work on structuring your answers.';
    } else {
      verdict = '💪 **Keep practicing!** Every interview is a learning experience.';
      tips = 'Start with fundamentals, solve 2-3 problems daily, and practice explaining your thought process out loud.';
    }

    return `That wraps up our mock interview!\n\n${verdict}\n\n**Your Score: ${avg}/100**\nQuestions answered: ${answeredCount}\n\n**Feedback:** ${tips}\n\nWould you like to start another interview session?`;
  }
}
