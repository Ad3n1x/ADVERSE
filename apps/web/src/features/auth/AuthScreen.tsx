import type { FormEvent } from 'react';
import { ArrowUpRight, Fingerprint, LoaderCircle, ShieldCheck } from 'lucide-react';

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

function AuthScreen({
  mode, setMode, email, setEmail, password, setPassword, displayName, setDisplayName,
  error, message, isSubmitting, onSubmit,
}: {
  mode: AuthMode;
  setMode: (mode: AuthMode) => void;
  email: string;
  setEmail: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  displayName: string;
  setDisplayName: (value: string) => void;
  error: string;
  message: string;
  isSubmitting: boolean;
  onSubmit: (event: FormEvent) => void;
}) {
  const isLogin = mode === 'login';
  const isRegister = mode === 'register';
  const isForgot = mode === 'forgot';
  const isReset = mode === 'reset';
  const submitLabel = isSubmitting
    ? isLogin ? 'Signing in…'
      : isRegister ? 'Creating account…'
        : isForgot ? 'Sending reset link…'
          : 'Updating password…'
    : isLogin ? 'Sign in'
      : isRegister ? 'Create account'
        : isForgot ? 'Send reset link'
          : 'Update password';

  return (
    <div className="auth-shell">
      <form className="auth-card" onSubmit={onSubmit} aria-busy={isSubmitting}>
        <div className="auth-brand">
          <div className="brand-mark"><Fingerprint size={23} /></div>
          <span>ADVERSE INTELLIGENCE WORKSPACE</span>
        </div>
        <span className="eyebrow"><span className="live-dot" /> SECURE ACCOUNT ACCESS</span>
        <h1>{isLogin ? 'Welcome back to ADVERSE.' : isRegister ? 'Create your ADVERSE account.' : isForgot ? 'Recover your account.' : 'Choose a new password.'}</h1>
        <p>{isLogin
          ? 'Sign in to open your intelligence workspace, investigations and research tools.'
          : isRegister
            ? 'Create an account to access the ADVERSE intelligence workspace and its investigation tools.'
            : isForgot
              ? 'Enter your account email. If an account exists, we will send a secure reset link.'
              : 'Choose a strong password of at least 12 characters. This reset link can only be used once.'}</p>

        {error && <div className="notice error-notice" role="alert">{error}</div>}
        {message && <div className="notice success-notice" role="status">{message}</div>}

        {isRegister && (
          <label>Display name
            <input value={displayName} onChange={event => setDisplayName(event.target.value)} maxLength={80} required placeholder="Your name" disabled={isSubmitting} />
          </label>
        )}
        {!isReset && (
          <label>Email address
            <input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required maxLength={254} placeholder="you@example.com" disabled={isSubmitting} />
          </label>
        )}
        {!isForgot && (
          <label>{isReset ? 'New password' : 'Password'}
            <input type="password" autoComplete={isLogin ? 'current-password' : 'new-password'} value={password} onChange={event => setPassword(event.target.value)} required minLength={12} maxLength={128} placeholder="At least 12 characters" disabled={isSubmitting} />
          </label>
        )}
        {isRegister && <small className="auth-security"><ShieldCheck size={14} /> Passwords are hashed server-side; sessions use HttpOnly cookies.</small>}

        <button className="primary-button auth-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting && <LoaderCircle className="auth-spinner" size={16} aria-hidden="true" />}
          <span>{submitLabel}</span>
          {!isSubmitting && <ArrowUpRight size={16} />}
        </button>

        {isLogin && (
          <button type="button" className="auth-link-button" onClick={() => setMode('forgot')} disabled={isSubmitting}>Forgot password?</button>
        )}
        {isForgot || isReset ? (
          <div className="auth-toggle">
            <button type="button" onClick={() => setMode('login')} disabled={isSubmitting}>Back to sign in</button>
          </div>
        ) : (
          <div className="auth-toggle">
            {isLogin ? 'New to ADVERSE?' : 'Already have an account?'}
            {' '}
            <button type="button" onClick={() => setMode(isLogin ? 'register' : 'login')} disabled={isSubmitting}>
              {isLogin ? 'Create account' : 'Sign in'}
            </button>
          </div>
        )}
        <div className="auth-footer"><ShieldCheck size={14} /> Your investigations. Your evidence. Your workspace.</div>
      </form>
    </div>
  );
}

export default AuthScreen;
