import jsPDF from 'jspdf';
import { Schedule } from '../types/schedule';
import { getMonthDays } from './recurrence';
import { format, getDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { getFrenchHolidays, isFrenchHoliday, FrenchHoliday } from './frenchHolidays';

/**
 * Export yearly calendar as PDF - improved layout with better month separation
 */
export function exportYearlyCalendarToPDF(schedule: Schedule, year: number, includeHolidays: boolean = false): void {
  const doc = new jsPDF('landscape', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 8;
  const contentWidth = pageWidth - 2 * margin;
  const contentHeight = pageHeight - 2 * margin;

  // Get French holidays if requested
  const holidays = includeHolidays ? getFrenchHolidays(year) : [];

  // Title section - more space from top
  doc.setFontSize(20);
  doc.setFont(undefined, 'bold');
  doc.text(schedule.name, pageWidth / 2, margin + 8, { align: 'center' });
  doc.setFontSize(14);
  doc.setFont(undefined, 'normal');
  doc.text(`Année ${year}`, pageWidth / 2, margin + 16, { align: 'center' });

  // Calculate grid dimensions for 12 months (4x3 layout - 4 months per row, 3 rows)
  // Reserve space for legend (20mm) and footer (8mm) at the bottom
  const legendAndFooterSpace = 20;
  const titleSpace = 32; // Increased to 32 for more separation
  const availableHeight = contentHeight - titleSpace - legendAndFooterSpace;
  const monthsPerRow = 4;
  const rows = 3;
  const monthWidth = (contentWidth - 6) / monthsPerRow; // -6 for spacing between months
  const monthHeight = availableHeight / rows;

  const dayNames = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const dayWidth = (monthWidth - 2) / 7; // -2 for padding
  const cellHeight = (monthHeight - 16) / 6; // -16 for month name and headers (increased from 14)

  // Generate months - 4 per row, 3 rows
  for (let month = 0; month < 12; month++) {
    const row = Math.floor(month / monthsPerRow);
    const col = month % monthsPerRow;
    const x = margin + col * (monthWidth + 1.5) + 1; // +1.5 for spacing between months
    const y = margin + titleSpace + row * (monthHeight + 0.8); // Use titleSpace for proper spacing

    const monthDate = new Date(year, month, 1);
    const monthDays = getMonthDays(schedule, monthDate);
    const dayMap = new Map(
      monthDays.map(d => [format(d.date, 'yyyy-MM-dd'), d])
    );

    const firstDay = getDay(monthDate);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = firstDay === 0 ? 6 : firstDay - 1; // Monday start

    // Month name header with background and border - taller header
    doc.setFillColor(245, 245, 245);
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.4);
    doc.rect(x - 1, y - 12, monthWidth - 1, 9, 'FD'); // Filled and Drawn - increased height from 7 to 9
    doc.setFontSize(13);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text(format(monthDate, 'MMMM', { locale: fr }), x + (monthWidth - 1) / 2, y - 5, { align: 'center' });

    // Day headers row with background - taller
    doc.setFillColor(250, 250, 250);
    doc.rect(x - 1, y + 0.5, monthWidth - 1, 5.5, 'F'); // Increased from 4.5 to 5.5
    doc.setFontSize(8);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(60, 60, 60);
    const headerY = y + 3.5; // Adjusted for taller header
    for (let i = 0; i < 7; i++) {
      const dayX = x + i * dayWidth;
      doc.text(dayNames[i], dayX + dayWidth / 2, headerY + 1, { align: 'center' });
    }

    // Calendar grid - calculate weeks needed
    const monthDaysArray = [];
    for (let i = 0; i < startOffset; i++) {
      monthDaysArray.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      monthDaysArray.push(new Date(year, month, i));
    }

    // Calculate number of weeks (rows) needed
    const totalCells = monthDaysArray.length;
    const weeksNeeded = Math.ceil(totalCells / 7);
    const actualCellHeight = (monthHeight - 16) / Math.max(weeksNeeded, 5); // Dynamic height (increased from 14 to 16)

    let currentRow = 0;
    let currentCol = 0;
    const startY = y + 5;

    monthDaysArray.forEach((date) => {
      if (currentCol === 7) {
        currentCol = 0;
        currentRow++;
      }

      const cellX = x + currentCol * dayWidth;
      const cellY = startY + currentRow * actualCellHeight;

      // Draw cell border
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.1);
      doc.rect(cellX, cellY - actualCellHeight + 0.5, dayWidth - 0.2, actualCellHeight - 0.5);

      if (date) {
        // Check if it's a holiday first (priority)
        const holiday = includeHolidays ? isFrenchHoliday(date, holidays) : null;
        const day = dayMap.get(format(date, 'yyyy-MM-dd'));
        
        // Fill with holiday color (red) if holiday, otherwise day type color or light gray
        if (holiday) {
          // Holiday - use red/orange color
          doc.setFillColor(255, 200, 200);
          doc.rect(cellX + 0.1, cellY - actualCellHeight + 0.6, dayWidth - 0.3, actualCellHeight - 0.7, 'F');
          // Border for holidays
          doc.setDrawColor(255, 100, 100);
          doc.setLineWidth(0.2);
          doc.rect(cellX + 0.1, cellY - actualCellHeight + 0.6, dayWidth - 0.3, actualCellHeight - 0.7);
        } else if (day) {
          const rgb = hexToRgb(day.dayType.color);
          if (rgb) {
            doc.setFillColor(rgb.r, rgb.g, rgb.b);
            doc.rect(cellX + 0.1, cellY - actualCellHeight + 0.6, dayWidth - 0.3, actualCellHeight - 0.7, 'F');
          }
        } else {
          doc.setFillColor(250, 250, 250);
          doc.rect(cellX + 0.1, cellY - actualCellHeight + 0.6, dayWidth - 0.3, actualCellHeight - 0.7, 'F');
        }

        // Day number - make it more visible
        doc.setFontSize(8);
        doc.setFont(undefined, date.getDate() <= 9 ? 'normal' : 'bold');
        doc.setTextColor(0, 0, 0);
        const dayText = date.getDate().toString();
        doc.text(dayText, cellX + dayWidth / 2, cellY - actualCellHeight / 2 + 1.5, { align: 'center' });

        // Day type abbreviation or holiday indicator
        if (holiday) {
          doc.setFontSize(6);
          doc.setFont(undefined, 'bold');
          doc.setTextColor(200, 0, 0);
          doc.text('F', cellX + dayWidth / 2, cellY - actualCellHeight / 2 + 5, { align: 'center' });
        } else if (day) {
          doc.setFontSize(6);
          doc.setFont(undefined, 'bold');
          doc.setTextColor(255, 255, 255);
          const abbrev = day.dayType.abbreviation || day.dayType.name.charAt(0);
          doc.text(abbrev, cellX + dayWidth / 2, cellY - actualCellHeight / 2 + 5, { align: 'center' });
        }
      }

      currentCol++;
    });
  }

  // Legend at bottom
  const legendY = margin + titleSpace + availableHeight + 5; // After title + months + spacing
  doc.setFontSize(9);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text('Légende:', margin, legendY);
  
  let legendX = margin + 18;
  
  // Add holiday legend if holidays are included
  if (includeHolidays) {
    doc.setFillColor(255, 200, 200);
    doc.setDrawColor(255, 100, 100);
    doc.setLineWidth(0.2);
    doc.rect(legendX, legendY - 3.5, 5, 5, 'FD');
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text('Jours fériés', legendX + 7, legendY);
    legendX += 35;
  }
  
  schedule.dayTypes.forEach((dt) => {
    const rgb = hexToRgb(dt.color);
    if (rgb) {
      // Colored square
      doc.setFillColor(rgb.r, rgb.g, rgb.b);
      doc.rect(legendX, legendY - 3.5, 5, 5, 'F');
      // Border around square
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.2);
      doc.rect(legendX, legendY - 3.5, 5, 5);
    }
    // Text
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(dt.name, legendX + 7, legendY);
    legendX += dt.name.length * 2.5 + 20;
  });

  // Footer - clean and simple
  const footerY = pageHeight - 5;
  
  // Generation date
  doc.setFontSize(6);
  doc.setTextColor(150, 150, 150);
  doc.text(`Généré le ${format(new Date(), 'dd/MM/yyyy à HH:mm', { locale: fr })}`, pageWidth / 2, footerY, { align: 'center' });
  
  // Pro option message - simple and clean at the very bottom
  doc.setFontSize(7);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text('Option Pro : Personnalisez vos calendriers pour votre établissement •', margin + 10, footerY + 3, { align: 'left' });
  doc.setTextColor(0, 100, 200);
  doc.text('contact@cojeco.fr', pageWidth - margin - 10, footerY + 3, { align: 'right' });

  // Save PDF
  const filename = `${schedule.name.replace(/\s+/g, '_')}_${year}.pdf`;
  doc.save(filename);
}

/**
 * Convert hex color to RGB
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}
