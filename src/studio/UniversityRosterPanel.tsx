import React, {useMemo, useState} from 'react';
import {Search} from 'lucide-react';
import {
  UNIVERSITIES,
  UNIVERSITY_COUNT,
  filterUniversities,
  type UniversityRegion,
} from '../universities/data';

const REGIONS: Array<UniversityRegion | 'All'> = ['All', 'Central', 'North', 'South', 'East', 'West'];

export const UniversityRosterPanel: React.FC = () => {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<UniversityRegion | 'All'>('All');

  const filtered = useMemo(() => filterUniversities(query, region), [query, region]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#0C121D] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-white">
            Included Ethiopian Universities ({filtered.length} / {UNIVERSITY_COUNT})
          </h2>
          <p className="text-xs text-slate-400">
            All 46 uploaded crests appear across the panoramic wall, named roster waves, and finale halo.
          </p>
        </div>

        <label className="relative flex items-center">
          <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search university..."
            aria-label="Filter universities"
            className="w-48 rounded-lg border border-slate-700/80 bg-[#06090F] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </label>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter by region">
        {REGIONS.map((r) => {
          const active = region === r;
          return (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                active
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-800 bg-[#0F1625] text-slate-400 hover:border-slate-600 hover:text-white'
              }`}
            >
              {r}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-800/80 bg-[#0F1625] py-8 text-center text-xs text-slate-400">
          No universities match &ldquo;{query}&rdquo;. Clear search to view all {UNIVERSITIES.length}.
        </div>
      ) : (
        <div className="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
          {filtered.map((uni) => (
            <div
              key={uni.file}
              className="flex items-center gap-2.5 rounded-xl border border-slate-800/80 bg-[#0F1625] p-2"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white p-1">
                <img
                  src={`/${uni.file}`}
                  alt={`${uni.name} crest`}
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="truncate text-[11px] font-semibold text-white">{uni.shortName}</div>
                <div className="truncate font-mono text-[10px] text-slate-400">
                  {String(uni.id).padStart(2, '0')} · {uni.abbr}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
