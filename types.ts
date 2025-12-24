
export interface StudyLog {
  date: string; // YYYY-MM-DD
  status: boolean;
  intensity: number; // 1-4 for levels
  duration: number; // in minutes
  note?: string;
}

export type GoalType = 'daily' | 'weekly';

export interface StudyGoal {
  type: GoalType;
  targetMinutes: number;
}

export interface AppState {
  logs: Record<string, StudyLog>;
  goal: StudyGoal;
}
