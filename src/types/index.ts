export type Player = {
  id: string;
  name: string;
  nickname: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type Season = {
  id: string;
  name: string;
  started_at: string;
  ended_at: string | null;
  is_active: boolean;
  created_at: string;
};

export type Match = {
  id: string;
  played_at: string;
  location: string | null;
  notes: string | null;
  created_at: string;
  created_by: string | null;
  season_id: string | null;
};

export type MatchParticipant = {
  id: string;
  match_id: string;
  player_id: string;
  rank: number;
  final_score: number;
  points: number;
};

export type LeaderboardEntry = {
  id: string;
  name: string;
  nickname: string | null;
  avatar_url: string | null;
  total_points: number;
  total_score: number;
  total_games: number;
  total_rank_1: number;
  total_rank_2: number;
  total_rank_3: number;
  total_rank_4: number;
  total_wins: number;
  win_rate: number;
  recent_ranks?: number[];
};

// Achievement types
export type HighScoreEntry = {
  player_id: string;
  player_name: string;
  match_id: string;
  played_at: string;
  rank: number;
  final_score: number;
  season_name: string | null;
};

export type StreakEntry = {
  player_id: string;
  player_name: string;
  streak_length: number;
  start_match_id: string;
  end_match_id: string;
  start_date: string;
  end_date: string;
};

export type CenturyEntry = {
  player_id: string;
  player_name: string;
  season_id: string;
  season_name: string | null;
  total_points: number;
  total_games: number;
};

export type VeteranEntry = {
  player_id: string;
  player_name: string;
  total_games: number;
  tier: "Bronze" | "Silver" | "Gold";
};

export type MatchWithParticipants = Match & {
  participants: (MatchParticipant & { player: Player })[];
};

// Scoring function
export function computePoints(rank: number): number {
  if (rank === 1) return 5;
  if (rank === 2) return 3;
  if (rank === 3) return 2;
  return 0;
}
