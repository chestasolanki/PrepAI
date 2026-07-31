import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Building2,
  Plus,
  X,
  CheckCircle2,
  Target,
  Trash2,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Link,
} from 'lucide-react';
import {
  getAllCompanies,
  getAllQuestions,
  getCompletedQuestions,
  addCustomCompany,
  removeCustomCompany,
  addCustomQuestion,
  type Company,
  type Question,
} from '@/lib/store';

const DIFFICULTY_COLORS = {
  Easy: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  Medium: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  Hard: 'text-red-400 bg-red-400/10 border-red-400/20',
};

const PRESET_COLORS = [
  '#6366F1', '#06B6D4', '#8B5CF6', '#EC4899', '#F59E0B',
  '#10B981', '#EF4444', '#3B82F6', '#F97316', '#14B8A6',
];

// ─── Add Company Modal ─────────────────────────────────────────────────────────

interface AddCompanyModalProps {
  onClose: () => void;
  onAdd: (company: Omit<Company, 'id' | 'isCustom'>) => void;
}

function AddCompanyModal({ onClose, onAdd }: AddCompanyModalProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [role, setRole] = useState('');
  const [roles, setRoles] = useState<string[]>([]);
  const [error, setError] = useState('');

  function addRole() {
    const trimmed = role.trim();
    if (trimmed && !roles.includes(trimmed)) {
      setRoles([...roles, trimmed]);
      setRole('');
    }
  }

  function handleSubmit() {
    if (!name.trim()) { setError('Company name is required.'); return; }
    onAdd({ name: name.trim(), color, roles: roles.length > 0 ? roles : ['SWE'] });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-md rounded-2xl border border-[#1E1E3A] bg-[#0D0D14] shadow-2xl shadow-black/60 overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1E1E3A]">
          <div className="flex items-center gap-2">
            <Building2 size={16} className="text-primary" />
            <h2 className="text-sm font-semibold text-foreground">Add Company</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Name */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Company Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setError(''); }}
              placeholder="e.g. Razorpay, Swiggy, Zomato..."
              className="w-full rounded-xl border border-[#1E1E3A] bg-white/[0.03] px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none focus:border-primary/40 transition-all"
            />
            {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
          </div>

          {/* Color */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Brand Color</label>
            <div className="flex items-center gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-lg transition-all ${color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0D0D14] scale-110' : 'hover:scale-105'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-7 h-7 rounded-lg cursor-pointer border border-[#1E1E3A] bg-transparent"
                title="Custom color"
              />
            </div>
          </div>

          {/* Roles */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Roles (optional)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addRole()}
                placeholder="e.g. SDE-1, Backend Engineer..."
                className="flex-1 rounded-xl border border-[#1E1E3A] bg-white/[0.03] px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none focus:border-primary/40 transition-all"
              />
              <button
                onClick={addRole}
                className="px-3 py-2 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm hover:bg-primary/20 transition-colors"
              >
                Add
              </button>
            </div>
            {roles.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {roles.map((r) => (
                  <span key={r} className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-white/[0.04] border border-[#1E1E3A] text-foreground">
                    {r}
                    <button onClick={() => setRoles(roles.filter((x) => x !== r))} className="text-muted-foreground hover:text-red-400 transition-colors">
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Preview */}
          <div className="rounded-xl border border-[#1E1E3A] p-3 flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
              style={{ backgroundColor: color + '22', border: `1px solid ${color}44` }}
            >
              <span style={{ color }}>{name ? name[0].toUpperCase() : '?'}</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{name || 'Company Name'}</p>
              <p className="text-xs text-muted-foreground">{roles.join(', ') || 'SWE'}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-2 px-5 pb-5">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-[#1E1E3A] text-sm text-muted-foreground hover:text-foreground hover:border-[#2E2E4A] transition-all">
            Cancel
          </button>
          <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20">
            Add Company
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Add Question Modal ────────────────────────────────────────────────────────

interface AddQuestionModalProps {
  companyId: string;
  companyName: string;
  onClose: () => void;
  onAdd: () => void;
}

function AddQuestionModal({ companyId, companyName, onClose, onAdd }: AddQuestionModalProps) {
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<Question['difficulty']>('Medium');
  const [link, setLink] = useState('');
  const [platform, setPlatform] = useState<Question['platform']>('LeetCode');
  const [error, setError] = useState('');

  function handleSubmit() {
    if (!title.trim()) { setError('Question title is required.'); return; }
    if (!link.trim()) { setError('Problem link is required.'); return; }
    addCustomQuestion({
      title: title.trim(),
      topic: topic.trim() || 'General',
      difficulty,
      company: companyId,
      link: link.trim(),
      platform,
      frequency: 3,
    });
    onAdd();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-md rounded-2xl border border-[#1E1E3A] bg-[#0D0D14] shadow-2xl shadow-black/60 overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1E1E3A]">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Add Question</h2>
            <p className="text-xs text-muted-foreground">{companyName}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Question Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => { setTitle(e.target.value); setError(''); }}
              placeholder="e.g. Two Sum, Binary Search..."
              className="w-full rounded-xl border border-[#1E1E3A] bg-white/[0.03] px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none focus:border-primary/40 transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Topic</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Arrays, DP..."
                className="w-full rounded-xl border border-[#1E1E3A] bg-white/[0.03] px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none focus:border-primary/40 transition-all"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Question['difficulty'])}
                className="w-full rounded-xl border border-[#1E1E3A] bg-[#0D0D14] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary/40 transition-all"
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Platform</label>
            <div className="flex gap-2">
              {(['LeetCode', 'GFG', 'HackerRank', 'Other'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPlatform(p)}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    platform === p
                      ? 'bg-primary/10 border-primary/30 text-primary'
                      : 'border-[#1E1E3A] text-muted-foreground hover:border-[#2E2E4A]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Problem Link *</label>
            <div className="relative">
              <Link className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
              <input
                type="url"
                value={link}
                onChange={(e) => { setLink(e.target.value); setError(''); }}
                placeholder="https://leetcode.com/problems/..."
                className="w-full rounded-xl border border-[#1E1E3A] bg-white/[0.03] pl-9 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none focus:border-primary/40 transition-all"
              />
            </div>
            {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
          </div>
        </div>

        <div className="flex gap-2 px-5 pb-5">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-[#1E1E3A] text-sm text-muted-foreground hover:text-foreground transition-all">
            Cancel
          </button>
          <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
            Add Question
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Company Card ──────────────────────────────────────────────────────────────

interface CompanyCardProps {
  company: Company;
  questions: Question[];
  completed: Set<string>;
  onSelect: () => void;
  onDelete?: () => void;
  isSelected: boolean;
}

function CompanyCard({ company, questions, completed, onSelect, onDelete, isSelected }: CompanyCardProps) {
  const done = questions.filter((q) => completed.has(q.id)).length;
  const pct = questions.length > 0 ? Math.round((done / questions.length) * 100) : 0;
  const easy = questions.filter((q) => q.difficulty === 'Easy').length;
  const medium = questions.filter((q) => q.difficulty === 'Medium').length;
  const hard = questions.filter((q) => q.difficulty === 'Hard').length;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative rounded-2xl border cursor-pointer transition-all duration-200 overflow-hidden ${
        isSelected
          ? 'border-primary/40 bg-primary/5 shadow-lg shadow-primary/10'
          : 'border-[#1E1E3A] bg-[#0D0D14] hover:border-[#2E2E4A] hover:bg-white/[0.02]'
      }`}
      onClick={onSelect}
    >
      {/* Top color bar */}
      <div className="h-1 w-full" style={{ backgroundColor: company.color }} />

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0"
              style={{ backgroundColor: company.color + '22', border: `1px solid ${company.color}44` }}
            >
              <span style={{ color: company.color }}>{company.name[0]}</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{company.name}</p>
              {company.isCustom && (
                <span className="text-[10px] text-accent font-semibold">Custom</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1">
            {onDelete && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(); }}
                className="p-1.5 rounded-lg text-muted-foreground/40 hover:text-red-400 hover:bg-red-500/5 transition-colors"
              >
                <Trash2 size={13} />
              </button>
            )}
            <ChevronRight size={14} className={`text-muted-foreground transition-transform ${isSelected ? 'rotate-90 text-primary' : ''}`} />
          </div>
        </div>

        {/* Progress */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">{done}/{questions.length} solved</span>
            <span className="text-xs font-bold" style={{ color: company.color }}>{pct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-[#1E1E3A] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, backgroundColor: company.color }}
            />
          </div>
        </div>

        {/* Difficulty breakdown */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] px-1.5 py-0.5 rounded bg-emerald-400/10 text-emerald-400 font-semibold">{easy}E</span>
          <span className="text-[11px] px-1.5 py-0.5 rounded bg-amber-400/10 text-amber-400 font-semibold">{medium}M</span>
          <span className="text-[11px] px-1.5 py-0.5 rounded bg-red-400/10 text-red-400 font-semibold">{hard}H</span>
          <span className="ml-auto text-[11px] text-muted-foreground/50">{company.roles.slice(0, 2).join(', ')}</span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function CompaniesPage() {
  const [companies, setCompanies] = useState(getAllCompanies());
  const [allQuestions, setAllQuestions] = useState(getAllQuestions());
  const [completed, setCompleted] = useState(getCompletedQuestions());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAddCompany, setShowAddCompany] = useState(false);
  const [addQuestionFor, setAddQuestionFor] = useState<{ id: string; name: string } | null>(null);

  function refresh() {
    setCompanies(getAllCompanies());
    setAllQuestions(getAllQuestions());
    setCompleted(getCompletedQuestions());
  }

  const selectedCompany = companies.find((c) => c.id === selectedId);
  const selectedQuestions = selectedCompany ? allQuestions.filter((q) => q.company === selectedId) : [];

  function handleAddCompany(data: Omit<Company, 'id' | 'isCustom'>) {
    addCustomCompany(data);
    refresh();
  }

  function handleDeleteCompany(id: string) {
    removeCustomCompany(id);
    if (selectedId === id) setSelectedId(null);
    refresh();
  }

  return (
    <div className="flex h-full overflow-hidden">
      <title>Companies — PrepAI</title>

      {/* Left: company grid */}
      <div className="flex flex-col w-full lg:w-[420px] shrink-0 border-r border-[#1E1E3A] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-[#0A0A0F]/90 backdrop-blur-sm px-5 py-4 border-b border-[#1E1E3A]">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-base font-bold text-foreground font-heading">Companies</h1>
              <p className="text-xs text-muted-foreground">{companies.length} companies tracked</p>
            </div>
            <button
              onClick={() => setShowAddCompany(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
            >
              <Plus size={14} />
              Add Company
            </button>
          </div>
        </div>

        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
          {companies.map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
              questions={allQuestions.filter((q) => q.company === company.id)}
              completed={completed}
              onSelect={() => setSelectedId(selectedId === company.id ? null : company.id)}
              onDelete={company.isCustom ? () => handleDeleteCompany(company.id) : undefined}
              isSelected={selectedId === company.id}
            />
          ))}
        </div>
      </div>

      {/* Right: detail panel */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {selectedCompany ? (
            <motion.div
              key={selectedId}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.25 }}
              className="p-6"
            >
              {/* Company header */}
              <div className="flex items-start justify-between mb-6 gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg"
                    style={{ backgroundColor: selectedCompany.color + '22', border: `1px solid ${selectedCompany.color}44` }}
                  >
                    <span style={{ color: selectedCompany.color }}>{selectedCompany.name[0]}</span>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground font-heading">{selectedCompany.name}</h2>
                    <p className="text-xs text-muted-foreground">{selectedCompany.roles.join(' · ')}</p>
                  </div>
                </div>
                {selectedCompany.isCustom && (
                  <button
                    onClick={() => setAddQuestionFor({ id: selectedCompany.id, name: selectedCompany.name })}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-semibold hover:bg-primary/20 transition-colors"
                  >
                    <Plus size={13} />
                    Add Question
                  </button>
                )}
              </div>

              {/* Stats */}
              {(() => {
                const done = selectedQuestions.filter((q) => completed.has(q.id)).length;
                const pct = selectedQuestions.length > 0 ? Math.round((done / selectedQuestions.length) * 100) : 0;
                return (
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    {[
                      { label: 'Total', value: selectedQuestions.length, color: 'text-foreground' },
                      { label: 'Solved', value: done, color: 'text-emerald-400' },
                      { label: 'Progress', value: `${pct}%`, color: 'text-primary' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="rounded-xl border border-[#1E1E3A] bg-[#0D0D14] p-3 text-center">
                        <p className={`text-xl font-bold font-heading ${color}`}>{value}</p>
                        <p className="text-xs text-muted-foreground">{label}</p>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* Questions list */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Previous Year Questions</h3>
                {selectedQuestions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#1E1E3A] p-8 text-center">
                    <Sparkles size={24} className="text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No questions yet.</p>
                    {selectedCompany.isCustom && (
                      <button
                        onClick={() => setAddQuestionFor({ id: selectedCompany.id, name: selectedCompany.name })}
                        className="mt-3 text-xs text-primary hover:underline"
                      >
                        Add the first question
                      </button>
                    )}
                  </div>
                ) : (
                  selectedQuestions.map((q) => {
                    const done = completed.has(q.id);
                    return (
                      <div
                        key={q.id}
                        className={`flex items-center gap-3 p-3.5 rounded-xl border transition-colors ${
                          done ? 'border-emerald-500/10 bg-emerald-500/[0.03]' : 'border-[#1E1E3A] bg-[#0D0D14] hover:bg-white/[0.02]'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                        ) : (
                          <Target size={16} className="text-muted-foreground/40 shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium truncate ${done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{q.title}</p>
                          <p className="text-xs text-muted-foreground/60">{q.topic}</p>
                        </div>
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${DIFFICULTY_COLORS[q.difficulty]}`}>
                          {q.difficulty}
                        </span>
                        <a
                          href={q.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors shrink-0"
                        >
                          Solve <ExternalLink size={11} />
                        </a>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-full p-8 text-center"
            >
              <Building2 size={40} className="text-muted-foreground/20 mb-3" />
              <p className="text-sm font-semibold text-muted-foreground">Select a company</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Click any company card to see its questions and prep guide</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showAddCompany && (
          <AddCompanyModal
            onClose={() => setShowAddCompany(false)}
            onAdd={handleAddCompany}
          />
        )}
        {addQuestionFor && (
          <AddQuestionModal
            companyId={addQuestionFor.id}
            companyName={addQuestionFor.name}
            onClose={() => setAddQuestionFor(null)}
            onAdd={refresh}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
