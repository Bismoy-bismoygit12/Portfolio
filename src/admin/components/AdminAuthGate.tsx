import React, { useState } from 'react';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import {
  claimAdminPassword,
  loginAdmin,
  type SessionStatus,
} from '../services/cmsApi';

interface AdminAuthGateProps {
  status: SessionStatus;
  onAuthenticated: () => void;
  onReturnHome: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  status,
  onAuthenticated,
  onReturnHome,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isClaimFlow = !status.authConfigured && status.canClaim;
  const needsCode = !isClaimFlow && Boolean(status.totpRequired);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Enter the administrator email address.');
      return;
    }

    if (isClaimFlow) {
      if (password.length < 8) {
        setError('Choose a password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    if (needsCode && !/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit code from Google Authenticator.');
      return;
    }

    setSubmitting(true);
    try {
      if (isClaimFlow) {
        await claimAdminPassword(email.trim(), password);
      } else {
        await loginAdmin(email.trim(), password, needsCode ? code : undefined);
      }
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
      // A code can be used once, so the next attempt needs a fresh one
      setCode('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-svh flex items-center justify-center p-6"
      style={{ backgroundColor: '#101214', color: '#ECEBE7' }}
    >
      <div
        className="w-full max-w-md border p-8"
        style={{
          backgroundColor: '#181B1F',
          borderColor: 'rgba(231, 197, 143, 0.28)',
        }}
      >
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            {isClaimFlow ? (
              <KeyRound className="h-4 w-4 text-[#E0983F]" />
            ) : (
              <Lock className="h-4 w-4 text-[#E0983F]" />
            )}
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#E0983F]">
              {isClaimFlow ? 'FIRST-RUN ADMIN SETUP' : 'CMS ACCESS CONTROL'}
            </span>
          </div>
          <button
            type="button"
            onClick={onReturnHome}
            className="inline-flex items-center gap-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-neutral-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>SITE</span>
          </button>
        </div>

        <h1 className="font-display text-xl uppercase tracking-[0.12em] text-white">
          {isClaimFlow ? 'Claim Admin Access' : 'Sign In to CMS'}
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-neutral-400">
          {isClaimFlow
            ? 'No ADMIN_PASSWORD_HASH environment secret is set yet. Set your administrator password now to lock this CMS.'
            : !status.authConfigured
            ? 'ADMIN_PASSWORD_HASH is missing from environment variables. Configure it before signing in.'
            : 'Authorized administrator access only. Sessions expire automatically after 4 hours.'}
        </p>

        {!status.authConfigured && !status.canClaim ? (
          <div className="mt-6 border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200 leading-relaxed">
            Set <code className="font-mono">ADMIN_PASSWORD_HASH</code> in your Vercel environment
            variables using <code className="font-mono">node scripts/hash-password.mjs</code>.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block mb-1.5 font-mono text-[0.625rem] uppercase tracking-[0.2em] text-neutral-400"
              >
                ADMINISTRATOR EMAIL
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-[#101214] border border-white/15 text-white outline-none focus:border-[#E0983F]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block mb-1.5 font-mono text-[0.625rem] uppercase tracking-[0.2em] text-neutral-400"
              >
                {isClaimFlow ? 'NEW ADMIN PASSWORD' : 'ADMINISTRATOR PASSWORD'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete={isClaimFlow ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 text-sm bg-[#101214] border border-white/15 text-white outline-none focus:border-[#E0983F]"
              />
            </div>

            {isClaimFlow && (
              <div>
                <label
                  htmlFor="admin-confirm"
                  className="block mb-1.5 font-mono text-[0.625rem] uppercase tracking-[0.2em] text-neutral-400"
                >
                  CONFIRM PASSWORD
                </label>
                <input
                  id="admin-confirm"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#101214] border border-white/15 text-white outline-none focus:border-[#E0983F]"
                />
              </div>
            )}

            {needsCode && (
              <div>
                <label
                  htmlFor="admin-code"
                  className="block mb-1.5 font-mono text-[0.625rem] uppercase tracking-[0.2em] text-neutral-400"
                >
                  GOOGLE AUTHENTICATOR CODE
                </label>
                <input
                  id="admin-code"
                  type="text"
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="6-digit code"
                  className="w-full px-3.5 py-2.5 text-sm font-mono tracking-[0.3em] bg-[#101214] border border-white/15 text-white outline-none focus:border-[#E0983F]"
                />
              </div>
            )}

            {error && (
              <div className="border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 font-mono text-xs uppercase tracking-[0.18em] bg-[#E0983F] text-[#14100C] font-semibold hover:brightness-110 disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>
                {submitting
                  ? 'VERIFYING...'
                  : isClaimFlow
                  ? 'CLAIM & ENTER CMS'
                  : 'AUTHENTICATE'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
