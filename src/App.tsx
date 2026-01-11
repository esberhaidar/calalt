import { useState, useCallback } from 'react';
import { Schedule } from './types/schedule';
import ManualScheduleEditor from './components/ManualScheduleEditor';
import PreviewView from './components/PreviewView';
import ExportPanel from './components/ExportPanel';
import { Calendar, Eye, Download } from 'lucide-react';

type View = 'create' | 'preview' | 'export';

function App() {
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [currentView, setCurrentView] = useState<View>('create');

  const handleScheduleCreated = useCallback((newSchedule: Schedule) => {
    setSchedule(newSchedule);
    setCurrentView('preview');
  }, []);

  const handleScheduleUpdated = useCallback((updatedSchedule: Schedule) => {
    setSchedule(updatedSchedule);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Pro Option Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center space-x-2 text-sm">
            <span className="font-semibold">Option Pro disponible :</span>
            <span>Personnalisez vos calendriers pour votre établissement</span>
            <span>•</span>
            <a 
              href="mailto:contact@cojeco.fr" 
              className="underline hover:text-blue-200 font-medium"
            >
              Contactez-nous à contact@cojeco.fr
            </a>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Calendar className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Calalt</h1>
              <span className="text-sm text-gray-500">Gestionnaire de Planning</span>
            </div>
            {schedule && (
              <div className="text-sm text-gray-600">
                <span className="font-medium">{schedule.name}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1">
            <button
              onClick={() => setCurrentView('create')}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                currentView === 'create'
                  ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Calendar className="inline h-4 w-4 mr-2" />
              Créer un Planning
            </button>
            {schedule && (
              <>
                <button
                  onClick={() => setCurrentView('preview')}
                  className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                    currentView === 'preview'
                      ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Eye className="inline h-4 w-4 mr-2" />
                  Aperçu
                </button>
                <button
                  onClick={() => setCurrentView('export')}
                  className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                    currentView === 'export'
                      ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Download className="inline h-4 w-4 mr-2" />
                  Exporter
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'create' && (
          <ManualScheduleEditor
            schedule={schedule}
            onScheduleCreated={handleScheduleCreated}
            onScheduleUpdated={handleScheduleUpdated}
          />
        )}
        {currentView === 'preview' && schedule && (
          <PreviewView schedule={schedule} />
        )}
        {currentView === 'export' && schedule && (
          <ExportPanel schedule={schedule} />
        )}
      </main>
    </div>
  );
}

export default App;

