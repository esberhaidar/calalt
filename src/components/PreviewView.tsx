import { useState, useMemo } from 'react';
import { Schedule, ScheduleDay } from '../types/schedule';
import { generateScheduleDays, getWeekDays, getMonthDays } from '../utils/recurrence';
import { format, startOfWeek, addWeeks, addMonths, subWeeks, subMonths, startOfMonth, eachDayOfInterval, getDay, addDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Download } from 'lucide-react';
import { exportYearlyCalendarToPDF } from '../utils/pdfExport';
import { getFrenchHolidays, isFrenchHoliday } from '../utils/frenchHolidays';

interface PreviewViewProps {
  schedule: Schedule;
}

type ViewMode = 'week' | 'month' | 'year';

export default function PreviewView({ schedule }: PreviewViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [includeHolidays, setIncludeHolidays] = useState(false);

  // Memoize holidays calculation to avoid recalculating on every render
  const holidays = useMemo(() => {
    if (!includeHolidays) return [];
    return getFrenchHolidays(currentDate.getFullYear());
  }, [includeHolidays, currentDate.getFullYear()]);

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday
    const weekDays = getWeekDays(schedule, weekStart);
    const allDays = eachDayOfInterval({
      start: weekStart,
      end: addDays(weekStart, 6),
    });

    const dayMap = new Map(
      weekDays.map(d => [format(d.date, 'yyyy-MM-dd'), d])
    );

    return (
      <div className="grid grid-cols-7 gap-2">
        {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((dayName, idx) => {
          const realDate = allDays[idx];
          const day = dayMap.get(format(realDate, 'yyyy-MM-dd'));
          const holiday = includeHolidays ? isFrenchHoliday(realDate, holidays) : null;

          // Priority: holiday > day type
          const displayColor = holiday ? '#ffc8c8' : (day ? day.dayType.color : undefined);
          const displayText = holiday ? 'F' : (day ? day.dayType.abbreviation || day.dayType.name : '—');
          const title = holiday 
            ? `${format(realDate, 'd MMM', { locale: fr })}: ${holiday.name}`
            : day 
              ? `${format(realDate, 'd MMM', { locale: fr })}: ${day.dayType.name}`
              : format(realDate, 'd MMM', { locale: fr });

          return (
            <div key={idx} className="text-center">
              <div className="text-xs font-medium text-gray-600 mb-1">
                {dayName}
              </div>
              <div className="text-xs text-gray-500 mb-2">
                {format(realDate, 'd MMM', { locale: fr })}
              </div>
              <div
                className={`h-20 rounded-md border-2 flex items-center justify-center ${
                  displayColor
                    ? 'text-white font-medium'
                    : 'border-gray-200 bg-gray-50 text-gray-400'
                }`}
                style={
                  displayColor
                    ? {
                        backgroundColor: displayColor,
                        borderColor: holiday ? '#ff6464' : (day ? day.dayType.color : undefined),
                      }
                    : {}
                }
                title={title}
              >
                {displayText}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthDays = getMonthDays(schedule, monthStart);
    const dayMap = new Map(
      monthDays.map(d => [format(d.date, 'yyyy-MM-dd'), d])
    );

    const firstDay = getDay(monthStart);
    const daysInMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      0
    ).getDate();
    const startOffset = firstDay === 0 ? 6 : firstDay - 1; // Adjust for Monday start

    const days = [];
    // Empty cells for days before month starts
    for (let i = 0; i < startOffset; i++) {
      days.push(null);
    }
    // Days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
      days.push(date);
    }

    return (
      <div className="grid grid-cols-7 gap-1">
        {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(dayName => (
          <div key={dayName} className="text-center text-xs font-medium text-gray-600 py-2">
            {dayName}
          </div>
        ))}
        {days.map((date, idx) => {
          if (!date) {
            return <div key={`empty-${idx}`} className="h-16" />;
          }
          const holiday = includeHolidays ? isFrenchHoliday(date, holidays) : null;
          const day = dayMap.get(format(date, 'yyyy-MM-dd'));
          
          // Priority: holiday > day type
          const displayColor = holiday 
            ? '#ffc8c8' 
            : (day ? day.dayType.color : undefined);
          
          const title = holiday
            ? `${format(date, 'd MMM', { locale: fr })}: ${holiday.name}`
            : day
              ? `${format(date, 'd MMM', { locale: fr })}: ${day.dayType.name}`
              : format(date, 'd MMM', { locale: fr });
          
          return (
            <div
              key={idx}
              className={`h-16 rounded border flex flex-col items-center justify-center p-1 ${
                displayColor
                  ? 'text-white font-medium border-transparent'
                  : 'border-gray-200 bg-gray-50 text-gray-400'
              }`}
              style={
                displayColor
                  ? {
                      backgroundColor: displayColor,
                      border: holiday ? '1px solid #ff6464' : 'none',
                    }
                  : {}
              }
              title={title}
            >
              <div className="text-xs">{format(date, 'd')}</div>
              {holiday && (
                <div className="text-xs mt-0.5 font-bold" style={{ color: '#cc0000' }}>
                  F
                </div>
              )}
              {!holiday && day && (
                <div className="text-xs mt-0.5">
                  {day.dayType.abbreviation || day.dayType.name.charAt(0)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderYearView = () => {
    const year = currentDate.getFullYear();
    const months = Array.from({ length: 12 }, (_, i) => {
      const monthDate = new Date(year, i, 1);
      const monthDays = getMonthDays(schedule, monthDate);
      return { month: i, date: monthDate, days: monthDays };
    });

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {months.map(({ month, date, days }) => {
          const dayMap = new Map(
            days.map(d => [format(d.date, 'yyyy-MM-dd'), d])
          );
          const firstDay = getDay(date);
          const daysInMonth = new Date(year, month + 1, 0).getDate();
          const startOffset = firstDay === 0 ? 6 : firstDay - 1;

          const monthDays = [];
          for (let i = 0; i < startOffset; i++) {
            monthDays.push(null);
          }
          for (let i = 1; i <= daysInMonth; i++) {
            monthDays.push(new Date(year, month, i));
          }

          return (
            <div key={month} className="border rounded-lg p-3">
              <h3 className="text-sm font-medium text-gray-900 mb-2">
                {format(date, 'MMMM yyyy', { locale: fr })}
              </h3>
              <div className="grid grid-cols-7 gap-0.5 text-xs">
                {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((letter, dayIdx) => (
                  <div key={`${month}-day-${dayIdx}`} className="text-center text-gray-500 py-1">
                    {letter}
                  </div>
                ))}
                {monthDays.map((date, idx) => {
                  if (!date) {
                    return <div key={`${month}-empty-${idx}`} className="h-4" />;
                  }
                  const holiday = includeHolidays ? isFrenchHoliday(date, holidays) : null;
                  const day = dayMap.get(format(date, 'yyyy-MM-dd'));
                  
                  // Priority: holiday > day type
                  const displayColor = holiday 
                    ? '#ffc8c8' // Light red for holidays
                    : day 
                      ? day.dayType.color 
                      : undefined;
                  
                  const title = holiday
                    ? `${format(date, 'd MMM', { locale: fr })}: ${holiday.name}`
                    : day
                      ? `${format(date, 'd MMM', { locale: fr })}: ${day.dayType.name}`
                      : '';
                  
                  return (
                    <div
                      key={`${month}-day-${idx}-${format(date, 'yyyy-MM-dd')}`}
                      className={`h-4 rounded ${
                        !displayColor ? 'bg-gray-50' : ''
                      }`}
                      style={
                        displayColor
                          ? {
                              backgroundColor: displayColor,
                              border: holiday ? '1px solid #ff6464' : 'none',
                            }
                          : {}
                      }
                      title={title}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    if (viewMode === 'week') {
      setCurrentDate(direction === 'prev' ? subWeeks(currentDate, 1) : addWeeks(currentDate, 1));
    } else if (viewMode === 'month') {
      setCurrentDate(direction === 'prev' ? subMonths(currentDate, 1) : addMonths(currentDate, 1));
    } else {
      setCurrentDate(
        new Date(
          currentDate.getFullYear() + (direction === 'prev' ? -1 : 1),
          currentDate.getMonth(),
          1
        )
      );
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Aperçu du Planning</h2>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <label className="flex items-center space-x-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={includeHolidays}
                onChange={(e) => setIncludeHolidays(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Inclure les jours fériés</span>
            </label>
            {viewMode === 'year' && (
              <button
                onClick={() => exportYearlyCalendarToPDF(schedule, currentDate.getFullYear(), includeHolidays)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Exporter en PDF</span>
              </button>
            )}
          </div>
          <div className="flex border rounded-md">
            <button
              onClick={() => setViewMode('week')}
              className={`px-4 py-2 text-sm font-medium ${
                viewMode === 'week'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              Semaine
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`px-4 py-2 text-sm font-medium border-x ${
                viewMode === 'month'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              Mois
            </button>
            <button
              onClick={() => setViewMode('year')}
              className={`px-4 py-2 text-sm font-medium ${
                viewMode === 'year'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              Année
            </button>
          </div>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={() => navigateDate('prev')}
          className="p-2 rounded-md hover:bg-gray-100"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="text-lg font-medium text-gray-900">
          {viewMode === 'week' && format(currentDate, 'd MMMM yyyy', { locale: fr })}
          {viewMode === 'month' && format(currentDate, 'MMMM yyyy', { locale: fr })}
          {viewMode === 'year' && format(currentDate, 'yyyy')}
        </div>
        <button
          onClick={() => navigateDate('next')}
          className="p-2 rounded-md hover:bg-gray-100"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mb-6">
        {viewMode === 'week' && renderWeekView()}
        {viewMode === 'month' && renderMonthView()}
        {viewMode === 'year' && renderYearView()}
      </div>

      {/* Legend */}
      <div className="border-t pt-4">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Types de Jour</h3>
        <div className="flex flex-wrap gap-3">
          {includeHolidays && (
            <div className="flex items-center space-x-2">
              <div
                className="w-4 h-4 rounded border border-red-400"
                style={{ backgroundColor: '#ffc8c8' }}
              />
              <span className="text-sm text-gray-700">Jours fériés</span>
            </div>
          )}
          {schedule.dayTypes.map(dt => (
            <div key={dt.id} className="flex items-center space-x-2">
              <div
                className="w-4 h-4 rounded"
                style={{ backgroundColor: dt.color }}
              />
              <span className="text-sm text-gray-700">{dt.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

