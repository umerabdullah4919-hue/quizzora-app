import { useState } from 'react';
import { Check, Volume2, VolumeX } from 'lucide-react';
import { CATEGORIES, QUESTIONS_BY_CATEGORY } from '../data/categoriesIndex';
import { PlayerProfile } from '../types/quiz';
import { soundEngine } from '../utils/soundEngine';
import { AVATAR_COLORS } from '../utils/storage';
import { CategoryIcon } from './CategoryIcon';

interface ProfileViewProps {
  profile: PlayerProfile;
  onUpdateProfile: (next: Partial<PlayerProfile>) => void;
  onToggleSound: () => void;
}

export function ProfileView({ profile, onUpdateProfile, onToggleSound }: ProfileViewProps) {
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameDraft.trim().slice(0, 24) || 'Challenger';
    setNameDraft(cleaned);
    onUpdateProfile({ name: cleaned });
    soundEngine.playCorrect(1);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const overallAccuracy =
    profile.totalAnswered > 0
      ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100)
      : 0;

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="border-b border-white/10 pb-6">
        <p className="text-xs font-medium text-amber-300">Player Identity & Mastery</p>
        <h2 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
          Player Profile
        </h2>
        <p className="mt-2 text-sm text-slate-300">
          Customize your leaderboard display name, avatar badge color, and audio settings.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Identity & Audio Card */}
        <div className="rounded-2xl border border-white/10 bg-[#121C2E] p-6 lg:col-span-5">
          <div className="flex items-center gap-4">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl font-display text-2xl font-bold text-slate-950"
              style={{ backgroundColor: profile.avatarColor }}
            >
              {(profile.name || 'C').slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-white">{profile.name}</h3>
              <p className="text-xs text-slate-400 tabular-nums">
                {profile.totalGamesPlayed} rounds · {profile.lifetimeScore.toLocaleString()} lifetime pts
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveName} className="mt-6 space-y-4">
            <div>
              <label htmlFor="player-name-input" className="mb-1.5 block text-xs font-semibold text-slate-300">
                Leaderboard Display Name
              </label>
              <div className="flex gap-2">
                <input
                  id="player-name-input"
                  type="text"
                  maxLength={24}
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0D1524] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0"
                >
                  Save
                </button>
              </div>
              {savedNotice && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-emerald-400">
                  <Check className="h-3.5 w-3.5" />
                  Profile updated
                </p>
              )}
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold text-slate-300">
                Avatar Emblem Color
              </span>
              <div className="flex flex-wrap gap-2.5">
                {AVATAR_COLORS.map((hex) => {
                  const selected = profile.avatarColor === hex;
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdateProfile({ avatarColor: hex });
                      }}
                      aria-label={`Select color ${hex}`}
                      className={`h-9 w-9 rounded-xl transition-transform ${
                        selected ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#121C2E]' : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  );
                })}
              </div>
            </div>
          </form>

          <div className="mt-6 border-t border-white/10 pt-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-white">Sound Effects (Web Audio)</p>
                <p className="text-xs text-slate-400">
                  Streak chimes, countdown ticks, and victory fanfare
                </p>
              </div>

              <button
                type="button"
                onClick={onToggleSound}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0D1524] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-amber-400/50 whitespace-nowrap shrink-0"
              >
                {profile.soundEnabled ? (
                  <>
                    <Volume2 className="h-4 w-4 text-emerald-400" />
                    Enabled
                  </>
                ) : (
                  <>
                    <VolumeX className="h-4 w-4 text-slate-400" />
                    Muted
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Stats & Subject Mastery */}
        <div className="rounded-2xl border border-white/10 bg-[#121C2E] p-6 lg:col-span-7">
          <h3 className="font-display text-lg font-semibold text-white">Subject Mastery Breakdown</h3>
          <div className="mt-4 grid grid-cols-3 gap-3 border-b border-white/10 pb-5">
            <div>
              <p className="text-xs text-slate-400">Overall Accuracy</p>
              <p className="mt-1 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                {overallAccuracy}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Best Streak</p>
              <p className="mt-1 font-mono text-2xl font-bold text-amber-300 tabular-nums">
                {profile.highestStreak}x
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Questions Answered</p>
              <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                {profile.totalAnswered.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3.5">
            {CATEGORIES.map((cat) => {
              const total = QUESTIONS_BY_CATEGORY[cat.id].length;
              const mastered = profile.masteredIds[cat.id]?.length ?? 0;
              const pct = Math.round((mastered / total) * 100);
              return (
                <div key={cat.id}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium text-slate-200">
                      <span className={cat.accentTextClass}>
                        <CategoryIcon categoryId={cat.id} className="h-3.5 w-3.5" />
                      </span>
                      {cat.title}
                    </span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      {mastered} / {total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: cat.accentHex }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
