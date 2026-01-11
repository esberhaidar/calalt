import { format, getDay, addDays, startOfYear, endOfYear, isSameDay } from 'date-fns';

export interface FrenchHoliday {
  date: Date;
  name: string;
  fixed: boolean; // true if same date every year
}

/**
 * Get French public holidays (jours fériés) for a given year
 */
export function getFrenchHolidays(year: number): FrenchHoliday[] {
  const holidays: FrenchHoliday[] = [];

  // Fixed holidays (same date every year)
  holidays.push({ date: new Date(year, 0, 1), name: 'Jour de l\'an', fixed: true });
  holidays.push({ date: new Date(year, 4, 1), name: 'Fête du Travail', fixed: true });
  holidays.push({ date: new Date(year, 4, 8), name: 'Victoire 1945', fixed: true });
  holidays.push({ date: new Date(year, 6, 14), name: 'Fête nationale', fixed: true });
  holidays.push({ date: new Date(year, 7, 15), name: 'Assomption', fixed: true });
  holidays.push({ date: new Date(year, 10, 1), name: 'Toussaint', fixed: true });
  holidays.push({ date: new Date(year, 10, 11), name: 'Armistice 1918', fixed: true });
  holidays.push({ date: new Date(year, 11, 25), name: 'Noël', fixed: true });

  // Easter-based holidays (variable dates)
  const easter = calculateEaster(year);
  
  // Easter Monday (Lundi de Pâques)
  holidays.push({ 
    date: addDays(easter, 1), 
    name: 'Lundi de Pâques', 
    fixed: false 
  });
  
  // Ascension (39 days after Easter, always a Thursday)
  holidays.push({ 
    date: addDays(easter, 39), 
    name: 'Ascension', 
    fixed: false 
  });
  
  // Whit Monday (50 days after Easter)
  holidays.push({ 
    date: addDays(easter, 50), 
    name: 'Lundi de Pentecôte', 
    fixed: false 
  });

  return holidays.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/**
 * Calculate Easter date using the Computus algorithm
 */
function calculateEaster(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  
  return new Date(year, month - 1, day);
}

/**
 * Check if a date is a French holiday
 */
export function isFrenchHoliday(date: Date, holidays: FrenchHoliday[]): FrenchHoliday | null {
  return holidays.find(h => isSameDay(h.date, date)) || null;
}

