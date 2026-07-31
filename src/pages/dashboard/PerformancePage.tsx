import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  TrendingUp,
  CheckCircle2,
  Brain,
  Target,
  Zap,
  Star,
  AlertCircle,
  Award,
} from 'lucide-react';
import {
  getAllQuestions,
  getAllCompanies,
  getCompletedQuestions,
  getInterviewResults,
  type MockInterviewResult,
} from '@/lib/store';

function ScoreRing({ pct, color, size = 80 }: { pct: number; color: string; size?: number }) {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1E1E3A" strokeWidth={6} />
      <motion.circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke={color} strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: circ - dash }}
        transition={{ duration: 1.2, ease: 'easeOut' as const }}
      />
    </svg>
  );
}

function getReadinessLabel(pct: number): { label: string; color: string; bg: string } {
  if (pct >= 80) return { label: 'Interview Ready', color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20' };
  if (pct >= 60) return { label: 'Almost Ready', color: 'text-primary', bg: 'bg-primary/10 border-primary/20' };
  if (pct >= 40) return { label: 'In Progress', color: 'text-amber-400', bg: 'bg-amber-400/10 border-amber-400/20' };
  return { label: 'Just Started', color: 'text-muted-foreground', bg: 'bg-white/5 border-[#1E1E3A]' };
}

function getInterviewLabel(avg: number): { label: string; tip: string } {
  if (avg >= 80) return { label: 'Excellent', tip: 'Your mock interview performance is outstanding. Keep it up!' };
  if (avg >= 65) return { label: 'Good', tip: 'Strong performance. Focus on explaining trade-offs more clearly.' };
  if (avg >= 50) return { label: 'Fair', tip: 'Practice more. Work on structuring answers and using examples.' };
  return { label: 'Needs Work', tip: 'Review core concepts and practice daily. Consistency is key.' };
}

export default function PerformancePage() {
  const [completed, setCompleted] = useState(getCompletedQuestions());
  const [interviews, setInterviews] = useState<MockInterviewResult[]>([]);

  useEffect(() => {
    setCompleted(getCompletedQuestions());
    setInterviews(getInterviewResults());
  }, []);

  const allQuestions = getAllQuestions();
  const allCompanies = getAllCompanies();

  // ─── Question stats ──────────────────────────────────────────────────────────
  const totalQ = allQuestions.length;
  const doneQ = allQuestions.filter((q) => completed.has(q.id)).length;
  const qPct = totalQ > 0 ? Math.round((doneQ / totalQ) * 100) : 0;

  const easyDone = allQuestions.filter((q) => q.difficulty === 'Easy' && completed.has(q.id)).length;
  const easyTotal = allQuestions.filter((q) => q.difficulty === 'Easy').length;
  const medDone = allQuestions.filter((q) => q.difficulty === 'Medium' && completed.has(q.id)).length;
  const medTotal = allQuestions.filter((q) => q.difficulty === 'Medium').length;
  const hardDone = allQuestions.filter((q) => q.difficulty === 'Hard' && completed.has(q.id)).length;
  const hardTotal = allQuestions.filter((q) => q.difficulty === 'Hard').length;

  // Topic breakdown
  const topicMap: Record<string, { done: number; total: number }> = {};
  for (const q of allQuestions) {
    if (!topicMap[q.topic]) topicMap[q.topic] = { done: 0, total: 0 };
    topicMap[q.topic].total++;
    if (completed.has(q.id)) topicMap[q.topic].done++;
  }
  const topicStats = Object.entries(topicMap)
    .map(([topic, { done, total }]) => ({ topic, done, total, pct: Math.round((done / total) * 100) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 8);

  // Company readiness
  const companyStats = allCompanies.map((c) => {
    const qs = allQuestions.filter((q) => q.company === c.id);
    const done = qs.filter((q) => completed.has(q.id)).length;
    const pct = qs.length > 0 ? Math.round((done / qs.length) * 100) : 0;
    return { ...c, done, total: qs.length, pct };
  }).filter((c) => c.total > 0).sort((a, b) => b.pct - a.pct);

  // ─── Interview stats ─────────────────────────────────────────────────────────
  const avgInterviewScore = interviews.length > 0
    ? Math.round(interviews.reduce((s, r) => s + r.score, 0) / interviews.length)
    : 0;
  const interviewLabel = getInterviewLabel(avgInterviewScore);

  // Overall readiness = 60% question progress + 40% interview score
  const overallReadiness = interviews.length > 0
    ? Math.round(qPct * 0.6 + avgInterviewScore * 0.4)
    : qPct;
  const readinessInfo = getReadinessLabel(overallReadiness);

  // Recent interviews (last 5)
  const recentInterviews = interviews.slice(0, 5);

  // Interview topic breakdown
  const interviewTopicMap: Record<string, { total: number; sumScore: number }> = {};
  for (const r of interviews) {
    if (!interviewTopicMap[r.topic]) interviewTopicMap[r.topic] = { total: 0, sumScore: 0 };
    interviewTopicMap[r.topic].total++;
    interviewTopicMap[r.topic].sumScore += r.score;
  }
  const interviewTopicStats = Object.entries(interviewTopicMap).map(([topic, { total, sumScore }]) => ({
    topic,
    count: total,
    avg: Math.round(sumScore / total),
  }));

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <title>Performance — PrepAI</title>

      <div className="mb-6">
        <h1 className="text-xl font-bold text-foreground font-heading">Performance Analysis</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Tracks your question checklist progress and mock interview scores</p>
      </div>

      {/* Overall readiness hero */}
      <div className="rounded-2xl border border-[#1E1E3A] bg-gradient-to-br from-[#0D0D14] to-[#0A0A0F] p-6 mb-6 flex items-center gap-6 flex-wrap">
        <div className="relative shrink-0">
          <ScoreRing pct={overallReadiness} color="#6366F1" size={100} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-foreground font-heading">{overallReadiness}%</span>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${readinessInfo.bg} ${readinessInfo.color}`}>
              {readinessInfo.label}
            </span>
          </div>
          <h2 className="text-xl font-bold text-foreground font-heading mt-2">Overall Readiness Score</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Based on {doneQ} questions solved and {interviews.length} mock interview{interviews.length !== 1 ? 's' : ''} taken.
          </p>
          {interviews.length === 0 && (
            <div className="flex items-center gap-1.5 mt-2 text-xs text-amber-400">
              <AlertCircle size={12} />
              Take a mock interview to improve your readiness score
            </div>
          )}
        </div>

        {/* Quick stats */}
        <div className="flex gap-4 shrink-0 flex-wrap">
          {[
            { label: 'Questions Solved', value: doneQ, icon: CheckCircle2, color: 'text-emerald-400' },
            { label: 'Interviews Taken', value: interviews.length, icon: Brain, color: 'text-primary' },
            { label: 'Avg Interview Score', value: interviews.length > 0 ? `${avgInterviewScore}/100` : '—', icon: Star, color: 'text-amber-400' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="text-center">
              <Icon size={16} className={`${color} mx-auto mb-1`} />
              <p className={`text-lg font-bold font-heading ${color}`}>{value}</p>
              <p className="text-[11px] text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Question progress */}
        <div className="rounded-2xl border border-[#1E1E3A] bg-[#0D0D14] p-5">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 size={16} className="text-emerald-400" />
            <h3 className="text-sm font-semibold text-foreground">Question Progress</h3>
            <span className="ml-auto text-xs text-muted-foreground">{doneQ}/{totalQ}</span>
          </div>

          {/* Difficulty bars */}
          <div className="space-y-3 mb-4">
            {[
              { label: 'Easy', done: easyDone, total: easyTotal, color: '#10B981' },
              { label: 'Medium', done: medDone, total: medTotal, color: '#F59E0B' },
              { label: 'Hard', done: hardDone, total: hardTotal, color: '#EF4444' },
            ].map(({ label, done, total, color }) => {
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              return (
                <div key={label}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-muted-foreground">{label}</span>
                    <span className="text-xs text-muted-foreground">{done}/{total}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#1E1E3A] overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' as const }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Topic breakdown */}
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">By Topic</h4>
          <div className="space-y-2">
            {topicStats.map(({ topic, done, total, pct }) => (
              <div key={topic} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-28 truncate shrink-0">{topic}</span>
                <div className="flex-1 h-1.5 rounded-full bg-[#1E1E3A] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' as const }}
                  />
                </div>
                <span className="text-xs text-muted-foreground w-12 text-right shrink-0">{done}/{total}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Mock interview performance */}
        <div className="rounded-2xl border border-[#1E1E3A] bg-[#0D0D14] p-5">
          <div className="flex items-center gap-2 mb-4">
            <Brain size={16} className="text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Mock Interview Performance</h3>
          </div>

          {interviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Brain size={32} className="text-muted-foreground/20 mb-3" />
              <p className="text-sm text-muted-foreground">No interviews taken yet</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Go to Mock Interview to start practicing</p>
            </div>
          ) : (
            <>
              {/* Score summary */}
              <div className="flex items-center gap-4 mb-4 p-3 rounded-xl bg-white/[0.02] border border-[#1E1E3A]">
                <div className="relative shrink-0">
                  <ScoreRing pct={avgInterviewScore} color="#6366F1" size={64} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold text-foreground">{avgInterviewScore}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{interviewLabel.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{interviewLabel.tip}</p>
                </div>
              </div>

              {/* Topic scores */}
              {interviewTopicStats.length > 0 && (
                <div className="space-y-2 mb-4">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">By Topic</h4>
                  {interviewTopicStats.map(({ topic, count, avg }) => (
                    <div key={topic} className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-28 truncate shrink-0">{topic}</span>
                      <div className="flex-1 h-1.5 rounded-full bg-[#1E1E3A] overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-accent"
                          initial={{ width: 0 }}
                          animate={{ width: `${avg}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' as const }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground w-16 text-right shrink-0">{avg}/100 ({count}x)</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Recent interviews */}
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">Recent Sessions</h4>
              <div className="space-y-1.5">
                {recentInterviews.map((r) => {
                  const scoreColor = r.score >= 80 ? 'text-emerald-400' : r.score >= 60 ? 'text-primary' : r.score >= 40 ? 'text-amber-400' : 'text-red-400';
                  return (
                    <div key={r.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-white/[0.02] border border-[#1E1E3A]">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground truncate">{r.company} · {r.topic}</p>
                        <p className="text-[11px] text-muted-foreground/60">{r.difficulty} · {new Date(r.date).toLocaleDateString()}</p>
                      </div>
                      <span className={`text-sm font-bold ${scoreColor}`}>{r.score}/100</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Company readiness */}
      <div className="rounded-2xl border border-[#1E1E3A] bg-[#0D0D14] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Target size={16} className="text-secondary" />
          <h3 className="text-sm font-semibold text-foreground">Company Readiness</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {companyStats.map((c) => {
            const info = getReadinessLabel(c.pct);
            return (
              <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl border border-[#1E1E3A] bg-white/[0.02]">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0"
                  style={{ backgroundColor: c.color + '22', border: `1px solid ${c.color}44` }}
                >
                  <span style={{ color: c.color }}>{c.name[0]}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-foreground">{c.name}</span>
                    <span className={`text-[11px] font-bold ${info.color}`}>{c.pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#1E1E3A] overflow-hidden">
                    <motion.div
                      className="h-full rounded-full transition-all"
                      style={{ backgroundColor: c.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${c.pct}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' as const }}
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground/60 mt-0.5">{c.done}/{c.total} solved · {info.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Tips */}
      <div className="mt-6 rounded-2xl border border-primary/15 bg-primary/5 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Zap size={16} className="text-primary" />
          <h3 className="text-sm font-semibold text-foreground">AI Recommendations</h3>
        </div>
        <div className="space-y-2">
          {qPct < 30 && (
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <AlertCircle size={14} className="text-amber-400 mt-0.5 shrink-0" />
              Start with Easy questions to build momentum. Aim to solve 2-3 problems daily.
            </div>
          )}
          {hardDone === 0 && hardTotal > 0 && (
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <AlertCircle size={14} className="text-red-400 mt-0.5 shrink-0" />
              You haven't attempted any Hard questions yet. Try at least 1-2 to challenge yourself.
            </div>
          )}
          {interviews.length === 0 && (
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <Brain size={14} className="text-primary mt-0.5 shrink-0" />
              Take your first mock interview to get a complete readiness score and personalized feedback.
            </div>
          )}
          {avgInterviewScore > 0 && avgInterviewScore < 60 && (
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <Brain size={14} className="text-primary mt-0.5 shrink-0" />
              Your interview score needs improvement. Practice explaining your reasoning out loud and discuss trade-offs.
            </div>
          )}
          {qPct >= 50 && interviews.length >= 3 && avgInterviewScore >= 70 && (
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <Award size={14} className="text-emerald-400 mt-0.5 shrink-0" />
              Great progress! You're on track. Focus on Hard questions and system design to reach the next level.
            </div>
          )}
          {qPct >= 30 && qPct < 60 && (
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <TrendingUp size={14} className="text-secondary mt-0.5 shrink-0" />
              Good progress on questions. Prioritize Medium difficulty problems for the best ROI in interviews.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
