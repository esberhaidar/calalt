export type DayType = 'school' | 'work' | 'off' | 'custom';

export interface DayTypeConfig {
  id: string;
  name: string;
  type: DayType;
  color: string;
  abbreviation?: string;
}

export interface RecurrencePattern {
  type: 'weekly' | 'multiWeek';
  cycleLength?: number; // For multi-week cycles (e.g., 2, 3, 4)
  days: DayAssignment[];
}

export interface DayAssignment {
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  weekOffset?: number; // For multi-week cycles (0 = first week, 1 = second week, etc.)
  dayTypeId: string;
}

export interface Schedule {
  id: string;
  name: string;
  dayTypes: DayTypeConfig[];
  pattern: RecurrencePattern;
  startDate: Date;
  endDate: Date | null; // null = infinite
  createdAt: Date;
  updatedAt: Date;
}

export interface ScheduleDay {
  date: Date;
  dayTypeId: string;
  dayType: DayTypeConfig;
}

