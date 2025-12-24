
export interface StudyLog {
  date: string; // YYYY-MM-DD
  status: boolean;
  intensity: number; // 0 for none, 1-4 for levels (mapped to colors)
  note?: string;
}

export interface AppState {
  logs: Record<string, StudyLog>;
  streak: number;
  totalDays: number;
}
