import { DayTypeConfig, Schedule, RecurrencePattern } from '../types/schedule';

export const defaultDayTypes: DayTypeConfig[] = [
  {
    id: 'school',
    name: 'École',
    type: 'school',
    color: '#3b82f6',
    abbreviation: 'É',
  },
  {
    id: 'work',
    name: 'Travail',
    type: 'work',
    color: '#10b981',
    abbreviation: 'T',
  },
  {
    id: 'off',
    name: 'Repos',
    type: 'off',
    color: '#9ca3af',
    abbreviation: 'R',
  },
];

export function createDefaultSchedule(name: string = 'Mon Planning'): Schedule {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  const endDate = new Date(now.getFullYear() + 1, 11, 31); // End date is now required

  const pattern: RecurrencePattern = {
    type: 'weekly',
    days: [],
  };

  return {
    id: `schedule-${Date.now()}`,
    name,
    dayTypes: [...defaultDayTypes],
    pattern,
    startDate,
    endDate,
    createdAt: now,
    updatedAt: now,
  };
}

