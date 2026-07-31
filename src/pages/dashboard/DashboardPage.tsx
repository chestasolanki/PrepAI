import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  TrendingUp,
  Target,
  Flame,
  CheckCircle2,
  ArrowRight,
  Brain,
  Code2,
  ChevronRight,
  Play,
  Zap,
  AlertCircle,
  Award,
} from 'lucide-react';
import { useSession } from '@/lib/auth/auth-client';
import {
  getAllQuestions,
  getCompletedQuestions,
  getInterviewResults,
  type MockInterviewResult,
} from '@/lib/store';

// ─── CountUp animation ────────────────────────────────────────────────────────
function CountUp({ end, duration = 1200 }: { end: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    started.current = false;
    setCount(0);
  }, [end]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const start = Date.now();
        const tick = () => {
          const elapsed = Date.now() - start;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setCount(Math.round(eased * end));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration]);

  return <span ref={ref}>{count}</span>;
}

// ─── Readiness ring ───────────────────────────────────────────────────────────
function ReadinessRing({ pct }: { pct: number }) {
  const r = 40;
  const circ = 2 * Math.PI * r;
  return (
    <div className="relative w-28 h-28">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#1E1E3A" strokeWidth="8" />
        <motion.circle
          cx="50" cy="50" r={r}
          fill="none"
          stroke="url(#dashGrad)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ * (1 - pct / 100) }}
          transition={{ duration: 1.2, ease: 'easeOut' as const }}
        />
        <defs>
          <linearGradient id="dashGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-foreground font-heading">{pct}%</span>
        <span className="text-[10px] text-muted-foreground">Ready</span>
      </div>
    </div>
  );
}

// ─── Greeting helper ──────────────────────────────────────────────────────────
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const difficultyColor: Record<string, string> = {
  Easy: 'text-emerald-400 bg-emerald-400/10',
  Medium: 'text-amber-400 bg-amber-400/10',
  Hard: 'text-red-400 bg-red-400/10',
};

