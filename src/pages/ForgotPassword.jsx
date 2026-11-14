import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, KeyRound, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthShell from './AuthShell';
import { authApi } from '../api/services';
import { errMsg } from '../api/client';

const COOLDOWN = 60; // seconds; the backend enforces it as well

/** Two stages on one page: 1) ask for a code  2) enter the code + a new password. */
export default function ForgotPassword() {
  const navigate = useNavigate();
  const [stage, setStage] = useState('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const requestCode = async (e) => {
    e?.preventDefault();
    setError('');
    setBusy(true);
    try {
      await authApi.forgotPassword(email.trim().toLowerCase());
      toast.success('If that email has an account, a code is on its way.');
      setStage('reset');
      setSeconds(COOLDOWN);
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  const reset = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(code)) return setError('Enter the 6-digit code from your email.');
    if (password.length < 8) return setError('Your new password must be at least 8 characters.');
    if (password !== confirm) return setError('The two passwords do not match.');
    setBusy(true);
    try {
      await authApi.resetPassword({ email: email.trim().toLowerCase(), code, newPassword: password });
      navigate('/login', { replace: true, state: { email: email.trim().toLowerCase(), reset: true } });
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  const errorCard = error && (
    <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
    </div>
  );

  return (
    <AuthShell title={stage === 'request' ? 'Forgot your password?' : 'Choose a new password'}
      subtitle={stage === 'request' ? 'Enter your email and we will send you a 6-digit code.' : `Enter the code we sent to ${email} and your new password.`}>
      {stage === 'request' ? (
        <form onSubmit={requestCode} className="space-y-4">
          <div><label className="label">Email</label>
            <input type="email" required autoFocus className="input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          {errorCard}
          <button className="btn-primary w-full" disabled={busy || !email}><Mail className="h-4 w-4" /> {busy ? 'Sending…' : 'Send reset code'}</button>
        </form>
      ) : (
        <form onSubmit={reset} className="space-y-4">
          <div>
            <label className="label" htmlFor="code">Reset code</label>
            <input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="······" autoFocus
              className="input text-center text-2xl font-bold tracking-[0.5em]" value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} />
            <p className="mt-2 text-xs text-slate-500">Please also check your spam folder if you don't see the email within a minute.</p>
          </div>
          <div>
            <label className="label">New password</label>
            <div className="relative">
              <input type={show ? 'text' : 'password'} className="input !pr-10" autoComplete="new-password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-2.5 text-slate-400" aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">At least 8 characters.</p>
          </div>
          <div><label className="label">Repeat new password</label>
            <input type={show ? 'text' : 'password'} className="input" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
          {errorCard}
          <button className="btn-primary w-full" disabled={busy || code.length !== 6 || !password}><KeyRound className="h-4 w-4" /> {busy ? 'Saving…' : 'Reset password'}</button>
          <div className="flex items-center justify-between text-sm">
            <button type="button" onClick={requestCode} disabled={seconds > 0 || busy} className="font-semibold text-brand-600 disabled:text-slate-400">
              {seconds > 0 ? `Resend code in ${seconds}s` : 'Resend code'}
            </button>
            <button type="button" onClick={() => { setStage('request'); setError(''); setCode(''); }} className="text-slate-500 hover:text-slate-800">Change email</button>
          </div>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-slate-500">
        <Link to="/login" className="inline-flex items-center gap-1 font-semibold text-brand-600"><ArrowLeft className="h-4 w-4" /> Back to log in</Link>
      </p>
    </AuthShell>
  );
}
