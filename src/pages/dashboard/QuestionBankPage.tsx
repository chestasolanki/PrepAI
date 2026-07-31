import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Search,
  Filter,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Star,
  TrendingUp,
  Target,
} from 'lucide-react';
import {
  getAllQuestions,
  getAllCompanies,
  getCompletedQuestions,
  toggleQuestion,
  type Question,
  type Company,
} from '@/lib/store';

const DIFFICULTY_COLORS = {
  Easy: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  Medium: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  Hard: 'text-red-400 bg-red-400/10 border-red-400/20',
};

const PLATFORM_COLORS: Record<string, string> = {
  LeetCode: 'text-orange-400',
  GFG: 'text-green-400',
  HackerRank: 'text-emerald-400',
  Other: 'text-muted-foreground',
};

function FrequencyStars({ count }: { count?: number }) {
  const n = count ?? 0;
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={10}
          className={i <= n ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/20'}
        />
      ))}
    </div>
  );
}

interface CompanyAccordionProps {
  company: Company;
  questions: Question[];
  completed: Set<string>;
  onToggle: (id: string) => void;
  defaultOpen?: boolean;
}

function CompanyAccordion({ company, questions, completed, onToggle, defaultOpen }: CompanyAccordionProps) {
  const [open, setOpen] = useState(defaultOpen ?? false);
  const [filter, setFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard' | 'Pending' | 'Done'>('All');

  const doneCount = questions.filter((q) => completed.has(q.id)).length;
  const pct = questions.length > 0 ? Math.round((doneCount / questions.length) * 100) : 0;

  const filtered = questions.filter((q) => {
    if (filter === 'Pending') return !completed.has(q.id);
    if (filter === 'Done') return completed.has(q.id);
    if (filter === 'All') return true;
    return q.difficulty === filter;
  });

  return (
    <div className="rounded-2xl border border-[#1E1E3A] bg-[#0D0D14] overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors"
      >
        {/* Company color dot */}
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0"
          style={{ backgroundColor: company.color + '22', border: `1px solid ${company.color}44` }}
        >
          <span style={{ color: company.color }}>{company.name[0]}</span>
        </div>

        <div className="flex-1 text-left min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-foreground">{company.name}</p>
            {company.isCustom && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/10 border border-accent/20 text-accent font-semibold">Custom</span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1">
            <div className="flex-1 max-w-[120px] h-1.5 rounded-full bg-[#1E1E3A] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, backgroundColor: company.color }}
              />
            </div>
            <span className="text-xs text-muted-foreground">{doneCount}/{questions.length} done</span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span
            className="text-xs font-bold px-2 py-1 rounded-lg"
            style={{ color: company.color, backgroundColor: company.color + '15' }}
          >
            {pct}%
          </span>
          <ChevronRight
            size={16}
            className={`text-muted-foreground transition-transform duration-200 ${open ? 'rotate-90' : ''}`}
          />
        </div>
      </button>

      {/* Questions list */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' as const }}
            className="overflow-hidden"
          >
            {/* Filter tabs */}
            <div className="flex items-center gap-1.5 px-5 pb-3 border-t border-[#1E1E3A] pt-3 flex-wrap">
              {(['All', 'Easy', 'Medium', 'Hard', 'Pending', 'Done'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                    filter === f
                      ? 'bg-primary/10 border-primary/30 text-primary font-semibold'
                      : 'border-[#1E1E3A] text-muted-foreground hover:text-foreground hover:border-[#2E2E4A]'
                  }`}
                >
                  {f}
                </button>
              ))}
              <span className="ml-auto text-xs text-muted-foreground">{filtered.length} questions</span>
            </div>

            {/* Question rows */}
            <div className="divide-y divide-[#1E1E3A]">
              {filtered.length === 0 ? (
                <div className="px-5 py-6 text-center text-sm text-muted-foreground">No questions match this filter.</div>
              ) : (
                filtered.map((q, i) => {
                  const done = completed.has(q.id);
                  return (
                    <motion.div
                      key={q.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2, delay: i * 0.03 }}
                      className={`flex items-center gap-3 px-5 py-3 hover:bg-white/[0.02] transition-colors group ${done ? 'opacity-60' : ''}`}
                    >
                      {/* Checkbox */}
                      <button
                        onClick={() => onToggle(q.id)}
                        className="shrink-0 transition-transform hover:scale-110"
                        title={done ? 'Mark as pending' : 'Mark as done'}
                      >
                        {done ? (
                          <CheckCircle2 size={18} className="text-emerald-400" />
                        ) : (
                          <Circle size={18} className="text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
                        )}
                      </button>

                      {/* Title */}
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                          {q.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-muted-foreground/60">{q.topic}</span>
                          <FrequencyStars count={q.frequency} />
                        </div>
                      </div>

                      {/* Difficulty */}
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${DIFFICULTY_COLORS[q.difficulty]}`}>
                        {q.difficulty}
                      </span>

                      {/* Platform + link */}
                      <a
                        href={q.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className={`flex items-center gap-1 text-xs font-medium shrink-0 hover:underline transition-opacity ${PLATFORM_COLORS[q.platform]} opacity-70 hover:opacity-100`}
                      >
                        {q.platform}
                        <ExternalLink size={11} />
                      </a>
                    </motion.div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function QuestionBankPage() {
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('All');

  useEffect(() => {
    setCompleted(getCompletedQuestions());
  }, []);

  const handleToggle = useCallback((id: string) => {
    setCompleted(toggleQuestion(id));
  }, []);

  const allQuestions = getAllQuestions();
  const allCompanies = getAllCompanies();

  // Topics for filter
  const topics = ['All', ...Array.from(new Set(allQuestions.map((q) => q.topic))).sort()];

  // Filter questions by search + topic
  const filteredQuestions = allQuestions.filter((q) => {
    const matchSearch = !search || q.title.toLowerCase().includes(search.toLowerCase()) || q.topic.toLowerCase().includes(search.toLowerCase());
    const matchTopic = topicFilter === 'All' || q.topic === topicFilter;
    return matchSearch && matchTopic;
  });

  // Group by company
  const questionsByCompany = allCompanies.reduce<Record<string, Question[]>>((acc, c) => {
    acc[c.id] = filteredQuestions.filter((q) => q.company === c.id);
    return acc;
  }, {});

  const totalDone = allQuestions.filter((q) => completed.has(q.id)).length;
  const totalPct = allQuestions.length > 0 ? Math.round((totalDone / allQuestions.length) * 100) : 0;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <title>Question Bank — PrepAI</title>

      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-foreground font-heading">Question Bank</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Company-wise PYQs with direct links to solve on LeetCode / GFG</p>
        </div>

        {/* Overall progress */}
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-primary/5 border border-primary/15">
          <Target size={16} className="text-primary" />
          <div>
            <p className="text-xs text-muted-foreground">Overall Progress</p>
            <p className="text-sm font-bold text-foreground">{totalDone}/{allQuestions.length} <span className="text-primary">({totalPct}%)</span></p>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Total Questions', value: allQuestions.length, icon: BookOpen, color: 'text-primary' },
          { label: 'Completed', value: totalDone, icon: CheckCircle2, color: 'text-emerald-400' },
          { label: 'Remaining', value: allQuestions.length - totalDone, icon: TrendingUp, color: 'text-amber-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl border border-[#1E1E3A] bg-[#0D0D14] p-4">
            <div className="flex items-center gap-2 mb-1">
              <Icon size={14} className={color} />
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
            <p className={`text-2xl font-bold font-heading ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Search + filter */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
          <input
            type="search"
            placeholder="Search questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[#1E1E3A] bg-white/[0.03] pl-9 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none focus:border-primary/40 transition-all"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="rounded-xl border border-[#1E1E3A] bg-[#0D0D14] pl-8 pr-8 py-2.5 text-sm text-foreground outline-none focus:border-primary/40 transition-all appearance-none cursor-pointer"
          >
            {topics.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40 pointer-events-none" />
        </div>
      </div>

      {/* Company accordions */}
      <div className="flex flex-col gap-3">
        {allCompanies.map((company, i) => {
          const qs = questionsByCompany[company.id] ?? [];
          if (qs.length === 0 && (search || topicFilter !== 'All')) return null;
          return (
            <CompanyAccordion
              key={company.id}
              company={company}
              questions={qs}
              completed={completed}
              onToggle={handleToggle}
              defaultOpen={i === 0}
            />
          );
        })}
      </div>
    </div>
  );
}
