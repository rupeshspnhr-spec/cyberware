import { useState, useEffect } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Cloud,
  HardDrive,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  User,
  UserCheck,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import {
  DEMO_USERS,
  loginUser,
  loginUserAsync,
  registerUserAsync,
} from '../services/authStorage';
import { sendPasswordResetEmail } from '../services/supabaseAuth';
import { isSupabaseConfigured } from '../services/supabaseClient';
import type { UserProfile } from '../types/cyberaware';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: UserProfile, message: string) => void;
}

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [tab, setTab] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'citizen' | 'student' | 'researcher'>('citizen');
  const [error, setError] = useState<string | null>(null);
  const [isUnregisteredError, setIsUnregisteredError] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isCloud = isSupabaseConfigured();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsUnregisteredError(false);
    setInfoMessage(null);
    setIsLoading(true);

    try {
      if (tab === 'signin') {
        const res = await loginUserAsync(email, password);
        if (res.success && res.user) {
          onSuccess(
            res.user,
            isCloud
              ? `Welcome back, ${res.user.name}! Cloud session synchronized.`
              : `Welcome back, ${res.user.name}!`
          );
          onClose();
        } else {
          setError(res.error || 'Failed to sign in. Please check your credentials.');
          if (res.isUnregistered) {
            setIsUnregisteredError(true);
          }
        }
      } else if (tab === 'signup') {
        const res = await registerUserAsync(name, email, password, role);
        if (res.success && res.user) {
          if (res.requiresEmailConfirmation) {
            setInfoMessage(
              'Account created! A confirmation link has been sent to your email. You can also sign in once verified.'
            );
          } else {
            onSuccess(
              res.user,
              isCloud
                ? `Account registered in Supabase cloud! Welcome, ${res.user.name}.`
                : `Account created successfully! Welcome, ${res.user.name}.`
            );
            onClose();
          }
        } else {
          setError(res.error || 'Failed to register account.');
        }
      } else if (tab === 'reset') {
        const res = await sendPasswordResetEmail(email);
        if (res.success) {
          setInfoMessage(
            `Password reset link has been dispatched to ${email}. Please check your inbox and spam folders.`
          );
        } else {
          setError(res.error || 'Unable to send password reset email.');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication network error.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = (demoUser: UserProfile) => {
    setError(null);
    setIsUnregisteredError(false);
    setInfoMessage(null);
    const res = loginUser(demoUser.email);
    if (res.success && res.user) {
      onSuccess(res.user, `Signed in as ${res.user.name} (${res.user.role}).`);
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-md rounded-2xl border border-[#2F3D4F] bg-[#10151C] p-6 shadow-2xl transition-all sm:p-7">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#8B98AA] transition-colors hover:bg-[#161D26] hover:text-[#EEF2F6]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Backend Cloud Status Pill */}
        <div className="mb-3 flex justify-center">
          {isCloud ? (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
              <Cloud className="h-3.5 w-3.5" />
              <span>Supabase Cloud Connected (Multi-Platform Sync)</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#2F3D4F] bg-[#161D26] px-2.5 py-0.5 text-[11px] font-medium text-[#8B98AA]">
              <HardDrive className="h-3.5 w-3.5 text-amber-400" />
              <span>Local Session Mode · Standalone Storage</span>
            </div>
          )}
        </div>

        {/* Modal Header */}
        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-500 shadow-xs">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h2
            id="auth-modal-title"
            className="mt-3 font-display text-xl font-bold text-[#EEF2F6]"
          >
            {tab === 'signin'
              ? 'Sign in to CyberAware'
              : tab === 'signup'
              ? 'Create Shared Cloud Account'
              : 'Reset Your Password'}
          </h2>
          <p className="mt-1 text-xs text-[#8B98AA]">
            {tab === 'signin'
              ? 'One account synchronizes your history across the Website and Windows desktop app.'
              : tab === 'signup'
              ? 'Sign up once to access your scans, quiz results, and preferences anywhere.'
              : 'Enter your registered email to receive a secure password reset link.'}
          </p>
        </div>

        {/* Tab Toggle */}
        {tab !== 'reset' ? (
          <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg border border-[#212B38] bg-[#0B0F14] p-1">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setError(null);
                setIsUnregisteredError(false);
                setInfoMessage(null);
              }}
              className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                tab === 'signin'
                  ? 'bg-[#161D26] text-[#EEF2F6] shadow-xs'
                  : 'text-[#8B98AA] hover:text-[#EEF2F6]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('signup');
                setError(null);
                setIsUnregisteredError(false);
                setInfoMessage(null);
              }}
              className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                tab === 'signup'
                  ? 'bg-[#161D26] text-[#EEF2F6] shadow-xs'
                  : 'text-[#8B98AA] hover:text-[#EEF2F6]'
              }`}
            >
              Create Account
            </button>
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-between border-b border-[#212B38] pb-3">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setError(null);
                setIsUnregisteredError(false);
                setInfoMessage(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sign In</span>
            </button>
            <span className="text-[11px] text-[#8B98AA]">Account Recovery</span>
          </div>
        )}

        {/* Error message with Actionable Create Account Guidance */}
        {error && (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-300">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
              <div className="flex-1">
                <p className="leading-relaxed">{error}</p>
                {isUnregisteredError && tab === 'signin' && (
                  <div className="mt-2.5 pt-2 border-t border-red-500/20 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-red-300/80 font-medium">
                      Need a new account?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setTab('signup');
                        setError(null);
                        setIsUnregisteredError(false);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-[11px] font-bold text-[#06110D] shadow-sm hover:bg-emerald-400 active:scale-95 transition-all"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>Switch to Create Account</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Info message */}
        {infoMessage && (
          <div className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            {infoMessage}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {tab === 'signup' && (
            <>
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-[#CBD5E1]"
                >
                  Full Name
                </label>
                <div className="relative mt-1">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C7A8D]" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aditi Sharma"
                    className="w-full rounded-lg border border-[#212B38] bg-[#0B0F14] py-2 pl-9 pr-3 text-xs text-[#EEF2F6] placeholder-[#6C7A8D] transition-colors focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-role"
                  className="block text-xs font-medium text-[#CBD5E1]"
                >
                  Account Profile Type
                </label>
                <select
                  id="auth-role"
                  value={role}
                  onChange={(e) =>
                    setRole(e.target.value as 'citizen' | 'student' | 'researcher')
                  }
                  className="mt-1 w-full rounded-lg border border-[#212B38] bg-[#0B0F14] py-2 px-3 text-xs text-[#EEF2F6] focus:border-emerald-500 focus:outline-none"
                >
                  <option value="citizen">Citizen (General Public)</option>
                  <option value="student">Student / Academic Learner</option>
                  <option value="researcher">Security Researcher</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Email Address
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C7A8D]" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-lg border border-[#212B38] bg-[#0B0F14] py-2 pl-9 pr-3 text-xs text-[#EEF2F6] placeholder-[#6C7A8D] transition-colors focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {tab !== 'reset' && (
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-[#CBD5E1]"
                >
                  Password
                </label>
                {tab === 'signin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setTab('reset');
                      setError(null);
                      setInfoMessage(null);
                    }}
                    className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C7A8D]" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#212B38] bg-[#0B0F14] py-2 pl-9 pr-3 text-xs text-[#EEF2F6] placeholder-[#6C7A8D] transition-colors focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 py-2.5 text-xs font-semibold text-[#06110D] shadow-sm transition-all hover:bg-emerald-400 active:scale-98 disabled:opacity-50"
          >
            {isLoading ? (
              <span>Authenticating...</span>
            ) : tab === 'signin' ? (
              <>
                <UserCheck className="h-4 w-4" />
                <span>Sign In to Shared Account</span>
              </>
            ) : tab === 'signup' ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Complete Cloud Registration</span>
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4" />
                <span>Send Reset Link</span>
              </>
            )}
          </button>
        </form>

        {/* Demo Account Quick Logins (Shown on signin tab) */}
        {tab === 'signin' && (
          <div className="mt-5 border-t border-[#212B38] pt-4">
            <div className="flex items-center justify-between text-[11px] text-[#8B98AA] mb-2.5">
              <span className="flex items-center gap-1 font-medium">
                <Zap className="h-3 w-3 text-amber-400" />
                Quick Demo Logins (Pre-loaded Testing Data):
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {DEMO_USERS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleDemoLogin(u)}
                  className="flex flex-col items-start rounded-lg border border-[#212B38] bg-[#141B24] p-2.5 text-left transition-all hover:border-emerald-500/50 hover:bg-[#161D26]"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-bold text-emerald-400">
                      {u.name[0]}
                    </span>
                    <span className="text-xs font-semibold text-[#EEF2F6] truncate">
                      {u.name}
                    </span>
                  </div>
                  <span className="mt-1 text-[10px] text-[#8B98AA] capitalize">
                    {u.role} Account · Preloaded Scans
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
