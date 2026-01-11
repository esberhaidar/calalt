import { Schedule, ScheduleDay, DayAssignment, RecurrencePattern } from '../types/schedule';
import { addDays, addWeeks, isBefore, isAfter, startOfWeek, getDay, format } from 'date-fns';

/**
 * Generate all schedule days for a given schedule within a date range
 */
export function generateScheduleDays(
  schedule: Schedule,
  startDate: Date,
  endDate: Date
): ScheduleDay[] {
  const days: ScheduleDay[] = [];
  const scheduleStart = new Date(schedule.startDate);
  const scheduleEnd = schedule.endDate ? new Date(schedule.endDate) : null;

  let currentDate = new Date(Math.max(scheduleStart.getTime(), startDate.getTime()));
  const finalEndDate = scheduleEnd
    ? new Date(Math.min(scheduleEnd.getTime(), endDate.getTime()))
    : endDate;

  const dayTypeMap = new Map(schedule.dayTypes.map(dt => [dt.id, dt]));

  if (schedule.pattern.type === 'weekly') {
    // Weekly pattern
    while (currentDate <= finalEndDate) {
      if (currentDate >= scheduleStart && (!scheduleEnd || currentDate <= scheduleEnd)) {
        const dayOfWeek = getDay(currentDate);
        const assignment = schedule.pattern.days.find(d => d.dayOfWeek === dayOfWeek);
        
        if (assignment) {
          const dayType = dayTypeMap.get(assignment.dayTypeId);
          if (dayType) {
            days.push({
              date: new Date(currentDate),
              dayTypeId: assignment.dayTypeId,
              dayType: dayType,
            });
          }
        }
      }
      currentDate = addDays(currentDate, 1);
    }
  } else if (schedule.pattern.type === 'multiWeek') {
    // Multi-week cycle pattern
    const cycleLength = schedule.pattern.cycleLength || 2;
    const cycleStart = startOfWeek(scheduleStart, { weekStartsOn: 1 }); // Monday
    
    // Pre-calculate milliseconds per week for better performance
    const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;
    
    while (currentDate <= finalEndDate) {
      if (currentDate >= scheduleStart && (!scheduleEnd || currentDate <= scheduleEnd)) {
        const weeksSinceStart = Math.floor(
          (currentDate.getTime() - cycleStart.getTime()) / MS_PER_WEEK
        );
        const weekOffset = weeksSinceStart % cycleLength;
        const dayOfWeek = getDay(currentDate);
        
        const assignment = schedule.pattern.days.find(
          d => d.dayOfWeek === dayOfWeek && d.weekOffset === weekOffset
        );
        
        if (assignment) {
          const dayType = dayTypeMap.get(assignment.dayTypeId);
          if (dayType) {
            days.push({
              date: new Date(currentDate),
              dayTypeId: assignment.dayTypeId,
              dayType: dayType,
            });
          }
        }
      }
      currentDate = addDays(currentDate, 1);
    }
  }

  return days;
}

/**
 * Get schedule days for a specific week
 */
export function getWeekDays(schedule: Schedule, weekStart: Date): ScheduleDay[] {
  const weekEnd = addDays(weekStart, 6);
  return generateScheduleDays(schedule, weekStart, weekEnd);
}

/**
 * Get schedule days for a specific month
 */
export function getMonthDays(schedule: Schedule, monthStart: Date): ScheduleDay[] {
  // Calculate exact month end date instead of approximating
  const year = monthStart.getFullYear();
  const month = monthStart.getMonth();
  const monthEnd = new Date(year, month + 1, 0); // Last day of the month
  return generateScheduleDays(schedule, monthStart, monthEnd);
}

/**
 * Validate a recurrence pattern
 */
export function validatePattern(pattern: RecurrencePattern): { valid: boolean; error?: string } {
  if (pattern.type === 'multiWeek' && (!pattern.cycleLength || pattern.cycleLength < 2)) {
    return { valid: false, error: 'Multi-week cycles must be at least 2 weeks' };
  }
  
  if (pattern.days.length === 0) {
    return { valid: false, error: 'Pattern must have at least one day assignment' };
  }

  // Check for duplicate assignments
  // For weekly patterns, weekOffset should be undefined
  // For multiWeek patterns, weekOffset is required
  const seen = new Set<string>();
  for (const day of pattern.days) {
    let key: string;
    if (pattern.type === 'weekly') {
      // For weekly, ignore weekOffset (should be undefined)
      key = `${day.dayOfWeek}`;
    } else {
      // For multiWeek, include weekOffset
      key = `${day.dayOfWeek}-${day.weekOffset ?? 0}`;
    }
    if (seen.has(key)) {
      return { valid: false, error: 'Duplicate day assignment found' };
    }
    seen.add(key);
  }

  return { valid: true };
}

