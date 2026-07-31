import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Brain,
  Send,
  RotateCcw,
  ChevronRight,
  Star,
  Clock,
  CheckCircle2,
  Zap,
  MessageSquare,
} from 'lucide-react';
import { InterviewEngine, InterviewConfig, Message, InterviewState } from '@/lib/interviewEngine';
import { saveInterviewResult } from '@/lib/store';
import ReactMarkdown from 'react-markdown';

type SetupStep = 'company' | 'topic' | 'difficulty' | 'ready';

const COMPANIES: InterviewConfig['company'][] = ['Google', 'Amazon', 'Microsoft', 'Meta', 'General'];
const TOPICS: InterviewConfig['topic'][] = ['DSA', 'System Design', 'Core Subjects', 'Behavioral', 'Mixed'];
const DIFFICULTIES: InterviewConfig['difficulty'][] = ['Easy', 'Medium', 'Hard'];
const ROLES: InterviewConfig['role'][] = ['SWE', 'SDE-1', 'Data Analyst', 'ML Engineer'];

const COMPANY_COLORS: Record<string, string> = {
  Google: 'border-blue-500/30 bg-blue-500/5 text-blue-400',
  Amazon: 'border-amber-500/30 bg-amber-500/5 text-amber-400',
  Microsoft: 'border-primary/30 bg-primary/5 text-primary',
  Meta: 'border-blue-600/30 bg-blue-600/5 text-blue-400',
  General: 'border-secondary/30 bg-secondary/5 text-secondary',
};

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-4">
      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 border border-primary/20 shrink-0">
        <Brain size={14} className="text-primary" />
      </div>
      <div className="flex items-center gap-1 px-4 py-3 rounded-2xl rounded-bl-sm bg-[#13131F] border border-[#1E1E3A]">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
    </div>
  );
}

