
import React from 'react';
import { useState, useCallback, useRef } from 'react';
import { AnalysisViewer } from './components/AnalysisViewer';
import { analyzeFile } from './services/geminiService';
import { SafetyReportData, AppStatus, FileWithPreview, AppSettings } from './types';
import { Header } from './components/Header';
import { ProgressBar } from './components/ProgressBar';
import { StatusBar } from './components/StatusBar';
import { ProcessInfographic } from './components/ProcessInfographic';
import { SafetyStandardsReference } from './components/SafetyStandardsReference';
import { CapabilitiesExplorer } from './components/CapabilitiesExplorer';
import { SettingsPanel } from './components/SettingsPanel';

const App: React.FC = () => {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [reports, setReports] = useState<(SafetyReportData | null)[]>([]);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('Select files to begin analysis.');
  const [customPrompt, setCustomPrompt] = useState('');
  
  // Default settings
  const [settings, setSettings] = useState<AppSettings>({
      enableDisasterCheck: true,
      fastMode: false // Default to Detailed (Pro) mode for quality
  });
  
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleFilesSelected = (selectedFiles: FileList) => {
    if (status === AppStatus.ANALYZING) {
      stopAnalysis();
    }

    files.forEach(f => URL.revokeObjectURL(f.preview));

    const newFiles = Array.from(selectedFiles).map(file => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    if (newFiles.length === 0) {
        setFiles([]);
        setStatus(AppStatus.IDLE);
        setStatusMessage('Select files to begin analysis.');
        return;
    }

    setFiles(newFiles);
    setReports(new Array(newFiles.length).fill(null));
    setCurrentFileIndex(0);
    setProgress(0);
    setStatus(AppStatus.READY);
    setStatusMessage(`${newFiles.length} file(s) loaded. Ready to start analysis.`);
  };

  const startAnalysis = useCallback(async () => {
    if (files.length === 0 || status === AppStatus.ANALYZING) return;

    setStatus(AppStatus.ANALYZING);
    setProgress(0);
    setCurrentFileIndex(0);
    const newReports = new Array(files.length).fill(null);
    setReports(newReports);

    abortControllerRef.current = new AbortController();
    const { signal } = abortControllerRef.current;
    
    for (let i = 0; i < files.length; i++) {
        if (signal.aborted) {
            setStatusMessage('Analysis stopped by user.');
            setStatus(AppStatus.STOPPED);
            setProgress(p => p); 
            return;
        }
        
        setCurrentFileIndex(i);
        const overallProgressStart = ((i) / files.length) * 100;
        setProgress(overallProgressStart);
        setStatusMessage(`[${i+1}/${files.length}] Analyzing: ${files[i].file.name}`);

        try {
            const report = await analyzeFile(
                files[i].file, 
                customPrompt, 
                settings, // Pass the current settings
                (p, m) => {
                  if (signal.aborted) return;
                  const fileProgress = p / 100;
                  setProgress(overallProgressStart + (fileProgress * (100 / files.length)));
                  setStatusMessage(`[${i+1}/${files.length}] ${m}`);
                }
            );

            if (signal.aborted) {
              setStatusMessage('Analysis stopped by user.');
              setStatus(AppStatus.STOPPED);
              return;
            }

            newReports[i] = report;
            setReports([...newReports]);
        } catch (error) {
            console.error(`Error analyzing ${files[i].file.name}:`, error);
            if (!signal.aborted) {
              newReports[i] = { error: `An unexpected error occurred. Please try again.` };
              setReports([...newReports]);
            }
        }
    }
    
    if (!signal.aborted) {
      setProgress(100);
      setStatusMessage('Analysis complete! View your reports.');
      setStatus(AppStatus.DONE);
    }
  }, [files, status, customPrompt, settings]);

  const stopAnalysis = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setStatus(AppStatus.STOPPED);
    setStatusMessage('Stopping analysis... User requested interruption.');
  };

  const handleClearAll = () => {
    if (status === AppStatus.ANALYZING || files.length === 0) return;

    // Revoke object URLs to prevent memory leaks
    files.forEach(f => URL.revokeObjectURL(f.preview));

    setFiles([]);
    setReports([]);
    setCurrentFileIndex(0);
    setProgress(0);
    setStatus(AppStatus.IDLE);
    setStatusMessage('Select files to begin analysis.');
    setCustomPrompt('');
  };
  
  const handleStartAnalysisClick = () => {
    startAnalysis();
  };

  const isPrimaryButtonDisabled = !(status === AppStatus.READY || status === AppStatus.STOPPED);
  
  const primaryButtonText = 'Start Analysis';
  const primaryButtonClass = 'bg-green-600 hover:bg-green-700 disabled:bg-green-900/50 disabled:cursor-not-allowed';

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col p-4 md:p-8">
      <Header />
      
      <main className="flex-grow flex flex-col container mx-auto max-w-7xl mt-6">
        
        {/* Control Center: Settings & Progress */}
        <div 
            className="w-full bg-gray-800/50 rounded-lg p-4 mb-4 backdrop-blur-sm border border-gray-700 animate-slide-in-up" 
            style={{ animationDelay: '150ms' }}
        >
            {/* Mode Switches */}
            <SettingsPanel 
                settings={settings} 
                onSettingsChange={setSettings} 
                disabled={status === AppStatus.ANALYZING}
            />

            <div className="flex flex-col gap-4 border-t border-gray-700 pt-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <StatusBar message={statusMessage} status={status}/>
                    <div className="w-full sm:w-auto flex items-center gap-2 sm:gap-4 flex-shrink-0">
                        <ProgressBar progress={progress} />
                        
                        <button 
                          onClick={handleClearAll}
                          disabled={files.length === 0 || status === AppStatus.ANALYZING}
                          className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition-all duration-200 w-28 flex-shrink-0 hover:scale-105 active:scale-95 disabled:bg-gray-800/50 disabled:cursor-not-allowed"
                        >
                            Clear All
                        </button>

                        <button 
                          onClick={stopAnalysis} 
                          disabled={status !== AppStatus.ANALYZING}
                          className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-all duration-200 w-28 flex-shrink-0 hover:scale-105 active:scale-95 disabled:bg-red-900/50 disabled:cursor-not-allowed"
                        >
                            Stop
                        </button>

                        <button 
                          onClick={handleStartAnalysisClick} 
                          disabled={isPrimaryButtonDisabled}
                          className={`text-white font-bold py-2 px-4 rounded-md transition-all duration-200 w-28 flex-shrink-0 hover:scale-105 active:scale-95 ${primaryButtonClass}`}
                        >
                            {primaryButtonText}
                        </button>
                    </div>
                </div>
                <div>
                  <input
                    type="text"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="Optional: What should I look for? (e.g., 'Focus on electrical hazards')"
                    className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-sm text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                    disabled={status === AppStatus.ANALYZING}
                  />
                </div>
            </div>
        </div>

        <AnalysisViewer
          files={files}
          reports={reports}
          currentIndex={currentFileIndex}
          setCurrentIndex={setCurrentFileIndex}
          isAnalyzing={status === AppStatus.ANALYZING}
          onFilesSelected={handleFilesSelected}
        />
        
        {files.length === 0 && (
            <>
                <ProcessInfographic />
                <CapabilitiesExplorer />
                <SafetyStandardsReference analysisData={undefined} />
            </>
        )}

      </main>
    </div>
  );
};

export default App;
