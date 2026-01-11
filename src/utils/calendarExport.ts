import { createEvents } from 'ics';
import { Schedule } from '../types/schedule';
import { generateScheduleDays } from './recurrence';

/**
 * Export schedule to iCalendar (.ics) format
 */
export async function exportToICS(schedule: Schedule, startDate: Date, endDate: Date): Promise<string> {
  try {
    const scheduleDays = generateScheduleDays(schedule, startDate, endDate);
    
    if (scheduleDays.length === 0) {
      throw new Error('Aucun jour trouvé dans la plage de dates sélectionnée');
    }

    const events: Array<{
      start: [number, number, number, number, number];
      end: [number, number, number, number, number];
      title: string;
      description?: string;
    }> = [];

    // Group consecutive days of the same type
    const dayTypeMap = new Map(schedule.dayTypes.map(dt => [dt.id, dt]));
    
    let currentEvent: {
      start: [number, number, number, number, number];
      end: [number, number, number, number, number];
      title: string;
      description?: string;
    } | null = null;

    for (const day of scheduleDays) {
      const dayType = dayTypeMap.get(day.dayTypeId);
      if (!dayType) continue;

      const date = day.date;
      // Start at 8:00 AM
      const start: [number, number, number, number, number] = [
        date.getFullYear(),
        date.getMonth() + 1,
        date.getDate(),
        8, // 8 AM
        0, // minutes
      ];
      
      // End at 5:00 PM (17:00)
      const end: [number, number, number, number, number] = [
        date.getFullYear(),
        date.getMonth() + 1,
        date.getDate(),
        17, // 5 PM
        0, // minutes
      ];

      const title = dayType.name;
      const description = `Planning: ${schedule.name}`;

      // If this is a continuation of the previous event (same day type, consecutive days), extend it
      if (
        currentEvent &&
        currentEvent.title === title &&
        // Check if this day is the day after the current event ends
        (() => {
          const currentEndDate = new Date(
            currentEvent!.end[0],
            currentEvent!.end[1] - 1,
            currentEvent!.end[2]
          );
          const nextDay = new Date(currentEndDate);
          nextDay.setDate(nextDay.getDate() + 1);
          return (
            date.getFullYear() === nextDay.getFullYear() &&
            date.getMonth() === nextDay.getMonth() &&
            date.getDate() === nextDay.getDate()
          );
        })()
      ) {
        // Extend the end time to the end of this day (5 PM)
        currentEvent.end = end;
      } else {
        // Save previous event and start new one
        if (currentEvent) {
          events.push({
            start: currentEvent.start,
            end: currentEvent.end,
            title: currentEvent.title,
            description: currentEvent.description,
          });
        }
        currentEvent = { start, end, title, description };
      }
    }

    // Don't forget the last event
    if (currentEvent) {
      events.push({
        start: currentEvent.start,
        end: currentEvent.end,
        title: currentEvent.title,
        description: currentEvent.description,
      });
    }

    if (events.length === 0) {
      throw new Error('Aucun événement à exporter');
    }

    return new Promise((resolve, reject) => {
      createEvents(events, (error, value) => {
        if (error) {
          console.error('ICS export error:', error);
          reject(new Error(`Erreur lors de la génération du fichier ICS: ${error.message || 'Erreur inconnue'}`));
        } else if (value) {
          resolve(value);
        } else {
          reject(new Error('Échec de la génération du fichier ICS'));
        }
      });
    });
  } catch (error) {
    console.error('Export error:', error);
    throw error instanceof Error ? error : new Error('Erreur inconnue lors de l\'export');
  }
}

/**
 * Download ICS file
 */
export function downloadICS(content: string, filename: string = 'schedule.ics'): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

