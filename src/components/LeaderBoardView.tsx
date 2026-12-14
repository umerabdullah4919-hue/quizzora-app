import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Award, RotateCcw, Search, Trophy } from 'lucide-react';
import { CATEGORIES } from '../data/categoriesIndex';
import { CategoryId, LeaderboardEntry } from '../types/quiz';
import { soundEngine } from '../utils/soundEngine';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  currentPlayerName: string;
  onResetLeaderboard: () => void;
  onStartQuickPlay: () => void;
}

type SortKey = 'score' | 'accuracy' | 'streak';

export function LeaderboardView({
  entries,
  currentPlayerName,
  onResetLeaderboard,
  onStartQuickPlay,
}: LeaderboardViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'mixed' | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortKey>('score');
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const rankedEntries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return entries
      .filter((item) => {
        if (categoryFilter !== 'all' && item.categoryId !== categoryFilter) return false;
        if (q && !item.playerName.toLowerCase().includes(q) && !item.categoryLabel.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'accuracy') {
          return b.accuracy - a.accuracy || b.score - a.score;
        }
        if (sortBy === 'streak') {
          return b.bestStreak - a.bestStreak || b.score - a.score;
        }
        return b.score - a.score;
      });
  }, [categoryFilter, entries, searchTerm, sortBy]);

  const topThree = rankedEntries.slice(0, 3);

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="flex flex-col gap-5 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-amber-300">
            Ranked Arena Standings · Local Season Board
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
            Championship Leaderboard
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            Every round you complete is scored with speed and streak multipliers and ranked below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setConfirmReset(true);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#121C2E] px-3.5 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset My Runs
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-1.5">
              <span className="text-xs text-rose-200">Clear your saved runs?</span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onResetLeaderboard();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-rose-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-400"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg px-2 py-1 text-xs text-slate-300 hover:text-white"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onStartQuickPlay();
            }}
            className="rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0"
          >
            Beat Top Score
          </button>
        </div>
      </div>

      {/* Top 3 Podium Cards */}
      {topThree.length > 0 && (
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {topThree.map((entry, idx) => {
            const rankNum = idx + 1;
            const initial = entry.playerName.slice(0, 1).toUpperCase();
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.05 }}
                className={`rounded-2xl border p-5 ${
                  rankNum === 1
                    ? 'border-amber-400/50 bg-[#152036]'
                    : 'border-white/10 bg-[#121C2E]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                    Rank #{rankNum}
                  </span>
                  {rankNum === 1 ? (
                    <Trophy className="h-5 w-5 text-amber-400" />
                  ) : (
                    <Award className="h-5 w-5 text-slate-400" />
                  )}
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-lg font-bold text-slate-950"
                    style={{ backgroundColor: entry.avatarColor }}
                  >
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg font-semibold text-white">
                      {entry.playerName}
                      {entry.isCurrentUser && (
                        <span className="ml-1.5 text-xs font-normal text-amber-300">(You)</span>
                      )}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {entry.categoryLabel} · {entry.mode}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-baseline justify-between border-t border-white/10 pt-3">
                  <span className="font-mono text-2xl font-bold text-white tabular-nums">
                    {entry.score.toLocaleString()} <span className="text-xs font-normal text-slate-400">pts</span>
                  </span>
                  <span className="font-mono text-xs text-emerald-400 tabular-nums">
                    {entry.accuracy}% · {entry.bestStreak}x streak
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Filter & Sort Controls */}
      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#121C2E] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => {
              soundEngine.playClick();
              setCategoryFilter(e.target.value as CategoryId | 'mixed' | 'all');
            }}
            aria-label="Filter leaderboard by subject"
            className="rounded-xl border border-white/10 bg-[#0D1524] px-3 py-2 text-xs font-medium text-white focus:border-amber-400 focus:outline-none"
          >
            <option value="all">All Subjects</option>
            <option value="mixed">All-Subject Championship</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0D1524] p-1">
            {(
              [
                { id: 'score', label: 'Top Score' },
                { id: 'accuracy', label: 'Accuracy' },
                { id: 'streak', label: 'Best Streak' },
              ] as { id: SortKey; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSortBy(tab.id);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  sortBy === tab.id
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search player or subject..."
            aria-label="Search leaderboard"
            className="w-full sm:w-56 rounded-xl border border-white/10 bg-[#0D1524] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Standings Table */}
      <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10 bg-[#121C2E]">
        {rankedEntries.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No leaderboard entries match the selected filters yet. Play a round to claim #1!
          </div>
        ) : (
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs font-medium text-slate-400">
                <th className="px-5 py-3.5">Rank</th>
                <th className="px-5 py-3.5">Player</th>
                <th className="px-5 py-3.5">Subject</th>
                <th className="px-5 py-3.5">Mode</th>
                <th className="px-5 py-3.5 text-right">Accuracy</th>
                <th className="px-5 py-3.5 text-right">Streak</th>
                <th className="px-5 py-3.5 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rankedEntries.map((row, idx) => {
                const isYou = row.isCurrentUser || row.playerName === currentPlayerName;
                return (
                  <tr
                    key={row.id}
                    className={`transition-colors ${
                      isYou ? 'bg-amber-500/8 hover:bg-amber-500/12' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-300 tabular-nums">
                      #{idx + 1}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-slate-950"
                          style={{ backgroundColor: row.avatarColor }}
                        >
                          {row.playerName.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="font-medium text-white">
                          {row.playerName}
                          {row.isCurrentUser && (
                            <span className="ml-1.5 text-xs text-amber-300">· You</span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-300">{row.categoryLabel}</td>
                    <td className="px-5 py-3.5 text-xs capitalize text-slate-400">{row.mode}</td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs text-emerald-400 tabular-nums">
                      {row.accuracy}% ({row.correctCount}/{row.totalQuestions})
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs text-amber-300 tabular-nums">
                      {row.bestStreak}x
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold text-white tabular-nums">
                      {row.score.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
