import { soundEngine } from '../utils/soundEngine';

export type AppView = 'arena' | 'categories' | 'leaderboard' | 'profile';

interface TopNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onQuickPlay: () => void;
}

export function TopNav({ activeView, onNavigate, onQuickPlay }: TopNavProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'arena', label: 'Arena' },
    { id: 'categories', label: 'Subjects' },
    { id: 'leaderboard', label: 'Leaderboard' },
    { id: 'profile', label: 'Profile' },
  ];

  const handleNav = (id: AppView) => {
    soundEngine.playClick();
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A111E]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('arena')}
          className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-md"
        >
          Quizzora
        </button>

        {/* Zone 2: Concise single-line text navigation links */}
        <nav className="flex items-center gap-4 sm:gap-7 overflow-x-auto" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded ${
                  isActive
                    ? 'text-amber-300'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-amber-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onQuickPlay();
            }}
            className="rounded-lg bg-amber-500 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            Quick Play
          </button>
        </div>
      </div>
    </header>
  );
}
