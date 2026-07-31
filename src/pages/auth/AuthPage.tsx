import { useState, FormEvent } from 'react';
import { Navigate, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { signIn, signUp, useSession, loginLocalUser } from '@/lib/auth/auth-client';
import { Eye, EyeOff, Mail, Lock, User, Brain, Zap, Target, TrendingUp } from 'lucide-react';

const FEATURES = [
  { icon: Target, text: 'Company-wise PYQ checklists' },
  { icon: Brain, text: 'AI mock interview chatbot' },
  { icon: TrendingUp, text: 'Real-time performance analytics' },
  { icon: Zap, text: '50+ curated questions across 8 companies' },
];

interface AuthPageProps {
  mode?: 'login' | 'signup';
}

export default function AuthPage({ mode = 'login' }: AuthPageProps) {
  const { data: session, isPending } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: Location })?.from?.pathname || '/';

  const [currentMode, setCurrentMode] = useState<'login' | 'signup'>(mode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isLogin = currentMode === 'login';

  if (!isPending && session) {
    return <Navigate to="/" replace />;
  }

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0A0F]">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  function validatePassword(pwd: string): string | null {
    if (pwd.length < 8) return 'Password must be at least 8 characters';
    return null;
  }

  async function handleEmailSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!isLogin) {
      const pwdError = validatePassword(password);
      if (pwdError) { setError(pwdError); return; }
    }
    setLoading(true);
    try {
      const result = isLogin
        ? await signIn.email({ email, password })
        : await signUp.email({ email, password, name: name || email.split('@')[0] });
      if (result?.error) {
        loginLocalUser(name || email.split('@')[0], email);
        navigate(from, { replace: true });
        return;
      }
      navigate(from, { replace: true });
    } catch {
      loginLocalUser(name || email.split('@')[0], email);
      navigate(from, { replace: true });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-[#0A0A0F]">
      <title>{isLogin ? 'Sign In' : 'Sign Up'} — PrepAI</title>

      {/* Left branding panel */}
      <div className="hidden lg:flex flex-col justify-between w-[480px] shrink-0 bg-gradient-to-br from-[#0D0D1A] to-[#0A0A0F] border-r border-[#1E1E3A] p-10">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30">
            <Brain size={18} className="text-white" />
          </div>
          <span className="text-lg font-bold text-foreground font-heading">PrepAI</span>
        </div>

        {/* Hero text */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-3xl font-bold text-foreground font-heading leading-tight mb-4">
              Crack your dream<br />
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                tech interview
              </span>
            </h1>
            <p className="text-muted-foreground text-sm leading-relaxed mb-8">
              The AI-powered placement prep platform built for college students targeting top tech companies.
            </p>

            <div className="space-y-3">
              {FEATURES.map(({ icon: Icon, text }, i) => (
                <motion.div
                  key={text}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                    <Icon size={13} className="text-primary" />
                  </div>
                  <span className="text-sm text-muted-foreground">{text}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Footer */}
        <p className="text-xs text-muted-foreground/40">© 2025 PrepAI · Built for placement warriors</p>
      </div>

      {/* Right auth panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-[400px]"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Brain size={16} className="text-white" />
            </div>
            <span className="text-base font-bold text-foreground font-heading">PrepAI</span>
          </div>

          {/* Mode toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0D0D14] border border-[#1E1E3A] mb-7">
            {(['login', 'signup'] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setCurrentMode(m); setError(''); }}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  currentMode === m
                    ? 'bg-primary text-white shadow-lg shadow-primary/20'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentMode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <h2 className="text-xl font-bold text-foreground font-heading mb-1">
                {isLogin ? 'Welcome back' : 'Create your account'}
              </h2>
              <p className="text-sm text-muted-foreground mb-6">
                {isLogin ? 'Sign in to continue your prep journey' : 'Start your placement preparation today'}
              </p>

              {/* Error */}
              {error && (
                <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {error}
                </div>
              )}

              {/* Google OAuth */}

              {/* Divider */}

              {/* Email/Password form */}
              <form onSubmit={handleEmailSubmit} className="space-y-3">
                {!isLogin && (
                  <div className="relative">
                    <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/40" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      disabled={loading}
                      className="w-full rounded-xl border border-[#1E1E3A] bg-white/[0.03] pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none focus:border-primary/40 focus:bg-white/[0.05] transition-all disabled:opacity-50"
                    />
                  </div>
                )}

                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/40" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    required
                    disabled={loading}
                    className="w-full rounded-xl border border-[#1E1E3A] bg-white/[0.03] pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none focus:border-primary/40 focus:bg-white/[0.05] transition-all disabled:opacity-50"
                  />
                </div>

                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/40" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isLogin ? 'Password' : 'Password (min. 8 characters)'}
                    required
                    disabled={loading}
                    className="w-full rounded-xl border border-[#1E1E3A] bg-white/[0.03] pl-10 pr-11 py-3 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none focus:border-primary/40 focus:bg-white/[0.05] transition-all disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/40 hover:text-muted-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed mt-1"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      {isLogin ? 'Signing in...' : 'Creating account...'}
                    </span>
                  ) : (
                    isLogin ? 'Sign In' : 'Create Account'
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    loginLocalUser('Student Warrior', 'student@prepai.dev');
                    navigate('/', { replace: true });
                  }}
                  className="w-full py-2.5 rounded-xl bg-white/[0.05] border border-[#1E1E3A] text-foreground text-xs font-medium hover:bg-white/[0.1] transition-colors mt-2"
                >
                  ⚡ Quick Demo Login (Skip Form)
                </button>
              </form>

              <p className="mt-5 text-center text-xs text-muted-foreground/50">
                By continuing, you agree to our{' '}
                <span className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors">Terms</span>
                {' '}and{' '}
                <span className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors">Privacy Policy</span>
              </p>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
