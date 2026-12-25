import { useEffect, useState, type FormEvent } from 'react';
import {
  isSignInWithEmailLink,
  sendEmailVerification,
  sendPasswordResetEmail,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithEmailLink,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider } from '@/lib/firebase';

interface AdminAuthGateProps {
  onClose: () => void;
}

type AuthTab = 'password' | 'email-link';

export function AdminAuthGate({ onClose }: AdminAuthGateProps) {
  const [tab, setTab] = useState<AuthTab>('password');
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  const triggerError = (msg: string) => {
    setError(msg);
    setNotice(null);
    setShake(true);
    setTimeout(() => setShake(false), 520);
  };

  // Complete passwordless Email Sign-In Link automatically if returning from email!
  useEffect(() => {
    if (!isSignInWithEmailLink(auth, window.location.href)) return;
    const storedEmail = window.localStorage.getItem('portfolio_admin_email') || ADMIN_EMAIL;
    setBusy(true);
    signInWithEmailLink(auth, storedEmail, window.location.href)
      .then(async (cred) => {
        window.localStorage.removeItem('portfolio_admin_email');
        window.history.replaceState({}, document.title, window.location.pathname);
        if (cred.user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
          await signOut(auth);
          triggerError('Access denied: only the portfolio owner email is authorized.');
        } else {
          setUnlocked(true);
        }
      })
      .catch((err) => {
        triggerError(err?.message || 'Email sign-in link expired or invalid. Request a new one.');
      })
      .finally(() => setBusy(false));
  }, []);

  const handlePasswordLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const trimmed = email.trim().toLowerCase();
    if (trimmed !== ADMIN_EMAIL.toLowerCase()) {
      triggerError('Unauthorized email. Only the verified portfolio owner may enter.');
      return;
    }
    if (!password) {
      triggerError('Please enter your Firebase Admin password.');
      return;
    }
    setBusy(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, trimmed, password);
      if (!cred.user.emailVerified) {
        await sendEmailVerification(cred.user);
        await signOut(auth);
        setNotice(
          'Verification email sent! Please click the verification link in your inbox once, then sign in again.',
        );
        return;
      }
      setUnlocked(true);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        triggerError('Invalid password or account not set yet. Try Google Sign-In or Email Link!');
      } else if (code === 'auth/too-many-requests') {
        triggerError('Too many failed attempts. Temporarily locked by Firebase for security.');
      } else {
        triggerError((err as { message?: string })?.message || 'Authentication failed.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSendEmailLink = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const trimmed = email.trim().toLowerCase();
    if (trimmed !== ADMIN_EMAIL.toLowerCase()) {
      triggerError('Only the portfolio owner email can request a secure sign-in link.');
      return;
    }
    setBusy(true);
    try {
      const url = `${window.location.origin}${window.location.pathname}?adminAuth=1`;
      await sendSignInLinkToEmail(auth, trimmed, {
        url,
        handleCodeInApp: true,
      });
      window.localStorage.setItem('portfolio_admin_email', trimmed);
      setNotice(
        `One-time cryptographic sign-in link sent to ${trimmed}! Open your inbox and click the link to unlock the Admin Portal.`,
      );
    } catch (err: unknown) {
      triggerError(
        (err as { message?: string })?.message ||
          'Could not send email link. Make sure Email Link sign-in is enabled in Firebase Console, or use Google Sign-In below.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        await signOut(auth);
        triggerError(`Access denied for ${result.user.email}. Owner Google account required.`);
        return;
      }
      setUnlocked(true);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code !== 'auth/popup-closed-by-user') {
        triggerError((err as { message?: string })?.message || 'Google Sign-In failed.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, ADMIN_EMAIL);
      setNotice(`Password reset link sent to ${ADMIN_EMAIL}.`);
    } catch (err: unknown) {
      triggerError((err as { message?: string })?.message || 'Could not send reset email.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-xl animate-[fadeIn_260ms_ease-out]">
      {/* Subtle Futuristic Vault Grid & Glow Backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-500/15 blur-[120px]" />
        <div className="absolute left-1/3 top-1/3 h-[340px] w-[340px] rounded-full bg-amber-500/10 blur-[100px]" />
      </div>

      <div
        className={`relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-slate-900/90 p-6 text-slate-100 shadow-2xl backdrop-blur-2xl sm:p-8 ${
          shake ? 'animate-[vaultShake_420ms_ease-in-out]' : ''
        }`}
      >
        {/* Top Scanline Beam */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-teal-400 to-transparent opacity-80" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Admin Security Gate"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-teal-400/50 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Animated Orbital Vault Emblem */}
        <div className="mx-auto mb-5 flex flex-col items-center text-center">
          <div className="relative mb-4 flex h-24 w-24 items-center justify-center">
            <span
              className={`absolute inset-0 rounded-full border-2 border-dashed ${
                unlocked
                  ? 'border-emerald-400 animate-[spin_2s_linear_infinite]'
                  : 'border-teal-400/50 animate-[spin_10s_linear_infinite]'
              }`}
            />
            <span
              className={`absolute inset-2 rounded-full border ${
                unlocked
                  ? 'border-emerald-300/80 animate-ping'
                  : 'border-amber-400/40 animate-[spin_7s_linear_infinite_reverse]'
              }`}
            />
            <span
              className={`relative flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg transition-all duration-300 ${
                unlocked
                  ? 'bg-emerald-500 text-slate-950 scale-110'
                  : 'bg-gradient-to-br from-teal-500/25 to-slate-800 text-teal-300 ring-1 ring-teal-400/40'
              }`}
            >
              {unlocked ? (
                <ShieldCheck className="h-7 w-7" />
              ) : (
                <Lock className="h-6 w-6" />
              )}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/25 bg-teal-500/10 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-teal-300">
            <Sparkles className="h-3 w-3" />
            Firebase Auth · Protected Vault
          </span>
          <h2 className="mt-2 font-[var(--font-display)] text-2xl font-bold tracking-tight text-white">
            Portfolio Admin Portal
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Server-enforced Firebase Security Rules — authorized owner only.
          </p>
        </div>

        {/* 1-Click Verified Google Sign-In (Fastest & Safest!) */}
        <button
          type="button"
          disabled={busy}
          onClick={handleGoogleSignIn}
          className="mb-4 flex h-11 w-full items-center justify-center gap-2.5 rounded-xl bg-white px-4 text-xs font-bold text-slate-900 shadow-md transition-all hover:bg-slate-100 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.29 14.29A7.18 7.18 0 0 1 4.91 12c0-.79.14-1.56.38-2.29v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l4-3.1z"
            />
            <path
              fill="#EA4335"
              d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"
            />
          </svg>
          <span>Continue with Owner Google Account</span>
        </button>

        {/* Divider */}
        <div className="my-4 flex items-center gap-3 text-[11px] font-mono text-slate-500">
          <div className="h-px flex-1 bg-white/10" />
          <span>OR AUTHENTICATE VIA EMAIL</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        {/* Mode Switcher: Password vs One-Time Email Link */}
        <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-950/70 p-1 ring-1 ring-white/10">
          <button
            type="button"
            onClick={() => {
              setTab('password');
              setError(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
              tab === 'password'
                ? 'bg-teal-500/20 text-teal-300 ring-1 ring-teal-400/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Password</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('email-link');
              setError(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
              tab === 'email-link'
                ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Email Code Link</span>
          </button>
        </div>

        {/* Forms */}
        {tab === 'password' ? (
          <form onSubmit={handlePasswordLogin} className="space-y-3">
            <div>
              <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Admin Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-teal-400"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Firebase Password
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-[11px] text-teal-400 hover:underline cursor-pointer"
                >
                  Reset via Email
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your Firebase password"
                  required
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 pl-3 pr-10 text-xs text-white outline-none focus:border-teal-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 text-xs font-bold text-slate-950 shadow-lg shadow-teal-500/20 transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{busy ? 'Authenticating...' : 'Unlock Admin Portal'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleSendEmailLink} className="space-y-3">
            <div>
              <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Owner Email for One-Time Link
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-white outline-none focus:border-amber-400"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              <Mail className="h-4 w-4" />
              <span>{busy ? 'Sending Secure Link...' : 'Email One-Time Sign-In Link'}</span>
            </button>
          </form>
        )}

        {/* Error / Status Feedback */}
        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}
        {notice && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{notice}</span>
          </div>
        )}
      </div>
    </div>
  );
}