function ChatMessage({ msg }: { msg: Message }) {
  const isInterviewer = msg.role === 'interviewer';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' as const }}
      className={`flex items-end gap-2 mb-4 ${isInterviewer ? '' : 'flex-row-reverse'}`}
    >
      {/* Avatar */}
      <div className={`flex items-center justify-center w-8 h-8 rounded-full shrink-0 ${
        isInterviewer
          ? 'bg-primary/10 border border-primary/20'
          : 'bg-gradient-to-br from-primary to-accent'
      }`}>
        {isInterviewer
          ? <Brain size={14} className="text-primary" />
          : <span className="text-white text-xs font-bold">You</span>
        }
      </div>

      <div className={`max-w-[75%] space-y-2 ${isInterviewer ? '' : 'items-end flex flex-col'}`}>
        {/* Bubble */}
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isInterviewer
            ? 'bg-[#13131F] border border-[#1E1E3A] text-foreground rounded-bl-sm'
            : 'bg-primary text-white rounded-br-sm'
        }`}>
          <div className="prose prose-sm prose-invert max-w-none [&>p]:mb-2 [&>p:last-child]:mb-0 [&>strong]:text-white [&>ul]:mt-1 [&>ul]:pl-4">
            <ReactMarkdown>{msg.content}</ReactMarkdown>
          </div>
        </div>

        {/* Feedback box */}
        {msg.feedback && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="w-full rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3"
          >
            <div className="flex items-center gap-1.5 mb-1.5">
              <CheckCircle2 size={12} className="text-emerald-400" />
              <span className="text-xs font-semibold text-emerald-400">AI Feedback</span>
              {msg.score !== undefined && (
                <span className="ml-auto text-xs font-bold text-foreground">{msg.score}/100</span>
              )}
            </div>
            <div className="text-xs text-muted-foreground prose prose-sm prose-invert max-w-none [&>p]:mb-1 [&>p:last-child]:mb-0 [&>strong]:text-foreground">
              <ReactMarkdown>{msg.feedback}</ReactMarkdown>
            </div>
          </motion.div>
        )}

        <span className="text-[10px] text-muted-foreground/40 px-1">
          {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </motion.div>
  );
}

export default function MockInterviewPage() {
  const [setupStep, setSetupStep] = useState<SetupStep>('company');
  const [config, setConfig] = useState<Partial<InterviewConfig>>({ role: 'SWE' });
  const [engine, setEngine] = useState<InterviewEngine | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [state, setState] = useState<InterviewState>({
    phase: 'intro',
    questionIndex: 0,
    totalQuestions: 5,
    score: 0,
    answeredCount: 0,
  });
  const [started, setStarted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (started && state.phase !== 'done') {
      timerRef.current = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [started, state.phase]);

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const addMessage = useCallback((role: Message['role'], content: string, feedback?: string, score?: number) => {
    const msg: Message = { id: Date.now().toString(), role, content, timestamp: new Date(), feedback, score };
    setMessages((prev) => [...prev, msg]);
    return msg;
  }, []);

  const simulateTyping = useCallback((content: string, feedback?: string, score?: number, delay = 800) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      addMessage('interviewer', content, feedback, score);
    }, delay);
  }, [addMessage]);

  function startInterview() {
    const fullConfig = config as InterviewConfig;
    const eng = new InterviewEngine(fullConfig);
    setEngine(eng);
    setStarted(true);
    setState((s) => ({ ...s, totalQuestions: eng.getTotalQuestions(), phase: 'intro' }));

    // Intro message
    const intro = eng.getIntroMessage();
    addMessage('interviewer', intro);

    // Warmup question after delay
    setTimeout(() => {
      simulateTyping(eng.getWarmupQuestion(), undefined, undefined, 1200);
      setState((s) => ({ ...s, phase: 'warmup' }));
    }, 800);
  }

  function handleSend() {
    const trimmed = input.trim();
    if (!trimmed || !engine || isTyping) return;
    setInput('');

    addMessage('candidate', trimmed);

    const { phase, questionIndex, score, answeredCount } = state;

    if (phase === 'warmup') {
      // Move to first technical question
      const q = engine.getQuestion(0);
      if (q) {
        simulateTyping(`Thanks for sharing! Let's dive into the technical portion.\n\n**Question 1 of ${engine.getTotalQuestions()}:**\n\n${q}`, undefined, undefined, 1000);
        setState((s) => ({ ...s, phase: 'technical', questionIndex: 0 }));
      }
      return;
    }

    if (phase === 'technical' || phase === 'followup') {
      const { feedback, score: qScore, followUp } = engine.evaluateAnswer(trimmed, questionIndex);
      const newScore = score + qScore;
      const newAnswered = answeredCount + 1;

      setState((s) => ({ ...s, score: newScore, answeredCount: newAnswered }));

      const nextIndex = questionIndex + 1;
      const nextQ = engine.getQuestion(nextIndex);

      if (followUp && nextQ) {
        // Give feedback + follow-up, then next question
        simulateTyping(followUp, feedback, qScore, 1000);
        setTimeout(() => {
          simulateTyping(`**Question ${nextIndex + 1} of ${engine.getTotalQuestions()}:**\n\n${nextQ}`, undefined, undefined, 1200);
          setState((s) => ({ ...s, phase: 'technical', questionIndex: nextIndex }));
        }, 3500);
      } else if (nextQ) {
        // Feedback + next question
        simulateTyping(`**Question ${nextIndex + 1} of ${engine.getTotalQuestions()}:**\n\n${nextQ}`, feedback, qScore, 1000);
        setState((s) => ({ ...s, phase: 'technical', questionIndex: nextIndex }));
      } else {
        // Last question — behavioral wrap-up
        simulateTyping('Great work on the technical questions! Let\'s finish with a behavioral question.\n\nTell me about a challenging project you\'ve worked on and what you learned from it.', feedback, qScore, 1000);
        setState((s) => ({ ...s, phase: 'behavioral', questionIndex: nextIndex }));
      }
      return;
    }

    if (phase === 'behavioral') {
      const { feedback, score: qScore } = engine.evaluateAnswer(trimmed, -1);
      const newScore = score + qScore;
      const newAnswered = answeredCount + 1;
      const closing = engine.getClosingMessage(newScore, newAnswered);

      setState((s) => ({ ...s, score: newScore, answeredCount: newAnswered, phase: 'done' }));
      if (timerRef.current) clearInterval(timerRef.current);
      simulateTyping(closing, feedback, qScore, 1200);
      // Save result to store for performance tracking
      saveInterviewResult({
        company: config.company ?? 'General',
        topic: config.topic ?? 'Mixed',
        difficulty: config.difficulty ?? 'Medium',
        score: Math.round(newScore / newAnswered),
        totalQuestions: engine.getTotalQuestions(),
      });
      return;
    }

    if (phase === 'done') {
      simulateTyping('To start a new interview, click the **Restart** button above.', undefined, undefined, 600);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function resetInterview() {
    setStarted(false);
    setEngine(null);
    setMessages([]);
    setInput('');
    setIsTyping(false);
    setElapsedSeconds(0);
    setState({ phase: 'intro', questionIndex: 0, totalQuestions: 5, score: 0, answeredCount: 0 });
    setSetupStep('company');
    setConfig({ role: 'SWE' });
    if (timerRef.current) clearInterval(timerRef.current);
  }

  const avgScore = state.answeredCount > 0 ? Math.round(state.score / state.answeredCount) : 0;

  // ─── Setup Screen ────────────────────────────────────────────────────────────
  if (!started) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <title>Mock Interview — PrepAI</title>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 mb-4">
            <Brain size={28} className="text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground font-heading">AI Mock Interview</h1>
          <p className="text-sm text-muted-foreground mt-2">Configure your session and practice like it's the real thing</p>
        </div>

        {/* Progress steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {(['company', 'topic', 'difficulty', 'ready'] as SetupStep[]).map((step, i) => {
            const steps: SetupStep[] = ['company', 'topic', 'difficulty', 'ready'];
            const currentIdx = steps.indexOf(setupStep);
            const stepIdx = steps.indexOf(step);
            const done = stepIdx < currentIdx;
            const active = step === setupStep;
            return (
              <div key={step} className="flex items-center gap-2">
                <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-all ${
                  done ? 'bg-emerald-500 text-white' : active ? 'bg-primary text-white' : 'bg-[#1E1E3A] text-muted-foreground'
                }`}>
                  {done ? <CheckCircle2 size={14} /> : i + 1}
                </div>
                {i < 3 && <div className={`w-8 h-0.5 rounded-full ${done ? 'bg-emerald-500' : 'bg-[#1E1E3A]'}`} />}
              </div>
            );
          })}
        </div>

        <motion.div
          key={setupStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' as const }}
          className="rounded-2xl border border-[#1E1E3A] bg-card p-6"
        >
          {setupStep === 'company' && (
            <div>
              <h2 className="text-base font-semibold text-foreground font-heading mb-1">Choose Company</h2>
              <p className="text-sm text-muted-foreground mb-4">Questions will be tailored to this company's style</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {COMPANIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => { setConfig((prev) => ({ ...prev, company: c })); setSetupStep('topic'); }}
                    className={`p-3.5 rounded-xl border text-sm font-semibold transition-all hover:scale-[1.02] ${COMPANY_COLORS[c]}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {setupStep === 'topic' && (
            <div>
              <h2 className="text-base font-semibold text-foreground font-heading mb-1">Choose Topic</h2>
              <p className="text-sm text-muted-foreground mb-4">What area do you want to practice?</p>
              <div className="grid grid-cols-2 gap-3">
                {TOPICS.map((t) => (
                  <button
                    key={t}
                    onClick={() => { setConfig((prev) => ({ ...prev, topic: t })); setSetupStep('difficulty'); }}
                    className="p-3.5 rounded-xl border border-[#1E1E3A] bg-white/[0.02] text-sm font-semibold text-foreground hover:border-primary/30 hover:bg-primary/5 hover:text-primary transition-all text-left"
                  >
                    {t}
                    <p className="text-xs font-normal text-muted-foreground mt-0.5">
                      {t === 'DSA' && 'Data structures & algorithms'}
                      {t === 'System Design' && 'Architecture & scalability'}
                      {t === 'Core Subjects' && 'OS, DBMS, Networks'}
                      {t === 'Behavioral' && 'Soft skills & past experience'}
                      {t === 'Mixed' && 'All topics combined'}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {setupStep === 'difficulty' && (
            <div>
              <h2 className="text-base font-semibold text-foreground font-heading mb-1">Choose Difficulty</h2>
              <p className="text-sm text-muted-foreground mb-4">Select a level that challenges you</p>
              <div className="grid grid-cols-3 gap-3 mb-6">
                {DIFFICULTIES.map((d) => {
                  const colors: Record<string, string> = {
                    Easy: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400 hover:border-emerald-500/50',
                    Medium: 'border-amber-500/30 bg-amber-500/5 text-amber-400 hover:border-amber-500/50',
                    Hard: 'border-red-500/30 bg-red-500/5 text-red-400 hover:border-red-500/50',
                  };
                  return (
                    <button
                      key={d}
                      onClick={() => { setConfig((prev) => ({ ...prev, difficulty: d })); setSetupStep('ready'); }}
                      className={`p-3.5 rounded-xl border text-sm font-semibold transition-all ${colors[d]}`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">Role (optional)</p>
                <div className="flex flex-wrap gap-2">
                  {ROLES.map((r) => (
                    <button
                      key={r}
                      onClick={() => setConfig((prev) => ({ ...prev, role: r }))}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                        config.role === r
                          ? 'border-primary/30 bg-primary/10 text-primary'
                          : 'border-[#1E1E3A] text-muted-foreground hover:border-primary/20 hover:text-foreground'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {setupStep === 'ready' && (
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 mb-4">
                <Zap size={22} className="text-primary" />
              </div>
              <h2 className="text-lg font-bold text-foreground font-heading mb-2">Ready to Begin!</h2>
              <div className="flex flex-wrap justify-center gap-2 mb-6">
                {[config.company, config.role, config.topic, config.difficulty].map((v) => v && (
                  <span key={v} className="text-xs px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20 text-primary font-semibold">{v}</span>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3 mb-6 text-center">
                <div className="p-3 rounded-xl bg-white/[0.03] border border-[#1E1E3A]">
                  <MessageSquare size={16} className="text-primary mx-auto mb-1" />
                  <p className="text-sm font-bold text-foreground">5-6</p>
                  <p className="text-xs text-muted-foreground">Questions</p>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03] border border-[#1E1E3A]">
                  <Clock size={16} className="text-secondary mx-auto mb-1" />
                  <p className="text-sm font-bold text-foreground">~20 min</p>
                  <p className="text-xs text-muted-foreground">Duration</p>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03] border border-[#1E1E3A]">
                  <Star size={16} className="text-amber-400 mx-auto mb-1" />
                  <p className="text-sm font-bold text-foreground">Live</p>
                  <p className="text-xs text-muted-foreground">Feedback</p>
                </div>
              </div>
              <button
                onClick={startInterview}
                className="w-full py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
              >
                Start Interview <ChevronRight size={16} />
              </button>
              <button
                onClick={() => setSetupStep('company')}
                className="mt-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Change settings
              </button>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  // ─── Interview Screen ────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full">
      <title>Mock Interview — PrepAI</title>

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-[#1E1E3A] bg-[#0D0D14]/80 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 border border-primary/20">
            <Brain size={15} className="text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              {config.company} Mock Interview
            </p>
            <p className="text-xs text-muted-foreground">{config.topic} · {config.difficulty}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Timer */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.03] border border-[#1E1E3A]">
            <Clock size={12} className="text-muted-foreground" />
            <span className="text-xs font-mono text-foreground">{formatTime(elapsedSeconds)}</span>
          </div>

          {/* Score */}
          {state.answeredCount > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20">
              <Star size={12} className="text-primary" />
              <span className="text-xs font-bold text-primary">{avgScore}/100</span>
            </div>
          )}

          {/* Progress */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.03] border border-[#1E1E3A]">
            <span className="text-xs text-muted-foreground">
              Q {Math.min(state.questionIndex + 1, state.totalQuestions)}/{state.totalQuestions}
            </span>
          </div>

          {/* Status */}
          {state.phase === 'done' && (
            <span className="text-xs font-semibold px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              Complete
            </span>
          )}

          <button
            onClick={resetInterview}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E1E3A] text-xs text-muted-foreground hover:text-foreground hover:border-primary/20 transition-all"
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">Restart</span>
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-0.5 bg-[#1E1E3A] shrink-0">
        <motion.div
          className="h-full bg-gradient-to-r from-primary to-secondary"
          animate={{ width: `${(state.questionIndex / state.totalQuestions) * 100}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-1">
        <AnimatePresence>
          {messages.map((msg) => (
            <ChatMessage key={msg.id} msg={msg} />
          ))}
        </AnimatePresence>
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="shrink-0 border-t border-[#1E1E3A] bg-[#0D0D14]/80 backdrop-blur-sm p-4">
        {state.phase === 'done' ? (
          <div className="flex items-center justify-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 size={16} className="text-emerald-400" />
              Interview complete — Score: <span className="font-bold text-foreground">{avgScore}/100</span>
            </div>
            <button
              onClick={resetInterview}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              <RotateCcw size={14} />
              New Interview
            </button>
          </div>
        ) : (
          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isTyping ? 'Interviewer is typing...' : 'Type your answer... (Enter to send, Shift+Enter for new line)'}
                disabled={isTyping}
                rows={1}
                className="w-full resize-none rounded-xl border border-[#1E1E3A] bg-white/[0.03] px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none focus:border-primary/40 transition-all disabled:opacity-50 max-h-32 overflow-y-auto"
                style={{ minHeight: '48px' }}
                onInput={(e) => {
                  const el = e.currentTarget;
                  el.style.height = 'auto';
                  el.style.height = Math.min(el.scrollHeight, 128) + 'px';
                }}
              />
            </div>
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="flex items-center justify-center w-11 h-11 rounded-xl bg-primary text-white hover:bg-primary/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0 shadow-lg shadow-primary/20"
            >
              <Send size={16} />
            </button>
          </div>
        )}

        {!isTyping && state.phase !== 'done' && (
          <p className="text-[10px] text-muted-foreground/40 mt-2 text-center">
            Think out loud · Explain your reasoning · Discuss trade-offs
          </p>
        )}
      </div>
    </div>
  );
}
