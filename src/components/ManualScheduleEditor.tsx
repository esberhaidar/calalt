import { useState, useEffect } from 'react';
import { Schedule, RecurrencePattern } from '../types/schedule';
import { createDefaultSchedule } from '../utils/defaults';
import { validatePattern } from '../utils/recurrence';
import { addYears } from 'date-fns';
import { fr } from 'date-fns/locale';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Save } from 'lucide-react';

interface ManualScheduleEditorProps {
  schedule: Schedule | null;
  onScheduleCreated: (schedule: Schedule) => void;
  onScheduleUpdated: (schedule: Schedule) => void;
}

// Semaine commence le lundi (index 0 = Lundi)
// JavaScript getDay(): Dimanche=0, Lundi=1, ..., Samedi=6
// Notre mapping: Lundi=0, Mardi=1, ..., Dimanche=6
const DAY_NAMES = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const DAY_ABBREVS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

// Convert our index (0=Monday, 6=Sunday) to JavaScript day (0=Sunday, 1=Monday...)
function indexToJsDay(index: number): number {
  return index === 6 ? 0 : index + 1; // 6 -> 0 (Sunday), 0 -> 1 (Monday), etc.
}

export default function ManualScheduleEditor({
  schedule,
  onScheduleCreated,
  onScheduleUpdated,
}: ManualScheduleEditorProps) {
  const [currentSchedule, setCurrentSchedule] = useState<Schedule>(
    schedule || createDefaultSchedule()
  );
  const [scheduleName, setScheduleName] = useState(currentSchedule.name);
  const [patternType, setPatternType] = useState<'weekly' | 'multiWeek'>(
    currentSchedule.pattern.type
  );
  const [cycleLength, setCycleLength] = useState(
    currentSchedule.pattern.cycleLength || 2
  );
  const [startDate, setStartDate] = useState(currentSchedule.startDate);
  const [endDate, setEndDate] = useState<Date | null>(
    currentSchedule.endDate || addYears(currentSchedule.startDate, 1)
  );

  useEffect(() => {
    if (schedule) {
      setCurrentSchedule(schedule);
      setScheduleName(schedule.name);
      setPatternType(schedule.pattern.type);
      setCycleLength(schedule.pattern.cycleLength || 2);
      setStartDate(schedule.startDate);
      setEndDate(schedule.endDate || addYears(schedule.startDate, 1));
    }
  }, [schedule]);

  const handleDayTypeClick = (dayIndex: number, weekOffset: number = 0) => {
    // Convert our index to JavaScript day for storage
    const jsDay = indexToJsDay(dayIndex);
    
    // For weekly pattern, weekOffset should be undefined, so normalize it
    const normalizedWeekOffset = patternType === 'weekly' ? undefined : weekOffset;
    
    const existingIndex = currentSchedule.pattern.days.findIndex(
      d => {
        const dWeekOffset = patternType === 'weekly' ? undefined : d.weekOffset;
        return d.dayOfWeek === jsDay && dWeekOffset === normalizedWeekOffset;
      }
    );

    const newDays = [...currentSchedule.pattern.days];

    if (existingIndex >= 0) {
      // Cycle through day types
      const current = newDays[existingIndex];
      const currentTypeIndex = currentSchedule.dayTypes.findIndex(
        dt => dt.id === current.dayTypeId
      );
      const nextTypeIndex = (currentTypeIndex + 1) % currentSchedule.dayTypes.length;
      const nextType = currentSchedule.dayTypes[nextTypeIndex];

      newDays[existingIndex] = {
        ...current,
        dayTypeId: nextType.id,
      };
    } else {
      // Add new assignment (default to first day type)
      newDays.push({
        dayOfWeek: jsDay,
        weekOffset: patternType === 'multiWeek' ? weekOffset : undefined,
        dayTypeId: currentSchedule.dayTypes[0].id,
      });
    }

    updatePattern({ ...currentSchedule.pattern, days: newDays });
  };

  const removeDayAssignment = (dayIndex: number, weekOffset: number = 0) => {
    const jsDay = indexToJsDay(dayIndex);
    const normalizedWeekOffset = patternType === 'weekly' ? undefined : weekOffset;
    const newDays = currentSchedule.pattern.days.filter(
      d => {
        const dWeekOffset = patternType === 'weekly' ? undefined : d.weekOffset;
        return !(d.dayOfWeek === jsDay && dWeekOffset === normalizedWeekOffset);
      }
    );
    updatePattern({ ...currentSchedule.pattern, days: newDays });
  };

  const updatePattern = (pattern: RecurrencePattern) => {
    // Normalize days based on current pattern type
    let normalizedDays = pattern.days;
    
    if (patternType === 'weekly') {
      // For weekly, remove weekOffset and remove duplicates by dayOfWeek
      normalizedDays = pattern.days
        .map(d => ({ ...d, weekOffset: undefined }))
        .filter((day, index, self) =>
          index === self.findIndex(d => d.dayOfWeek === day.dayOfWeek)
        );
    } else {
      // For multiWeek, ensure weekOffset is set (default to 0) and remove duplicates
      const seen = new Set<string>();
      normalizedDays = pattern.days
        .map(d => ({ ...d, weekOffset: d.weekOffset ?? 0 }))
        .filter(day => {
          const key = `${day.dayOfWeek}-${day.weekOffset}`;
          if (seen.has(key)) {
            return false;
          }
          seen.add(key);
          return true;
        });
    }

    const normalizedPattern = {
      ...pattern,
      days: normalizedDays,
    };

    const updated = {
      ...currentSchedule,
      pattern: normalizedPattern,
      updatedAt: new Date(),
    };
    setCurrentSchedule(updated);
  };

  const handleSave = () => {
    // Normalize days based on pattern type before validation
    let normalizedDays = currentSchedule.pattern.days;
    
    if (patternType === 'weekly') {
      // For weekly, remove weekOffset and remove duplicates by dayOfWeek
      normalizedDays = currentSchedule.pattern.days
        .map(d => ({ ...d, weekOffset: undefined }))
        .filter((day, index, self) =>
          index === self.findIndex(d => d.dayOfWeek === day.dayOfWeek)
        );
    } else {
      // For multiWeek, ensure weekOffset is set (default to 0)
      normalizedDays = currentSchedule.pattern.days.map(d => ({
        ...d,
        weekOffset: d.weekOffset ?? 0,
      }));
    }

    const pattern: RecurrencePattern = {
      type: patternType,
      cycleLength: patternType === 'multiWeek' ? cycleLength : undefined,
      days: normalizedDays,
    };

    const validation = validatePattern(pattern);
    if (!validation.valid) {
      alert(validation.error);
      return;
    }

    if (!endDate) {
      alert('La date de fin est obligatoire');
      return;
    }

    const updated: Schedule = {
      ...currentSchedule,
      name: scheduleName,
      pattern,
      startDate,
      endDate: endDate,
      updatedAt: new Date(),
    };

    if (schedule) {
      onScheduleUpdated(updated);
    } else {
      onScheduleCreated(updated);
    }
  };

  const getDayTypeForCell = (dayIndex: number, weekOffset: number = 0) => {
    const jsDay = indexToJsDay(dayIndex);
    const normalizedWeekOffset = patternType === 'weekly' ? undefined : weekOffset;
    const assignment = currentSchedule.pattern.days.find(
      d => {
        const dWeekOffset = patternType === 'weekly' ? undefined : d.weekOffset;
        return d.dayOfWeek === jsDay && dWeekOffset === normalizedWeekOffset;
      }
    );
    if (assignment) {
      return currentSchedule.dayTypes.find(dt => dt.id === assignment.dayTypeId);
    }
    return null;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Créer un Planning</h2>

      {/* Schedule Name */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Nom du Planning
        </label>
        <input
          type="text"
          value={scheduleName}
          onChange={e => setScheduleName(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          placeholder="Mon Planning"
        />
      </div>

      {/* Pattern Type */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Type de Récurrence
        </label>
        <div className="flex space-x-4">
          <label className="flex items-center">
            <input
              type="radio"
              checked={patternType === 'weekly'}
              onChange={() => {
                setPatternType('weekly');
                // Clean up days when switching to weekly - remove weekOffset
                const cleanedDays = currentSchedule.pattern.days.map(d => ({
                  ...d,
                  weekOffset: undefined,
                }));
                // Remove duplicates by dayOfWeek
                const uniqueDays = cleanedDays.filter((day, index, self) =>
                  index === self.findIndex(d => d.dayOfWeek === day.dayOfWeek)
                );
                updatePattern({ ...currentSchedule.pattern, type: 'weekly', days: uniqueDays });
              }}
              className="mr-2"
            />
            Hebdomadaire (se répète chaque semaine)
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              checked={patternType === 'multiWeek'}
              onChange={() => {
                setPatternType('multiWeek');
                // When switching to multiWeek, keep days but ensure weekOffset is set
                const updatedDays = currentSchedule.pattern.days.map(d => ({
                  ...d,
                  weekOffset: d.weekOffset ?? 0,
                }));
                updatePattern({ ...currentSchedule.pattern, type: 'multiWeek', days: updatedDays });
              }}
              className="mr-2"
            />
            Cycle multi-semaines
          </label>
        </div>
        {patternType === 'multiWeek' && (
          <div className="mt-3">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Longueur du Cycle (semaines)
            </label>
            <input
              type="number"
              min="2"
              max="12"
              value={cycleLength}
              onChange={e => setCycleLength(parseInt(e.target.value) || 2)}
              className="w-32 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        )}
      </div>

      {/* Date Range */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date de Début *
          </label>
          <DatePicker
            selected={startDate}
            onChange={(date: Date) => setStartDate(date)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            dateFormat="dd/MM/yyyy"
            locale={fr}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date de Fin *
          </label>
          <DatePicker
            selected={endDate}
            onChange={(date: Date | null) => setEndDate(date)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            dateFormat="dd/MM/yyyy"
            locale={fr}
            minDate={startDate}
            required
          />
        </div>
      </div>

      {/* Day Type Legend */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Types de Jour (cliquer pour faire défiler)
        </label>
        <div className="flex flex-wrap gap-2">
          {currentSchedule.dayTypes.map(dt => (
            <div
              key={dt.id}
              className="px-3 py-1 rounded-md text-sm font-medium text-white"
              style={{ backgroundColor: dt.color }}
            >
              {dt.name}
            </div>
          ))}
        </div>
      </div>

      {/* Schedule Grid */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Assigner les Types de Jour (cliquer sur les cellules pour faire défiler, clic droit pour supprimer)
        </label>
        {patternType === 'weekly' ? (
          <div className="grid grid-cols-7 gap-2">
            {DAY_NAMES.map((_, index) => {
              const dayType = getDayTypeForCell(index);
              return (
                <div key={index} className="text-center">
                  <div className="text-xs font-medium text-gray-600 mb-1">
                    {DAY_ABBREVS[index]}
                  </div>
                  <button
                    onClick={() => handleDayTypeClick(index)}
                    onContextMenu={e => {
                      e.preventDefault();
                      removeDayAssignment(index);
                    }}
                    className={`w-full h-16 rounded-md border-2 transition-all ${
                      dayType
                        ? 'text-white font-medium'
                        : 'border-gray-300 bg-gray-50 text-gray-400 hover:bg-gray-100'
                    }`}
                    style={
                      dayType
                        ? {
                            backgroundColor: dayType.color,
                            borderColor: dayType.color,
                          }
                        : {}
                    }
                  >
                    {dayType ? dayType.abbreviation || dayType.name : '—'}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {Array.from({ length: cycleLength }, (_, weekIdx) => (
              <div key={weekIdx}>
                <h3 className="text-sm font-medium text-gray-700 mb-2">
                  Semaine {weekIdx + 1}
                </h3>
                <div className="grid grid-cols-7 gap-2">
                  {DAY_NAMES.map((_, dayIdx) => {
                    const dayType = getDayTypeForCell(dayIdx, weekIdx);
                    return (
                      <div key={dayIdx} className="text-center">
                        <div className="text-xs font-medium text-gray-600 mb-1">
                          {DAY_ABBREVS[dayIdx]}
                        </div>
                        <button
                          onClick={() => handleDayTypeClick(dayIdx, weekIdx)}
                          onContextMenu={e => {
                            e.preventDefault();
                            removeDayAssignment(dayIdx, weekIdx);
                          }}
                          className={`w-full h-16 rounded-md border-2 transition-all ${
                            dayType
                              ? 'text-white font-medium'
                              : 'border-gray-300 bg-gray-50 text-gray-400 hover:bg-gray-100'
                          }`}
                          style={
                            dayType
                              ? {
                                  backgroundColor: dayType.color,
                                  borderColor: dayType.color,
                                }
                              : {}
                          }
                        >
                          {dayType ? dayType.abbreviation || dayType.name : '—'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center space-x-2"
        >
          <Save className="h-4 w-4" />
          <span>{schedule ? 'Mettre à Jour' : 'Créer le Planning'}</span>
        </button>
      </div>
    </div>
  );
}
