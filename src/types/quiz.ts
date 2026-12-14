export type CategoryId =
  | 'science'
  | 'history'
  | 'geography'
  | 'technology'
  | 'mathematics'
  | 'literature'
  | 'sports'
  | 'general';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type QuizMode = 'standard' | 'blitz' | 'endless' | 'marathon';

export type CompactQuestionTuple = [
  question: string,
  optA: string,
  optB: string,
  optC: string,
  optD: string,
  answerIndex: 0 | 1 | 2 | 3,
  difficulty: Difficulty,
  explanation: string
];

export interface QuizQuestion {
  id: string;
  categoryId: CategoryId;
  question: string;
  options: [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  difficulty: Difficulty;
  explanation: string;
}

export interface CategoryMeta {
  id: CategoryId;
  title: string;
  subtitle: string;
  accentHex: string;
  accentBgClass: string;
  accentTextClass: string;
  accentBorderClass: string;
  topics: string[];
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  avatarColor: string;
  categoryId: CategoryId | 'mixed';
  categoryLabel: string;
  mode: QuizMode;
  score: number;
  correctCount: number;
  totalQuestions: number;
  accuracy: number;
  bestStreak: number;
  playedAt: string;
  isCurrentUser?: boolean;
}

export interface PlayerProfile {
  name: string;
  avatarColor: string;
  soundEnabled: boolean;
  totalGamesPlayed: number;
  totalCorrect: number;
  totalAnswered: number;
  highestStreak: number;
  lifetimeScore: number;
  masteredIds: Record<CategoryId, string[]>;
}
