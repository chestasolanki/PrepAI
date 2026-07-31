import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Zap, Sparkles, Brain, Target, TrendingUp } from 'lucide-react';
import { signIn, useSession } from '@/lib/auth/auth-client';

export default function LoginPage() {
  const { data: session, isPending } = useSession();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isPending && session) {
    return <Navigate to={from} replace />;
  }

  async function handleGoogleSignIn() {
    setError('');
    setLoading(true);
    try {
      await signIn.social({ provider: 'google', callbackURL: window.location.origin + from });
    } catch {
      setError('Failed to sign in with Google. Please try again.');
      setLoading(false);
    }
  }

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0A0F]">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex overflow-hidden">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 bg-gradient-to-br from-[#0D0D14] to-[#0A0A0F] border-r border-[#1E1E3A]">
        {/* Grid bg */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(#6366F1 1px, transparent 1px), linear-gradient(90deg, #6366F1 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        {/* Glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 border border-primary/30">
            <Zap size={20} className="text-primary" />
          </div>
          <span className="text-2xl font-bold text-foreground font-heading tracking-tight">
            Prep<span className="text-primary">AI</span>
          </span>
        </div>

        {/* Hero text */}
        <div className="relative space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' as const }}
          >
            <h1 className="text-4xl font-bold text-foreground font-heading leading-tight">
              Your AI-Powered<br />
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Placement Coach
              </span>
            </h1>
            <p className="mt-4 text-muted-foreground text-lg leading-relaxed">
              Practice with real company questions, take AI mock interviews, and track your readiness — all in one place.
            </p>
          </motion.div>

          {/* Feature pills */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' as const }}
            className="flex flex-col gap-3"
          >
            {[
              { icon: Brain, label: 'AI Mock Interviews', desc: 'Realistic interview simulation' },
              { icon: Target, label: 'Company PYQs', desc: 'Google, Amazon, Microsoft & more' },
              { icon: TrendingUp, label: 'Readiness Score', desc: 'Track your interview readiness' },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-[#1E1E3A]">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 shrink-0">
                  <Icon size={16} className="text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Bottom stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' as const }}
          className="relative flex items-center gap-8"
        >
          {[
            { value: '10,000+', label: 'Students' },
            { value: '500+', label: 'PYQs' },
            { value: '95%', label: 'Placement Rate' },
          ].map(({ value, label }) => (
            <div key={label}>
              <p className="text-xl font-bold text-foreground font-heading">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Right panel — sign in */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' as const }}
          className="w-full max-w-sm"
        >
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2.5 mb-8 justify-center">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary/10 border border-primary/30">
              <Zap size={18} className="text-primary" />
            </div>
            <span className="text-xl font-bold text-foreground font-heading">
              Prep<span className="text-primary">AI</span>
            </span>
          </div>

          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Sparkles size={12} className="text-primary" />
              <span className="text-xs font-semibold text-primary">Free to get started</span>
            </div>
            <h2 className="text-2xl font-bold text-foreground font-heading">Welcome to PrepAI</h2>
            <p className="text-sm text-muted-foreground mt-2">Sign in to start your placement journey</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          {/* Google Sign In */}
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3.5 px-5 rounded-xl bg-white text-gray-800 font-semibold text-sm hover:bg-gray-50 transition-all shadow-lg shadow-black/20 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="w-5 h-5 rounded-full border-2 border-gray-400 border-t-transparent animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            )}
            <span>{loading ? 'Redirecting...' : 'Continue with Google'}</span>
          </button>

          <p className="mt-6 text-center text-xs text-muted-foreground/60">
            By signing in, you agree to our{' '}
            <span className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors">Terms of Service</span>
            {' '}and{' '}
            <span className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors">Privacy Policy</span>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
