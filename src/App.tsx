import { useCallback, useEffect, useState } from 'react';
import { CategoriesView } from './components/CategoriesView';
import { LeaderboardView } from './components/LeaderboardView';
import { DesktopInstallBanner, OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { ProfileView } from './components/ProfileView';
import { QuizArena } from './components/QuizArena';
import { AppView, TopNav } from './components/TopNav';
import { CategoryId, LeaderboardEntry, PlayerProfile } from './types/quiz';
import { soundEngine } from './utils/soundEngine';
import {
  loadLeaderboard,
  loadProfile,
  resetPlayerLeaderboardRuns,
  saveLeaderboardEntry,
  saveProfile,
} from './utils/storage';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('arena');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'mixed'>('mixed');
  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());
  const [autoStartSignal, setAutoStartSignal] = useState(0);

  useEffect(() => {
    soundEngine.setEnabled(profile.soundEnabled);
    saveProfile(profile);
  }, [profile]);

  const handleToggleSound = useCallback(() => {
    setProfile((prev) => {
      const nextSound = !prev.soundEnabled;
      soundEngine.setEnabled(nextSound);
      if (nextSound) {
        soundEngine.playClick();
      }
      return { ...prev, soundEnabled: nextSound };
    });
  }, []);

  const handleUpdateProfile = useCallback((patch: Partial<PlayerProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleCompleteRun = useCallback(
    (entry: LeaderboardEntry, correctItems: { categoryId: CategoryId; id: string }[]): number => {
      const updatedBoard = saveLeaderboardEntry(entry);
      setLeaderboard(updatedBoard);

      setProfile((prev) => {
        const nextMastered = { ...prev.masteredIds };
        for (const item of correctItems) {
          const existingList = nextMastered[item.categoryId] ?? [];
          if (!existingList.includes(item.id)) {
            nextMastered[item.categoryId] = [...existingList, item.id];
          }
        }
        return {
          ...prev,
          totalGamesPlayed: prev.totalGamesPlayed + 1,
          totalCorrect: prev.totalCorrect + entry.correctCount,
          totalAnswered: prev.totalAnswered + entry.totalQuestions,
          highestStreak: Math.max(prev.highestStreak, entry.bestStreak),
          lifetimeScore: prev.lifetimeScore + entry.score,
          masteredIds: nextMastered,
        };
      });

      const rankIdx = updatedBoard.findIndex((item) => item.id === entry.id);
      return rankIdx >= 0 ? rankIdx + 1 : updatedBoard.length;
    },
    []
  );

  const handlePlayCategory = useCallback((cat: CategoryId | 'mixed') => {
    setSelectedCategory(cat);
    setActiveView('arena');
    setAutoStartSignal((s) => s + 1);
  }, []);

  const handleQuickPlay = useCallback(() => {
    setActiveView('arena');
    setAutoStartSignal((s) => s + 1);
  }, []);

  const handleResetLeaderboard = useCallback(() => {
    const reset = resetPlayerLeaderboardRuns();
    setLeaderboard(reset);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#0A111E] text-slate-100">
      <TopNav
        activeView={activeView}
        onNavigate={setActiveView}
        onQuickPlay={handleQuickPlay}
      />

      <DesktopInstallBanner />

      <main className="flex-1">
        {activeView === 'arena' && (
          <QuizArena
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            profile={profile}
            onToggleSound={handleToggleSound}
            onCompleteRun={handleCompleteRun}
            onOpenSubjects={() => setActiveView('categories')}
            onOpenLeaderboard={() => setActiveView('leaderboard')}
            autoStartSignal={autoStartSignal}
          />
        )}

        {activeView === 'categories' && (
          <CategoriesView
            profile={profile}
            onPlayCategory={handlePlayCategory}
          />
        )}

        {activeView === 'leaderboard' && (
          <LeaderboardView
            entries={leaderboard}
            currentPlayerName={profile.name}
            onResetLeaderboard={handleResetLeaderboard}
            onStartQuickPlay={handleQuickPlay}
          />
        )}

        {activeView === 'profile' && (
          <ProfileView
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onToggleSound={handleToggleSound}
          />
        )}
      </main>

      <footer className="mt-12 border-t border-white/10 bg-[#080E19]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-slate-400 sm:flex-row sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt="Quizzora App Icon"
              referrerPolicy="no-referrer"
              className="h-6 w-6 rounded-md border border-white/15 object-cover"
            />
            <p>Quizzora · 1,726 verified questions across 8 subjects</p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={() => setActiveView('categories')}
              className="hover:text-white transition-colors"
            >
              Subjects
            </button>
            <button
              type="button"
              onClick={() => setActiveView('leaderboard')}
              className="hover:text-white transition-colors"
            >
              Leaderboard
            </button>
            <button
              type="button"
              onClick={() => setActiveView('profile')}
              className="hover:text-white transition-colors"
            >
              Profile
            </button>
          </div>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
