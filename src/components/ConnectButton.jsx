import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock, MapPin, Send, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from './Modal';
import { connectionApi } from '../api/services';
import { errMsg } from '../api/client';
import { intentOf } from '../constants';
import { firstName } from '../utils';

const STARTERS = [
  'Hi! We share a few interests. Would love to get to know you 😊',
  'Hey! Want to study together sometime this week?',
  'Hi! Coffee at the campus café after class?',
  'Hello! I would love to practise languages with you.',
];

export default function ConnectButton({ profile, onChanged, size = 'md' }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [intent, setIntent] = useState('');   // optional: why you are reaching out
  const [spot, setSpot] = useState('');       // optional: low-pressure meeting idea
  const [busy, setBusy] = useState(false);
  const pad = size === 'lg' ? '!px-6 !py-3 !text-base' : '';

  if (profile.relation === 'SELF') return null;
  if (profile.relation === 'CONNECTED')
    return <Link to="/connections" className={`btn-ghost !text-green-700 ${pad}`}><Check className="h-4 w-4" /> Connected</Link>;
  if (profile.relation === 'REQUEST_SENT')
    return <button disabled className={`btn-ghost ${pad}`}><Clock className="h-4 w-4" /> Request sent</button>;
  if (profile.relation === 'REQUEST_RECEIVED')
    return <Link to="/requests" className={`btn-primary ${pad}`}>Respond to request</Link>;

  const send = async () => {
    setBusy(true);
    try {
      const dto = await connectionApi.send(profile.userId, { message, intent: intent || null, spot });
      toast.success(dto.status === 'ACCEPTED' ? "You're connected! 🎉" : `Request sent to ${firstName(profile.fullName)}`);
      setOpen(false);
      setMessage(''); setIntent(''); setSpot('');
      onChanged?.(dto.other);
    } catch (e) {
      toast.error(errMsg(e));
    } finally { setBusy(false); }
  };

  const theirVibes = (profile.intents || []).map(intentOf).filter(Boolean);

  return (
    <>
      <button className={`btn-heart ${pad}`} onClick={() => setOpen(true)}><Send className="h-4 w-4" /> Connect</button>
      <Modal open={open} onClose={() => setOpen(false)} title={`Connect with ${firstName(profile.fullName)}`}>
        {theirVibes.length > 0 && (
          <div className="mb-4">
            <p className="label">What would you like to do? <span className="font-normal text-slate-400">(optional)</span></p>
            <div className="flex flex-wrap gap-2">
              {theirVibes.map((i) => (
                <button key={i.value} type="button" aria-pressed={intent === i.value} onClick={() => setIntent(intent === i.value ? '' : i.value)}
                  className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${intent === i.value ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300'}`}>
                  {i.emoji} {i.label}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-slate-400">These are the vibes {firstName(profile.fullName)} is open to.</p>
          </div>
        )}

        <label className="label" htmlFor="msg">Add a short note <span className="font-normal text-slate-400">(optional)</span></label>
        <textarea id="msg" rows={3} maxLength={200} className="input resize-none" value={message}
          onChange={(e) => setMessage(e.target.value)} placeholder="A friendly line goes a long way…" />
        <div className="mt-1 text-right text-xs text-slate-400">{message.length}/200</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {STARTERS.map((s) => (
            <button key={s} type="button" onClick={() => setMessage(s)} className="rounded-full bg-slate-100 px-3 py-1 text-left text-xs text-slate-600 hover:bg-brand-50">
              {s.length > 38 ? s.slice(0, 38) + '…' : s}
            </button>
          ))}
        </div>

        <label className="label mt-4" htmlFor="spot">Suggest a campus spot <span className="font-normal text-slate-400">(optional)</span></label>
        <div className="relative">
          <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input id="spot" maxLength={80} className="input !pl-9" value={spot} onChange={(e) => setSpot(e.target.value)} placeholder="e.g. Central Library, Building B" />
        </div>

        <div className="mt-4 flex gap-2 rounded-xl bg-brand-50 p-3 text-xs text-brand-800">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <p>{firstName(profile.fullName)} gets a request in the app and by email. It is easy for them to say "not now". <b>Your number stays private</b> until they accept.</p>
        </div>
        <button className="btn-heart mt-4 w-full" onClick={send} disabled={busy}>{busy ? 'Sending…' : 'Send request'}</button>
      </Modal>
    </>
  );
}
