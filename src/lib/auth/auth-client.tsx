import { createAuthClient } from 'better-auth/react';
import { ReactNode, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

// Auth client - baseURL empty means relative to current origin
export const authClient = createAuthClient({ baseURL: '' });
export const { signIn, signUp } = authClient;

export function loginLocalUser(name: string, email: string) {
  const mockSessionData = {
    user: {
      id: 'dev-user-1',
      name: name || email.split('@')[0] || 'Student',
      email: email || 'student@prepai.dev',
      image: null,
    },
    session: {
      id: 'dev-session-1',
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
  };
  localStorage.setItem('prepai_user_session', JSON.stringify(mockSessionData));
  window.dispatchEvent(new CustomEvent('prepai-auth-change'));
  return mockSessionData;
}

export function logoutLocalUser() {
  localStorage.removeItem('prepai_user_session');
  window.dispatchEvent(new CustomEvent('prepai-auth-change'));
}

export function isUserLoggedIn(): boolean {
  try {
    return !!localStorage.getItem('prepai_user_session');
  } catch {
    return false;
  }
}

export async function signOut() {
  logoutLocalUser();
  try {
    await authClient.signOut();
  } catch {
    // Graceful fallback when backend/db is not active
  }
}

export function useSession() {
  const betterAuthSession = authClient.useSession();
  const [localSession, setLocalSession] = useState(() => {
    try {
      const saved = localStorage.getItem('prepai_user_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handleAuthChange = () => {
      try {
        const saved = localStorage.getItem('prepai_user_session');
        setLocalSession(saved ? JSON.parse(saved) : null);
      } catch {
        setLocalSession(null);
      }
    };
    window.addEventListener('storage', handleAuthChange);
    window.addEventListener('prepai-auth-change', handleAuthChange);
    return () => {
      window.removeEventListener('storage', handleAuthChange);
      window.removeEventListener('prepai-auth-change', handleAuthChange);
    };
  }, []);

  if (localSession) {
    return {
      data: localSession,
      isPending: false,
      error: null,
    };
  }

  return betterAuthSession;
}

// Alias for useSession (common naming convention)
export const useAuth = useSession;

export function SessionProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export const AuthProvider = SessionProvider;

const SESSION_TIMEOUT_MS = 30000;

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { data: session, isPending, error } = useSession();
  const location = useLocation();
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!isPending) return;

    const timeout = setTimeout(() => setTimedOut(true), SESSION_TIMEOUT_MS);
    return () => clearTimeout(timeout);
  }, [isPending]);

  if (timedOut) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#0A0A0F] text-foreground">
        <p className="text-muted-foreground">Session check timed out. Please try again.</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0A0F]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (error || !session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

export function LogoutButton({
  className = '',
  children = 'Logout',
}: {
  className?: string;
  children?: ReactNode;
}) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogout() {
    setIsLoading(true);
    try {
      await signOut();
      window.location.href = '/login';
    } catch {
      setIsLoading(false);
    }
  }

  return (
    <button
      onClick={handleLogout}
      disabled={isLoading}
      className={className || 'px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md disabled:opacity-50'}
    >
      {isLoading ? 'Logging out...' : children}
    </button>
  );
}
