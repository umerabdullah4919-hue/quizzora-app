import { useState } from 'react';
import { motion } from 'motion/react';
import { Play, Search } from 'lucide-react';
import { ALL_QUESTIONS, CATEGORIES, QUESTIONS_BY_CATEGORY } from '../data/categoriesIndex';
import { CategoryId, PlayerProfile } from '../types/quiz';
import { soundEngine } from '../utils/soundEngine';
import { CategoryIcon } from './CategoryIcon';

interface CategoriesViewProps {
  profile: PlayerProfile;
  onPlayCategory: (categoryId: CategoryId | 'mixed') => void;
}

export function CategoriesView({ profile, onPlayCategory }: CategoriesViewProps) {
  const [queryText, setQueryText] = useState('');

  const filtered = CATEGORIES.filter((cat) => {
    const q = queryText.trim().toLowerCase();
    if (!q) return true;
    return (
      cat.title.toLowerCase().includes(q) ||
      cat.subtitle.toLowerCase().includes(q) ||
      cat.topics.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-5 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-amber-300">
            8 Subjects · {ALL_QUESTIONS.length.toLocaleString()} Total Questions
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
            Subject Question Banks
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Every subject holds over 210 verified, non-repeating questions spanning Easy, Medium, and Hard tiers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Filter subjects..."
              aria-label="Filter subjects"
              className="w-56 rounded-xl border border-white/10 bg-[#121C2E] py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onPlayCategory('mixed');
            }}
            className="rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0"
          >
            Play All-Subject Mix
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#121C2E] p-10 text-center">
          <p className="text-base font-medium text-white">No subjects match "{queryText}".</p>
          <button
            type="button"
            onClick={() => setQueryText('')}
            className="mt-3 text-sm font-medium text-amber-300 hover:text-amber-200"
          >
            Clear filter
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((cat, idx) => {
            const totalInCat = QUESTIONS_BY_CATEGORY[cat.id].length;
            const masteredCount = profile.masteredIds[cat.id]?.length ?? 0;
            const masteryPct = Math.round((masteredCount / totalInCat) * 100);

            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.035 }}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121C2E] p-6 transition-colors hover:border-white/20"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${cat.accentBgClass} ${cat.accentBorderClass} ${cat.accentTextClass}`}
                      >
                        <CategoryIcon categoryId={cat.id} className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-semibold text-white">
                          {cat.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                          {totalInCat} questions · {cat.topics.join(' · ')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-slate-300 leading-relaxed">
                    {cat.subtitle}
                  </p>
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <div className="mb-2 flex items-center justify-between text-xs text-slate-400 tabular-nums">
                    <span>Mastered: {masteredCount} / {totalInCat}</span>
                    <span>{masteryPct}%</span>
                  </div>
                  <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${masteryPct}%`,
                        backgroundColor: cat.accentHex,
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onPlayCategory(cat.id);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0D1524] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-amber-400/60 hover:bg-amber-500 hover:text-slate-950"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Play {cat.title}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
