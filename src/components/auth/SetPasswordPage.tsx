import React, { useEffect, useState } from 'react';
import { KeyRound, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { call, isApiConfigured } from '../../api/attendanceApi';

type Answer = { status?: string; message?: string; errors?: string[]; username?: string; fullName?: string; expiresAt?: string };

/**
 * Opened from the email link. The person chooses the password; it is never sent to anyone else.
 * When done, the token is removed from the address bar and the normal login page opens.
 */
export const SetPasswordPage: React.FC<{ token: string; onDone: () => void }> = ({ token, onDone }) => {
  const [account, setAccount] = useState<Answer | null>(null);
  const [error, setError] = useState<string[]>(isApiConfigured ? [] : ['The website is not connected to the server.']);
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!isApiConfigured) return;
    call<Answer>('/auth/password-link/check', { method: 'POST', body: JSON.stringify({ token }) })
      .then((result) => (result.code === 200 ? setAccount(result.body) : setError([result.body.message || 'This link does not work.'])))
      .catch(() => setError(['The server is not reachable. Try again later.']));
  }, [token]);

  const finish = () => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    onDone();
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (next !== confirm) {
      setError(['The two passwords are different.']);
      return;
    }
    setBusy(true);
    try {
      const result = await call<Answer>('/auth/password-link', { method: 'POST', body: JSON.stringify({ token, newPassword: next }) });
      if (result.code === 200) {
        setDone(true);
        setError([]);
        setNext('');
        setConfirm('');
      } else {
        setError(result.body.errors?.length ? result.body.errors : [result.body.message || 'The password was not saved.']);
      }
    } catch {
      setError(['The server is not reachable. Try again later.']);
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    'w-full h-11 px-3.5 bg-white border border-[#D6E2F5] rounded-xl text-sm text-[#0F1F3D] focus:outline-none focus:ring-2 focus:ring-[#0B3D91] focus:border-transparent';

  return (
    <main className="min-h-screen bg-[#F5F8FD] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#D6E2F5] p-6 shadow-sm space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8F0FE] text-[#0B3D91] border border-[#D6E2F5] text-xs font-bold">
          <KeyRound className="w-3.5 h-3.5" />
          <span>KBTU PORTAL</span>
        </div>
        <h1 className="text-xl font-extrabold text-[#0F1F3D]">Set your password</h1>

        {done ? (
          <>
            <p className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-sm font-semibold text-emerald-800" role="status">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Password saved. Sign in with your username and the new password.
            </p>
            <button type="button" onClick={finish} className="w-full h-11 bg-[#0B3D91] text-white font-semibold text-sm rounded-xl">
              Go to sign in
            </button>
          </>
        ) : account ? (
          <form onSubmit={submit} className="space-y-4">
            <p className="text-sm text-slate-600">
              Account <b>{account.username}</b> ({account.fullName}). Choose a password with 8–20 characters:
              letters and digits, not your name or username.
            </p>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="new-password" className="text-xs font-bold text-[#0F1F3D] uppercase tracking-wider">New password</label>
                <button type="button" onClick={() => setShow(!show)} className="text-xs font-semibold text-[#0B3D91] flex items-center gap-1">
                  {show ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {show ? 'Hide' : 'Show'}
                </button>
              </div>
              <input id="new-password" type={show ? 'text' : 'password'} value={next} onChange={(e) => setNext(e.target.value)}
                autoComplete="new-password" minLength={8} maxLength={20} required className={inputClass} />
            </div>
            <div>
              <label htmlFor="repeat-password" className="block text-xs font-bold text-[#0F1F3D] uppercase tracking-wider mb-1.5">Repeat password</label>
              <input id="repeat-password" type={show ? 'text' : 'password'} value={confirm} onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password" minLength={8} maxLength={20} required className={inputClass} />
            </div>
            {error.length > 0 && <Errors messages={error} />}
            <button type="submit" disabled={busy || !next || !confirm}
              className="w-full h-11 bg-[#0B3D91] hover:bg-[#0A3278] text-white font-semibold text-sm rounded-xl disabled:opacity-50">
              {busy ? 'Saving…' : 'Save password'}
            </button>
          </form>
        ) : error.length > 0 ? (
          <>
            <Errors messages={error} />
            <button type="button" onClick={finish} className="w-full text-xs font-semibold text-[#0B3D91] hover:underline">
              Back to sign in
            </button>
          </>
        ) : (
          <p role="status" className="text-sm text-slate-500">Checking the link…</p>
        )}
      </div>
    </main>
  );
};

const Errors: React.FC<{ messages: string[] }> = ({ messages }) => (
  <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5" role="alert">
    <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
    <ul className="text-xs font-medium text-red-700 space-y-0.5">
      {messages.map((message) => <li key={message}>{message}</li>)}
    </ul>
  </div>
);