export default function DashboardPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const { data: session } = useSession();
  const firstName = session?.user?.name?.split(' ')[0] || 'there';

  // ─── Live data from store ─────────────────────────────────────────────────
  const allQuestions = getAllQuestions();
  const completed = getCompletedQuestions();
  const interviews = getInterviewResults();

  const totalQ = allQuestions.length;
  const doneQ = allQuestions.filter((q) => completed.has(q.id)).length;
  const qPct = totalQ > 0 ? Math.round((doneQ / totalQ) * 100) : 0;

  const avgInterviewScore =
    interviews.length > 0
      ? Math.round(interviews.reduce((s, r) => s + r.score, 0) / interviews.length)
      : 0;

  // Readiness = 0% until at least one mock interview is taken.
  // Once interviews exist: 50% weight on interview avg + 50% on question progress.
  const overallReadiness =
    interviews.length === 0
      ? 0
      : Math.round(avgInterviewScore * 0.5 + qPct * 0.5);

  // Streak: count consecutive days with activity (questions solved or interviews)
  const streak = (() => {
    const activityDays = new Set<string>();
    // From interviews
    for (const r of interviews) {
      activityDays.add(r.date.slice(0, 10));
    }
    // We don't have per-question timestamps, so streak is based on interview days
    if (activityDays.size === 0) return doneQ > 0 ? 1 : 0;
    const sorted = Array.from(activityDays).sort().reverse();
    let count = 0;
    let prev = new Date();
    prev.setHours(0, 0, 0, 0);
    for (const day of sorted) {
      const d = new Date(day);
      const diff = Math.round((prev.getTime() - d.getTime()) / 86400000);
      if (diff <= 1) { count++; prev = d; }
      else break;
    }
    return count;
  })();

  // Topic breakdown for readiness ring
  const topicMap: Record<string, { done: number; total: number }> = {};
  for (const q of allQuestions) {
    if (!topicMap[q.topic]) topicMap[q.topic] = { done: 0, total: 0 };
    topicMap[q.topic].total++;
    if (completed.has(q.id)) topicMap[q.topic].done++;
  }

  // DSA topics
  const dsaTopics = ['Arrays', 'Strings', 'Linked List', 'Trees', 'Graphs', 'Dynamic Programming', 'Heap', 'Stack', 'Binary Search', 'Sliding Window', 'BFS', 'DFS/BFS', 'BFS/Graph', 'Trie', 'Union Find', 'Design', 'Greedy'];
  const coreTopics = ['Recursion', 'Sorting', 'Math'];

  const calcPct = (topics: string[]) => {
    let done = 0, total = 0;
    for (const t of topics) {
      if (topicMap[t]) { done += topicMap[t].done; total += topicMap[t].total; }
    }
    return total > 0 ? Math.round((done / total) * 100) : 0;
  };

  const dsaPct = calcPct(dsaTopics);
  const corePct = calcPct(coreTopics);
  const interviewPct = avgInterviewScore;

  // Weakest topics (lowest completion %)
  const weakTopics = Object.entries(topicMap)
    .map(([topic, { done, total }]) => ({ topic, pct: Math.round((done / total) * 100), total }))
    .filter((t) => t.total >= 2)
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 3);

  // Recent interviews for activity feed
  const recentInterviews = interviews.slice(0, 4);

  // AI recommendations based on real data
  const recommendations: { title: string; desc: string; tag: string; priority: 'High' | 'Medium' }[] = [];
  if (weakTopics[0]) {
    recommendations.push({
      title: `Practice ${weakTopics[0].topic}`,
      desc: `Only ${weakTopics[0].pct}% solved — this is your weakest area`,
      tag: 'DSA',
      priority: 'High',
    });
  }
  if (interviews.length === 0) {
    recommendations.push({
      title: 'Take your first mock interview',
      desc: 'Get a complete readiness score and personalized feedback',
      tag: 'Interview',
      priority: 'High',
    });
  } else if (avgInterviewScore < 65) {
    recommendations.push({
      title: 'Improve interview technique',
      desc: `Your avg score is ${avgInterviewScore}/100 — practice explaining trade-offs`,
      tag: 'Interview',
      priority: 'Medium',
    });
  }
  if (doneQ < totalQ * 0.5) {
    recommendations.push({
      title: 'Solve more Medium problems',
      desc: `You've solved ${doneQ}/${totalQ} questions — aim for 50% coverage`,
      tag: 'DSA',
      priority: 'Medium',
    });
  }
  if (recommendations.length < 3) {
    recommendations.push({
      title: 'Review Hard difficulty questions',
      desc: 'Hard questions appear in final rounds at top companies',
      tag: 'DSA',
      priority: 'Medium',
    });
  }

  return (
    <div className="p-6 space-y-6">
      <title>Dashboard — PrepAI</title>

      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' as const }}
        className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-[#0D0D14] to-accent/10 p-6"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{getGreeting()} 👋</p>
            <h1 className="text-2xl font-bold text-foreground font-heading">Welcome back, {firstName}!</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {streak > 1
                ? <>You're on a <span className="text-primary font-semibold">{streak}-day streak</span>. Keep it up!</>
                : doneQ > 0
                ? <>You've solved <span className="text-primary font-semibold">{doneQ} questions</span> so far. Keep going!</>
                : <>Start solving questions to build your streak!</>}
            </p>
          </div>
          <button
            onClick={() => onNavigate?.('interview')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25 shrink-0"
          >
            <Play size={14} />
            Start Mock Interview
          </button>
        </div>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Readiness Score',
            value: overallReadiness,
            suffix: '%',
            icon: Target,
            color: 'text-primary',
            bg: 'bg-primary/10',
            border: 'border-primary/20',
            sub: interviews.length > 0 ? 'Interviews + Questions' : 'Take a mock interview to unlock',
          },
          {
            label: 'Problems Solved',
            value: doneQ,
            suffix: `/${totalQ}`,
            icon: CheckCircle2,
            color: 'text-emerald-400',
            bg: 'bg-emerald-400/10',
            border: 'border-emerald-400/20',
            sub: `${qPct}% complete`,
          },
          {
            label: 'Day Streak',
            value: streak,
            suffix: streak === 1 ? ' day' : ' days',
            icon: Flame,
            color: 'text-orange-400',
            bg: 'bg-orange-400/10',
            border: 'border-orange-400/20',
            sub: streak > 0 ? 'Keep it going!' : 'Start today',
          },
          {
            label: 'Mock Interviews',
            value: interviews.length,
            suffix: '',
            icon: Brain,
            color: 'text-secondary',
            bg: 'bg-secondary/10',
            border: 'border-secondary/20',
            sub: interviews.length > 0 ? `Avg score: ${avgInterviewScore}/100` : 'None taken yet',
          },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.07, ease: 'easeOut' as const }}
              className={`rounded-2xl border ${stat.border} bg-card p-4`}
            >
              <div className={`inline-flex items-center justify-center w-9 h-9 rounded-xl ${stat.bg} mb-3`}>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold text-foreground font-heading">
                <CountUp end={stat.value} />{stat.suffix}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
              <p className={`text-[11px] mt-1 ${stat.color} opacity-70`}>{stat.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: 'easeOut' as const }}
          className="lg:col-span-2 rounded-2xl border border-[#1E1E3A] bg-card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-foreground font-heading">Recent Mock Interviews</h2>
            <button className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors">
              View all <ChevronRight size={12} />
            </button>
          </div>

          {recentInterviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Brain size={36} className="text-muted-foreground/15 mb-3" />
              <p className="text-sm text-muted-foreground">No interviews taken yet</p>
              <p className="text-xs text-muted-foreground/50 mt-1">Complete a mock interview to see your activity here</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentInterviews.map((item: MockInterviewResult) => {
                const scoreColor =
                  item.score >= 80 ? 'text-emerald-400' :
                  item.score >= 60 ? 'text-primary' :
                  item.score >= 40 ? 'text-amber-400' : 'text-red-400';
                const diff = item.difficulty as string;
                return (
                  <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.03] transition-colors">
                    <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/[0.04] border border-[#1E1E3A] shrink-0">
                      <Code2 size={15} className="text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{item.topic}</p>
                      <p className="text-xs text-muted-foreground">{item.company} · {new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                    </div>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${difficultyColor[diff] || 'text-muted-foreground bg-white/5'}`}>
                      {item.difficulty}
                    </span>
                    <span className={`text-sm font-bold ${scoreColor} w-14 text-right shrink-0`}>{item.score}/100</span>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Right column */}
        <div className="flex flex-col gap-4">
          {/* Readiness ring */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25, ease: 'easeOut' as const }}
            className="rounded-2xl border border-[#1E1E3A] bg-card p-5"
          >
            <h2 className="text-base font-semibold text-foreground font-heading mb-4">Readiness Score</h2>
            <div className="flex items-center justify-center mb-4">
              <ReadinessRing pct={overallReadiness} />
            </div>
            <div className="space-y-2">
              {[
                { label: 'DSA', value: dsaPct },
                { label: 'Core Subjects', value: corePct },
                { label: 'Mock Interviews', value: interviewPct },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground w-24">{item.label}</span>
                  <div className="flex-1 h-1.5 rounded-full bg-[#1E1E3A] overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-secondary"
                      initial={{ width: 0 }}
                      animate={{ width: `${item.value}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' as const }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-foreground w-8 text-right">{item.value}%</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Weak topics */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3, ease: 'easeOut' as const }}
            className="rounded-2xl border border-[#1E1E3A] bg-card p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-foreground font-heading">Focus Areas</h2>
              <TrendingUp size={14} className="text-muted-foreground" />
            </div>
            {weakTopics.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">Solve more questions to see focus areas</p>
            ) : (
              <div className="space-y-3">
                {weakTopics.map(({ topic, pct }) => (
                  <div key={topic} className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.04] border border-[#1E1E3A] shrink-0">
                      <Zap size={13} className="text-amber-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-foreground truncate">{topic}</span>
                        <span className="text-xs text-muted-foreground">{pct}%</span>
                      </div>
                      <div className="h-1 rounded-full bg-[#1E1E3A] overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400"
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' as const }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* AI Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.35, ease: 'easeOut' as const }}
        className="rounded-2xl border border-primary/15 bg-primary/5 p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <Brain size={16} className="text-primary" />
          <h2 className="text-base font-semibold text-foreground font-heading">AI Recommendations</h2>
          <span className="ml-auto text-xs text-muted-foreground/50">Based on your progress</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {recommendations.slice(0, 3).map((rec, i) => (
            <div key={i} className="flex flex-col gap-2 p-3.5 rounded-xl bg-white/[0.03] border border-[#1E1E3A] hover:border-primary/20 transition-colors group cursor-pointer">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/15">{rec.tag}</span>
                <span className={`text-[11px] font-semibold flex items-center gap-1 ${rec.priority === 'High' ? 'text-red-400' : 'text-amber-400'}`}>
                  {rec.priority === 'High' ? <AlertCircle size={10} /> : <Award size={10} />}
                  {rec.priority}
                </span>
              </div>
              <p className="text-sm font-semibold text-foreground">{rec.title}</p>
              <p className="text-xs text-muted-foreground">{rec.desc}</p>
              <button className="flex items-center gap-1 text-xs text-primary mt-auto group-hover:gap-2 transition-all">
                Start now <ArrowRight size={11} />
              </button>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
