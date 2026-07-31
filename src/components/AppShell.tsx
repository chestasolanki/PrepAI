import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useSession, signOut } from '@/lib/auth/auth-client';
import { getAllQuestions, getCompletedQuestions, getInterviewResults } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import {
  LayoutDashboard,
  BookOpen,
  BarChart3,
  Building2,
  Settings,
  Bell,
  Search,
  ChevronDown,
  Menu,
  X,
  User,
  Sparkles,
  Brain,
  LogOut,
  LogIn,
} from 'lucide-react';
interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'questions', label: 'Question Bank', icon: BookOpen, badge: 'New' },
  { id: 'interview', label: 'Mock Interview', icon: Brain, badge: 'AI' },
  { id: 'performance', label: 'Performance', icon: BarChart3 },
  { id: 'companies', label: 'Companies', icon: Building2 },
];

interface AppShellProps {
  children: React.ReactNode;
  activePage: string;
  onNavigate: (page: string) => void;
}

export default function AppShell({ children, activePage, onNavigate }: AppShellProps) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { data: session } = useSession();
  useTheme();

  const user = session?.user;
  const isLoggedIn = !!user;
  const initials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'G';

  // Live readiness score
  const allQuestions = getAllQuestions();
  const completed = getCompletedQuestions();
  const interviews = getInterviewResults();
  const qPct = allQuestions.length > 0
    ? Math.round((allQuestions.filter(q => completed.has(q.id)).length / allQuestions.length) * 100)
    : 0;
  const avgScore = interviews.length > 0
    ? Math.round(interviews.reduce((s, r) => s + r.score, 0) / interviews.length)
    : 0;
  const readinessScore = interviews.length === 0 ? 0 : Math.round(avgScore * 0.5 + qPct * 0.5);

  async function handleSignOut() {
    await signOut();
    navigate('/login');
  }

  return (
    <div className="flex h-screen bg-[#0A0A0F] overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 flex flex-col bg-[#0D0D14] border-r border-[#1E1E3A] transition-transform duration-200 ease-in-out',
          'lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-[#1E1E3A]">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 border border-primary/30">
              <Brain size={16} className="text-primary" />
            </div>
            <span className="text-lg font-bold text-foreground font-heading tracking-tight">
              Prep<span className="text-primary">AI</span>
            </span>
          </div>
          <button
            className="lg:hidden p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-white/5"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* User info */}
        <div className="px-4 py-4 border-b border-[#1E1E3A]">
          {isLoggedIn ? (
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.03] border border-[#1E1E3A]">
              {user?.image ? (
                <img src={user.image} alt={user.name ?? ''} className="w-9 h-9 rounded-full object-cover shrink-0" />
              ) : (
                <div className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-primary to-accent text-white text-sm font-bold shrink-0">
                  {initials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground truncate">{user?.name || 'Student'}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email || 'B.Tech CSE • 2025'}</p>
              </div>
              <button
                onClick={handleSignOut}
                title="Sign out"
                className="p-1.5 rounded-lg text-muted-foreground/40 hover:text-red-400 hover:bg-red-500/5 transition-colors shrink-0"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-center">
              <div className="flex items-center justify-center gap-2 text-xs font-semibold text-amber-400">
                <User size={14} /> Guest Mode
              </div>
              <p className="text-[11px] text-muted-foreground">Sign in to save your prep progress</p>
              <button
                onClick={() => navigate('/login')}
                className="w-full py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition-colors shadow-md shadow-primary/20 flex items-center justify-center gap-1.5 mt-1"
              >
                <LogIn size={13} /> Sign In / Sign Up
              </button>
            </div>
          )}
        </div>

        {/* Readiness score pill */}
        <div className="px-4 py-3">
          <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-primary/5 border border-primary/15">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-primary" />
              <span className="text-xs font-medium text-muted-foreground">Readiness Score</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-16 h-1.5 rounded-full bg-[#1E1E3A] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
                  style={{ width: `${readinessScore}%` }}
                />
              </div>
              <span className="text-xs font-bold text-primary">{readinessScore}%</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 overflow-y-auto">
          <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">
            Main Menu
          </p>
          <div className="flex flex-col gap-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => { onNavigate(item.id); setSidebarOpen(false); }}
                  className={cn(
                    'flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 text-left',
                    isActive
                      ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm shadow-primary/10'
                      : 'text-muted-foreground hover:text-foreground hover:bg-white/[0.04]'
                  )}
                >
                  <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-primary' : '')} />
                  <span className="flex-1">{item.label}</span>
                  {item.badge && (
                    <span className={cn(
                      'text-[10px] font-semibold px-1.5 py-0.5 rounded-md border',
                      item.id === 'interview'
                        ? 'bg-accent/15 text-accent border-accent/20'
                        : 'bg-primary/15 text-primary border-primary/20'
                    )}>
                      {item.badge}
                    </span>
                  )}
                  {isActive && <div className="w-1 h-1 rounded-full bg-primary" />}
                </button>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-[#1E1E3A]">
            <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">
              Account
            </p>
            <div className="flex flex-col gap-0.5">
              <button className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/[0.04] transition-all">
                <Settings className="h-4 w-4 shrink-0" />
                Settings
              </button>
              {isLoggedIn ? (
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-red-400 hover:bg-red-500/5 transition-all"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  Sign Out
                </button>
              ) : (
                <button
                  onClick={() => navigate('/login')}
                  className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-primary hover:bg-primary/10 transition-all"
                >
                  <LogIn className="h-4 w-4 shrink-0" />
                  Sign In
                </button>
              )}
            </div>
          </div>
        </nav>

        {/* Sidebar footer */}
        <div className="p-4 border-t border-[#1E1E3A]">
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top header */}
        <header className="flex h-16 items-center gap-4 border-b border-[#1E1E3A] bg-[#0D0D14]/80 backdrop-blur-sm px-4 lg:px-6 shrink-0">
          <button
            className="lg:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-white/5"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>

          {/* Search */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
              <input
                type="search"
                placeholder="Search questions, topics, companies..."
                className="w-full rounded-xl border border-[#1E1E3A] bg-white/[0.03] pl-9 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none focus:border-primary/40 focus:bg-white/[0.05] transition-all"
              />
            </div>
          </div>

          <div className="ml-auto flex items-center gap-3">
            {/* Notifications */}
            <button className="relative p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary border-2 border-[#0D0D14]" />
            </button>

            {/* User menu or Login button */}
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent text-white text-xs font-bold">
                    {initials}
                  </div>
                  <span className="hidden sm:block text-sm font-medium text-foreground">{user?.name || 'Student'}</span>
                  <ChevronDown size={14} className="hidden sm:block text-muted-foreground" />
                </button>

                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                    <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-xl border border-[#1E1E3A] bg-[#0D0D14] shadow-xl shadow-black/40 overflow-hidden">
                      <div className="p-1.5">
                        <button className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors">
                          <User size={14} /> Profile
                        </button>
                        <button
                          onClick={handleSignOut}
                          className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <LogOut size={14} /> Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
              >
                <LogIn size={15} />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </header>

        {/* Guest alert bar */}
        {!isLoggedIn && (
          <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2.5 flex items-center justify-between text-xs text-amber-300 shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold">⚠️ Guest Mode:</span>
              <span>Your progress (question completions & mock scores) will not be saved unless you sign in.</span>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 rounded-lg font-semibold transition-colors shrink-0"
            >
              Sign In to Save Progress
            </button>
          </div>
        )}

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
