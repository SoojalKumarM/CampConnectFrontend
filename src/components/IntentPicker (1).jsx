import { Check } from 'lucide-react';
import { INTENTS } from '../constants';

/** Multi-select "vibe" cards. value = array of intent names, e.g. ['STUDY_BUDDY','DATING'] */
export default function IntentPicker({ value, onChange }) {
  const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-2">
        {INTENTS.map((i) => {
          const on = value.includes(i.value);
          return (
            <button type="button" key={i.value} aria-pressed={on} onClick={() => toggle(i.value)}
              className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${on ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-100' : 'border-slate-200 hover:border-brand-300'}`}>
              <span className="text-2xl">{i.emoji}</span>
              <span className="flex-1"><span className="block text-sm font-semibold">{i.label}</span><span className="block text-xs text-slate-500">{i.hint}</span></span>
              {on && <Check className="h-5 w-5 text-brand-600" />}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-slate-500">Choose everything you are open to. {value.length} selected.</p>
    </div>
  );
}
