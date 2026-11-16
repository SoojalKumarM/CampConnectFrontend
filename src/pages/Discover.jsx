import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Compass, Search, SlidersHorizontal } from 'lucide-react';
import ProfileCard from '../components/ProfileCard';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import { discoverApi, profileApi } from '../api/services';
import { errMsg } from '../api/client';
import { GENDERS, INTENTS, INTERESTS } from '../constants';
import toast from 'react-hot-toast';

const empty = { q: '', intent: '', gender: '', university: '', city: '', department: '', year: '', interest: '' };

export default function Discover() {
  const { refreshSummary } = useOutletContext();
  const [filters, setFilters] = useState(empty);
  const [applied, setApplied] = useState(empty);
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [me, setMe] = useState(null);   // used for the one-tap quick filters

  const load = useCallback(async (pg, f, append) => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== ''));
      const res = await discoverApi.list({ ...params, page: pg });
      setItems((prev) => (append ? [...prev, ...res.content] : res.content));
      setPage(res.page); setTotalPages(res.totalPages); setTotal(res.totalElements);
    } catch (e) { toast.error(errMsg(e)); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(0, applied, false); }, [applied, load]);
  useEffect(() => { profileApi.mine().then(setMe).catch(() => {}); }, []);

  const quick = (patch) => { const f = { ...empty, ...patch }; setFilters(f); setApplied(f); };

  const apply = (e) => { e?.preventDefault(); setApplied(filters); };
  const reset = () => { setFilters(empty); setApplied(empty); };
  const update = (p) => { setItems((l) => l.map((x) => (x.userId === p.userId ? p : x))); refreshSummary(); };
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  return (
    <div>
      <div className="mb-5 flex items-end justify-between">
        <div><h1 className="text-2xl font-extrabold text-slate-900">Peer Discovery</h1><p className="text-sm text-slate-500">{total} student{total === 1 ? '' : 's'} to connect with</p></div>
        <button className="btn-ghost md:hidden" onClick={() => setShowFilters((s) => !s)}><SlidersHorizontal className="h-4 w-4" /> Filters</button>
      </div>

      {me && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Quick</span>
          {me.university && <button type="button" className="chip !px-3 !py-1.5 !text-sm" onClick={() => quick({ university: me.university })}>🏛️ My campus</button>}
          {me.city && <button type="button" className="chip !px-3 !py-1.5 !text-sm" onClick={() => quick({ city: me.city })}>📍 My city</button>}
          {me.intents?.[0] && <button type="button" className="chip !px-3 !py-1.5 !text-sm" onClick={() => quick({ intent: me.intents[0] })}>✨ Same vibe as me</button>}
          <button type="button" className="chip !bg-slate-100 !px-3 !py-1.5 !text-sm !text-slate-600" onClick={() => quick({})}>Everyone</button>
        </div>
      )}

      <form onSubmit={apply} className={`card mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 ${showFilters ? '' : 'hidden md:grid'}`}>
        <div className="relative sm:col-span-2"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input className="input !pl-9" placeholder="Search by name or bio…" value={filters.q} onChange={set('q')} /></div>
        <input className="input" placeholder="University" value={filters.university} onChange={set('university')} />
        <input className="input" placeholder="City" value={filters.city} onChange={set('city')} />
        <input className="input" placeholder="Department / course" value={filters.department} onChange={set('department')} />
        <select className="input" value={filters.year} onChange={set('year')}><option value="">Any year</option>{[1, 2, 3, 4, 5, 6].map((y) => <option key={y} value={y}>Year {y}</option>)}</select>
        <select className="input" value={filters.intent} onChange={set('intent')}><option value="">Any vibe</option>{INTENTS.map((i) => <option key={i.value} value={i.value}>{i.emoji} {i.label}</option>)}</select>
        <select className="input" value={filters.gender} onChange={set('gender')}><option value="">Any gender</option>{GENDERS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}</select>
        <select className="input" value={filters.interest} onChange={set('interest')}><option value="">Any interest</option>{INTERESTS.map((i) => <option key={i}>{i}</option>)}</select>
        <div className="flex gap-2"><button className="btn-primary flex-1">Apply</button><button type="button" className="btn-ghost" onClick={reset}>Reset</button></div>
      </form>

      {loading && items.length === 0 ? <Spinner /> : items.length === 0 ? (
        <EmptyState icon={Compass} title="No one matches these filters" text="Try widening your search, or check back soon. New students join every day." action={<button className="btn-primary" onClick={reset}>Clear filters</button>} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((p) => <ProfileCard key={p.userId} profile={p} onChanged={update} />)}
          </div>
          {page + 1 < totalPages && (
            <div className="mt-8 text-center"><button className="btn-ghost" disabled={loading} onClick={() => load(page + 1, applied, true)}>{loading ? 'Loading…' : 'Load more'}</button></div>
          )}
        </>
      )}
    </div>
  );
}
