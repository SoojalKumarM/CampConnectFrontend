import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { BRAND } from '../constants';

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className="flex items-center gap-2 font-extrabold tracking-tight">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-heart-500 text-white shadow-sm">
        <Sparkles className="h-5 w-5" />
      </span>
      <span className={`text-lg ${light ? 'text-white' : 'text-slate-900'}`}>
        {BRAND.stem}<span className={light ? 'text-pink-200' : 'text-brand-600'}>{BRAND.accent}</span>
      </span>
    </Link>
  );
}
