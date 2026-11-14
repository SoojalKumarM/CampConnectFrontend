import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Info, MailCheck, Pencil, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthShell from './AuthShell';
import { authApi } from '../api/services';
import { errMsg } from '../api/client';

const COOLDOWN = 60; // seconds; the backend enforces the same limit

export default function VerifyEmail() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [email, setEmail] = useState(state?.email || '');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState(state?.email ? COOLDOWN : 0); // a code was just sent when we arrive with an email
  const knowsEmail = !!state?.email;

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const verify = async (e) => {
    e.preventDefault();
    if (busy) return; // Prevent duplicate submissions/multi-clicks
    setError('');
    if (!/^\d{6}$/.test(code)) return setError('Enter the 6-digit code from your email.');
    setBusy(true);
    try {
      await authApi.verifyEmail({ email, code });
      toast.success('Email verified! You can log in now.', { id: 'verify-success-toast' }); // Deduplicates toasts
      navigate('/login', { replace: true, state: { email, verified: true } });
    } catch (err) {
      setError(errMsg(err));      // shown in an inline card, not a blocking alert
    } finally { setBusy(false); }
  };

  const resend = async () => {
    setError('');
    try {
      await authApi.resendVerification(email);
      toast.success('If your account needs it, a new code is on its way.', { id: 'resend-success-toast' }); // Deduplicates toasts
      setCode('');
      setSeconds(COOLDOWN);
    } catch (err) { setError(errMsg(err)); }
  };

  return (
    <AuthShell title="Check your email" subtitle={knowsEmail ? `We sent a 6-digit code to ${email}.` : 'Enter your email and the 6-digit code we sent you.'}>
      {state?.notice && (
        <div className="mb-4 flex gap-2 rounded-xl bg-brand-50 p-3 text-sm text-brand-800"><Info className="mt-0.5 h-4 w-4 shrink-0" /> {state.notice}</div>
      )}
      <form onSubmit={verify} className="space-y-4">
        {!knowsEmail && (
          <div><label className="label">Email</label>
            <input type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        )}
        <div>
          <label className="label" htmlFor="code">Verification code</label>
          <input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="······" autoFocus
            className="input text-center text-2xl font-bold tracking-[0.5em]" value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} />
          <p className="mt-2 text-xs text-slate-500">Please also check your spam folder if you don't see the email within a minute.</p>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-red-100 bg-red-50 p-3">
            <p className="flex items-start gap-2 text-sm text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={resend} disabled={seconds > 0 || !email} className="btn-ghost !py-1.5 !text-xs"><RefreshCw className="h-3.5 w-3.5" /> Resend code</button>
              <button type="button" onClick={() => navigate('/register')} className="btn-ghost !py-1.5 !text-xs"><Pencil className="h-3.5 w-3.5" /> Change email</button>
            </div>
          </div>
        )}

        <button className="btn-primary w-full" disabled={busy || code.length !== 6 || !email}><MailCheck className="h-4 w-4" /> {busy ? 'Verifying…' : 'Verify email'}</button>
      </form>

      <div className="mt-5 flex items-center justify-between text-sm text-slate-500">
        <button onClick={resend} disabled={seconds > 0 || !email} className="font-semibold text-brand-600 disabled:text-slate-400">
          {seconds > 0 ? `Resend code in ${seconds}s` : 'Resend code'}
        </button>
        <button onClick={() => navigate('/register')} className="hover:text-slate-800">Wrong email?</button>
      </div>
    </AuthShell>
  );
}