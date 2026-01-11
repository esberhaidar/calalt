import { useState } from 'react';
import { Schedule } from '../types/schedule';
import { exportToICS, downloadICS } from '../utils/calendarExport';
import { format, addYears } from 'date-fns';
import { fr } from 'date-fns/locale';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Download, Calendar, CheckCircle, AlertCircle } from 'lucide-react';

interface ExportPanelProps {
  schedule: Schedule;
}

export default function ExportPanel({ schedule }: ExportPanelProps) {
  const [exportStartDate, setExportStartDate] = useState(schedule.startDate);
  const [exportEndDate, setExportEndDate] = useState(
    schedule.endDate || addYears(schedule.startDate, 1)
  );
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleExport = async () => {
    setIsExporting(true);
    setExportStatus(null);

    try {
      console.log('Starting export...', { schedule, exportStartDate, exportEndDate });
      const icsContent = await exportToICS(schedule, exportStartDate, exportEndDate);
      console.log('ICS content generated:', icsContent?.substring(0, 100));
      const filename = `${schedule.name.replace(/\s+/g, '_')}_${format(exportStartDate, 'yyyy-MM-dd')}.ics`;
      downloadICS(icsContent, filename);
      
      setExportStatus({
        type: 'success',
        message: 'Calendrier exporté avec succès !',
      });
    } catch (error) {
      console.error('Export error:', error);
      setExportStatus({
        type: 'error',
        message: error instanceof Error ? error.message : 'Échec de l\'export du calendrier',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Exporter le Planning</h2>

      <div className="space-y-6">
        {/* Export Format Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <Calendar className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-blue-900 mb-1">
                Format iCalendar (.ics)
              </h3>
              <p className="text-sm text-blue-800">
                Compatible avec Google Calendar, Apple Calendar, Outlook et la plupart des applications
                de calendrier. Chaque type de jour sera exporté comme un événement séparé.
              </p>
            </div>
          </div>
        </div>

        {/* Date Range Selection */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Plage de Dates à Exporter</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de Début
              </label>
              <DatePicker
                selected={exportStartDate}
                onChange={(date: Date) => setExportStartDate(date)}
                maxDate={exportEndDate}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                dateFormat="dd/MM/yyyy"
                locale={fr}
                weekStartsOn={1}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de Fin
              </label>
              <DatePicker
                selected={exportEndDate}
                onChange={(date: Date) => setExportEndDate(date)}
                minDate={exportStartDate}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                dateFormat="dd/MM/yyyy"
                locale={fr}
                weekStartsOn={1}
              />
            </div>
          </div>
        </div>

        {/* Schedule Summary */}
        <div className="border rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-900 mb-3">Résumé de l'Export</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Planning:</span>
              <span className="font-medium text-gray-900">{schedule.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Plage de Dates:</span>
              <span className="font-medium text-gray-900">
                {format(exportStartDate, 'd MMM yyyy', { locale: fr })} - {format(exportEndDate, 'd MMM yyyy', { locale: fr })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Type:</span>
              <span className="font-medium text-gray-900 capitalize">
                {schedule.pattern.type === 'multiWeek'
                  ? `Cycle de ${schedule.pattern.cycleLength} semaines`
                  : 'Hebdomadaire'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Types de Jour:</span>
              <span className="font-medium text-gray-900">
                {schedule.dayTypes.map(dt => dt.name).join(', ')}
              </span>
            </div>
          </div>
        </div>

        {/* Status Messages */}
        {exportStatus && (
          <div
            className={`p-4 rounded-lg flex items-start ${
              exportStatus.type === 'success'
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            {exportStatus.type === 'success' ? (
              <CheckCircle className="h-5 w-5 text-green-600 mr-2 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-600 mr-2 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <p
                className={`text-sm font-medium ${
                  exportStatus.type === 'success' ? 'text-green-800' : 'text-red-800'
                }`}
              >
                {exportStatus.type === 'success' ? 'Succès' : 'Erreur'}
              </p>
              <p
                className={`text-sm ${
                  exportStatus.type === 'success' ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {exportStatus.type === 'success' 
                  ? exportStatus.message === 'Calendar exported successfully!' 
                    ? 'Calendrier exporté avec succès !' 
                    : exportStatus.message
                  : exportStatus.message}
              </p>
            </div>
          </div>
        )}

        {/* Export Button */}
        <div className="flex justify-end">
          <button
            onClick={handleExport}
            disabled={isExporting || exportStartDate >= exportEndDate}
            className={`px-6 py-2 rounded-md flex items-center space-x-2 ${
              isExporting || exportStartDate >= exportEndDate
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`}
          >
            <Download className="h-4 w-4" />
            <span>{isExporting ? 'Exportation...' : 'Exporter le Calendrier'}</span>
          </button>
        </div>

        {/* Instructions */}
        <div className="border-t pt-4">
          <h3 className="text-sm font-medium text-gray-900 mb-2">Comment Importer</h3>
          <div className="text-sm text-gray-600 space-y-2">
            <div>
              <strong>Google Calendar:</strong> Allez dans Paramètres → Importer et exporter → Sélectionner un fichier →
              Choisissez le fichier .ics téléchargé
            </div>
            <div>
              <strong>Apple Calendar:</strong> Double-cliquez sur le fichier .ics ou glissez-le dans l'application
              Calendrier
            </div>
            <div>
              <strong>Outlook:</strong> Fichier → Ouvrir et exporter → Importer/Exporter → Importer iCalendar
              (.ics)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

