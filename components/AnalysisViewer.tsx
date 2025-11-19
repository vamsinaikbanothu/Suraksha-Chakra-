
import React, { useState } from 'react';
import { FileWithPreview, SafetyReportData, DisasterAnalysis } from '../types';
import { ChevronLeftIcon, ChevronRightIcon, ZoomInIcon, XIcon, AlertTriangleIcon, FileTextIcon, ExpandIcon, DownloadIcon, ShieldAlertIcon } from './Icons';
import { FileUploader } from './FileUploader';
import { SafetyStandardsReference } from './SafetyStandardsReference';
import { SAFETY_STANDARDS_LIST } from '../constants';

// Declare types for window-injected libraries
declare global {
  interface Window {
    jspdf: { jsPDF: new (orientation?: string, unit?: string, format?: string) => any };
  }
}

interface AnalysisViewerProps {
    files: FileWithPreview[];
    reports: (SafetyReportData | null)[];
    currentIndex: number;
    setCurrentIndex: (index: number) => void;
    isAnalyzing: boolean;
    onFilesSelected: (files: FileList) => void;
}

const ReportSection: React.FC<{ title: string; items: string[] | undefined; color: string; }> = ({ title, items, color }) => {
    if (!items || items.length === 0) return null;
    return (
        <div className="mb-4 rounded-lg bg-gray-800/70 border border-gray-700 shadow-lg animate-fade-in" style={{ animationDelay: `${Math.random() * 0.3}s` }}>
            <div className="p-4 border-b border-gray-700">
              <h3 className={`text-lg font-semibold`} style={{ color }}>
                  {title}
              </h3>
            </div>
            <div className="p-4">
              <ul className="space-y-3 text-gray-300">
                  {items.map((item, i) => <li key={i} className="flex items-start animate-fade-in" style={{ animationDelay: `${i * 75}ms` }}>
                    <span className="mr-3 mt-1 text-xs" style={{ color }}>●</span>
                    <span>{item}</span>
                  </li>)}
              </ul>
            </div>
        </div>
    );
};

const DisasterAlert: React.FC<{ disaster: DisasterAnalysis; audioUrl?: string }> = ({ disaster, audioUrl }) => {
    if (disaster.alert_type !== 'critical') return null;

    return (
        <div className="mb-6 rounded-lg bg-red-900/30 border-2 border-red-600 shadow-[0_0_15px_rgba(220,38,38,0.5)] animate-pulse-border overflow-hidden">
            <div className="bg-red-600 p-3 flex items-center justify-between">
                <div className="flex items-center text-white">
                    <ShieldAlertIcon className="w-6 h-6 mr-2 animate-pulse" />
                    <h3 className="text-lg font-bold uppercase tracking-wider">Critical Disaster Alert</h3>
                </div>
                <div className="bg-white/20 px-2 py-1 rounded text-xs font-mono font-bold text-white">
                    SEVERITY: {disaster.severity?.toUpperCase() || 'HIGH'}
                </div>
            </div>
            <div className="p-4 space-y-3">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-grow">
                         <h4 className="text-red-400 font-bold mb-1">⚠️ {disaster.event_detected} DETECTED</h4>
                         <p className="text-gray-200 leading-relaxed border-l-4 border-red-500 pl-3 italic">
                            "{disaster.message}"
                         </p>
                         {disaster.instructions && (
                             <div className="mt-2 text-sm text-gray-400">
                                 <span className="font-semibold text-gray-300">Action:</span> {disaster.instructions}
                             </div>
                         )}
                    </div>
                </div>
                
                {audioUrl && (
                    <div className="mt-4 bg-gray-900/50 p-3 rounded-md border border-gray-700 flex flex-col sm:flex-row items-center gap-3">
                        <audio controls src={audioUrl} className="w-full h-10 outline-none" autoPlay />
                        <a 
                            href={audioUrl} 
                            download={`Disaster-Alert-${disaster.event_detected?.replace(/\s+/g, '-')}.wav`}
                            className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded text-sm font-bold transition-colors whitespace-nowrap w-full sm:w-auto"
                        >
                            <DownloadIcon className="w-4 h-4" />
                            Download Voice
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
};

const MediaPreview: React.FC<{ file: FileWithPreview }> = ({ file }) => {
    const [isZoomed, setIsZoomed] = useState(false);
    const isVideo = file.file.type.startsWith('video/');
    const isPdf = file.file.type === 'application/pdf';

    const renderPreview = () => {
      if (isPdf) {
        return (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900 text-gray-400">
            <FileTextIcon className="w-24 h-24 mb-4" />
            <p className="font-mono text-sm break-all px-4">{file.file.name}</p>
          </div>
        )
      }
      if (isVideo) {
        return <video controls src={file.preview} className="w-full h-full object-contain" />;
      }
      return <img src={file.preview} alt={file.file.name} className="w-full h-full object-contain" />;
    };

    return (
        <div className="relative w-full h-full bg-black rounded-lg overflow-hidden group">
            {renderPreview()}
            
            {!isPdf && (
                 <button onClick={() => setIsZoomed(true)} className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 outline-none">
                    {isVideo ? <ExpandIcon className="w-6 h-6" /> : <ZoomInIcon className="w-6 h-6" />}
                </button>
            )}

            {isZoomed && (
                <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center backdrop-blur-sm" onClick={() => setIsZoomed(false)}>
                    <button onClick={() => setIsZoomed(false)} className="absolute top-4 right-4 p-2 text-white bg-black/50 rounded-full z-50">
                        <XIcon className="w-8 h-8"/>
                    </button>
                    {isVideo ? (
                        <video controls autoPlay src={file.preview} className="max-w-[90vw] max-h-[90vh] object-contain" onClick={e => e.stopPropagation()}/>
                    ) : (
                        <img src={file.preview} alt="Zoomed preview" className="max-w-[90vw] max-h-[90vh] object-contain" onClick={e => e.stopPropagation()}/>
                    )}
                </div>
            )}
        </div>
    );
};


export const AnalysisViewer: React.FC<AnalysisViewerProps> = ({ files, reports, currentIndex, setCurrentIndex, isAnalyzing, onFilesSelected }) => {
    
    const generatePdf = async (targetFiles: FileWithPreview[], targetReports: (SafetyReportData | null)[]) => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = doc.internal.pageSize.getWidth();
        const pdfHeight = doc.internal.pageSize.getHeight();
        const margin = 15;
        const contentWidth = pdfWidth - 2 * margin;
        let yPos = 0;

        // --- PDF Helpers ---
        const drawHeader = () => {
            doc.setFillColor(31, 41, 55); // gray-800
            doc.rect(0, 0, pdfWidth, 25, 'F');
            doc.setFontSize(20);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(249, 115, 22); // orange-500
            doc.text('Suraksha Chakra', margin, 17);
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(156, 163, 175); // gray-400
            doc.text('AI-Powered Safety Analysis Report', margin + 55, 17);
            yPos = 35;
        };

        const drawFooter = (pageNumber: number, totalPages: number) => {
            doc.setFontSize(8);
            doc.setTextColor(156, 163, 175);
            const dateInfo = `Report generated on: ${new Date().toLocaleString()}`;
            doc.text(dateInfo, margin, pdfHeight - 10);
            doc.text(`Page ${pageNumber} of ${totalPages}`, pdfWidth - margin, pdfHeight - 10, { align: 'right' });
        };

        const checkPageBreak = (heightNeeded: number) => {
            if (yPos + heightNeeded > pdfHeight - margin - 10) {
                doc.addPage();
                yPos = margin;
                return true;
            }
            return false;
        };

        const drawSection = (title: string, items: string[] | undefined, color: { r: number, g: number, b: number }) => {
            if (!items || items.length === 0) return;

            checkPageBreak(20);

            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(color.r, color.g, color.b);
            doc.text(title, margin, yPos);
            yPos += 8;

            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');

            items.forEach(item => {
                const splitText = doc.splitTextToSize(item, contentWidth - 5);
                const textHeight = splitText.length * 5;
                
                checkPageBreak(textHeight + 5);
                
                doc.setTextColor(color.r, color.g, color.b);
                doc.text('•', margin, yPos, { baseline: 'top' });
                doc.setTextColor(80, 80, 80);
                doc.text(splitText, margin + 5, yPos);
                yPos += textHeight + 2;
            });
            yPos += 5;
        };

        // --- Loop through files ---
        for (let i = 0; i < targetFiles.length; i++) {
            const currentFile = targetFiles[i];
            const currentReport = targetReports[i];

            if (!currentReport || currentReport.error) continue;

            if (i > 0) doc.addPage();

            // Page 1 for this file: Cover Page
            yPos = 0;
            drawHeader();
            
            doc.setFontSize(24);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            doc.text('Safety Analysis Report', pdfWidth / 2, yPos, { align: 'center' });
            yPos += 15;

            // File Info Box
            doc.setDrawColor(200, 200, 200);
            doc.setFillColor(245, 245, 245);
            doc.roundedRect(margin, yPos, contentWidth, 28, 3, 3, 'FD');
            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            doc.text('File Name:', margin + 5, yPos + 7);
            doc.text('File Size:', margin + 5, yPos + 14);
            doc.text('File Type:', margin + 5, yPos + 21);
            doc.setTextColor(0, 0, 0);
            doc.text(doc.splitTextToSize(currentFile.file.name, contentWidth - 35), margin + 30, yPos + 7);
            doc.text(`${(currentFile.file.size / 1024).toFixed(2)} KB`, margin + 30, yPos + 14);
            doc.text(currentFile.file.type, margin + 30, yPos + 21);
            yPos += 35;

            // Disaster Section
            if (currentReport.disaster?.alert_type === 'critical') {
                doc.setFillColor(220, 38, 38); // Red
                doc.roundedRect(margin, yPos, contentWidth, 30, 2, 2, 'F');
                doc.setTextColor(255, 255, 255);
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(14);
                doc.text('⚠️ CRITICAL DISASTER ALERT', margin + 5, yPos + 8);
                doc.setFontSize(11);
                doc.setFont('helvetica', 'normal');
                doc.text(`DETECTED: ${currentReport.disaster.event_detected}`, margin + 5, yPos + 15);
                
                const msg = doc.splitTextToSize(`"${currentReport.disaster.message}"`, contentWidth - 10);
                doc.text(msg, margin + 5, yPos + 22);
                yPos += 35 + (msg.length * 4);
            }

            // Image Preview in PDF
            const isImage = currentFile.file.type.startsWith('image/');
            if (isImage) {
                try {
                    const img = new Image();
                    img.src = currentFile.preview;
                    await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
                    const imgAspectRatio = img.naturalWidth / img.naturalHeight;
                    let imgWidth = contentWidth;
                    let imgHeight = imgWidth / imgAspectRatio;
                    const maxImgHeight = pdfHeight - yPos - margin - 15;
                    if (imgHeight > maxImgHeight) {
                        imgHeight = maxImgHeight;
                        imgWidth = imgHeight * imgAspectRatio;
                    }
                    const xOffset = (pdfWidth - imgWidth) / 2;
                    doc.addImage(img, 'PNG', xOffset, yPos, imgWidth, imgHeight);
                    yPos += imgHeight + 10;
                } catch (e) {
                    // Ignore image error
                }
            }
            
            // Findings
            checkPageBreak(60);
            drawSection('✅ Safety Measures Followed', currentReport.green, { r: 34, g: 197, b: 94 });
            drawSection('❌ Safety Violations', currentReport.red, { r: 239, g: 68, b: 68 });
            drawSection('🛡️ Mitigations', currentReport.mitigations, { r: 245, g: 158, b: 11 });

            // Detailed Standards Breakdown
            doc.addPage();
            yPos = margin;
            drawHeader(); // Re-draw header on the new page
            yPos = 40;

            doc.setFontSize(16);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            doc.text('Detailed IS Code Compliance Analysis', margin, yPos);
            yPos += 15;
            
            // Loop through all standards for this specific file's report
            SAFETY_STANDARDS_LIST.forEach((std) => {
                const analysis = currentReport.standards_breakdown?.find(a => a.code.includes(std.code.split(':')[0]));
                
                let statusText = "NOT APPLICABLE";
                let statusColor = { r: 156, g: 163, b: 175 }; // gray
                let obsText = "No relevant content detected.";

                if (analysis) {
                    if (analysis.status === 'compliant') {
                        statusText = "COMPLIANT";
                        statusColor = { r: 34, g: 197, b: 94 }; // green
                        obsText = analysis.observation;
                    } else if (analysis.status === 'violation') {
                        statusText = "VIOLATION DETECTED";
                        statusColor = { r: 239, g: 68, b: 68 }; // red
                        obsText = analysis.observation;
                    } else {
                        obsText = analysis.observation;
                    }
                }

                // Estimate height needed for this block
                const splitObs = doc.splitTextToSize(obsText, contentWidth - 6);
                const blockHeight = 20 + (splitObs.length * 5) + 5;

                checkPageBreak(blockHeight);

                // Background Box
                doc.setDrawColor(220, 220, 220);
                doc.setFillColor(252, 252, 252);
                doc.roundedRect(margin, yPos, contentWidth, blockHeight - 2, 2, 2, 'FD');

                // Standard Title
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 0, 0);
                doc.text(std.code, margin + 4, yPos + 7);
                
                // Standard Desc
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(9);
                doc.setTextColor(100, 100, 100);
                const titleWidth = doc.getTextWidth(std.code);
                doc.text(std.title, margin + 6 + titleWidth, yPos + 7);

                // Status Badge
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(statusColor.r, statusColor.g, statusColor.b);
                doc.text(statusText, pdfWidth - margin - 5, yPos + 7, { align: 'right' });

                // Observation Text
                yPos += 12;
                doc.setFontSize(10);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(50, 50, 50);
                doc.text(splitObs, margin + 4, yPos);
                
                yPos += (splitObs.length * 5) + 8;
            });
        }

        // Footer numbering
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            drawFooter(i, pageCount);
        }

        const filename = targetFiles.length === 1 
            ? `Detailed-Safety-Report-${targetFiles[0].file.name.split('.')[0]}.pdf` 
            : `Consolidated-Site-Safety-Report-${new Date().toISOString().slice(0,10)}.pdf`;

        doc.save(filename);
    };

    const handleDownloadSinglePdf = () => {
        if (files[currentIndex] && reports[currentIndex]) {
            generatePdf([files[currentIndex]], [reports[currentIndex]]);
        }
    };

    const handleDownloadAllPdf = () => {
        generatePdf(files, reports);
    };

    if (files.length === 0) {
        return (
            <div className="flex-grow grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[calc(100vh-250px)]">
                <div className="flex flex-col bg-gray-800/50 rounded-lg border border-gray-700 animate-scale-in" style={{ animationDelay: '300ms' }}>
                    <FileUploader onFilesSelected={onFilesSelected} />
                </div>
                <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700 flex flex-col items-center justify-center text-center animate-scale-in" style={{ animationDelay: '400ms' }}>
                    <h2 className="text-2xl font-bold mb-4 text-gray-400">Safety Report</h2>
                    <p className="text-gray-500">Your detailed safety analysis will appear here once you select files and start the process.</p>
                </div>
            </div>
        );
    }
    
    const currentFile = files[currentIndex];
    const currentReport = reports[currentIndex];

    const goToPrev = () => setCurrentIndex(Math.max(0, currentIndex - 1));
    const goToNext = () => setCurrentIndex(Math.min(files.length - 1, currentIndex + 1));
    
    const hasMultipleFiles = files.length > 1;
    const anyReportsReady = reports.some(r => r !== null && !r.error);

    return (
        <div className="flex-grow grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[calc(100vh-250px)]">
            {/* Left side: Media preview */}
            <div className="flex flex-col bg-gray-800/50 rounded-lg p-4 border border-gray-700 h-fit sticky top-4">
                <div className="flex-grow relative min-h-[300px] md:min-h-[400px]">
                    {currentFile && <MediaPreview file={currentFile} />}
                </div>
                {hasMultipleFiles && (
                    <div className="flex items-center justify-center pt-4">
                        <button onClick={goToPrev} disabled={currentIndex === 0} className="p-2 rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors">
                            <ChevronLeftIcon className="w-6 h-6" />
                        </button>
                        <span className="font-mono text-center mx-4">{currentIndex + 1} / {files.length}</span>
                        <button onClick={goToNext} disabled={currentIndex === files.length - 1} className="p-2 rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors">
                            <ChevronRightIcon className="w-6 h-6" />
                        </button>
                    </div>
                )}
            </div>
            {/* Right side: Report */}
            <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700 overflow-y-auto flex flex-col">
                <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
                    <h2 className="text-2xl font-bold">Safety Report</h2>
                </div>
                <div className="flex-grow">
                    {isAnalyzing && currentIndex < files.length && !reports[currentIndex] && (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto"></div>
                                <p className="mt-4 text-gray-400">Analyzing: {files[currentIndex]?.file.name}</p>
                            </div>
                        </div>
                    )}
                    {currentReport ? (
                        currentReport.error ? (
                            <div className="flex flex-col items-center justify-center h-full text-red-400 text-center p-4">
                                 <AlertTriangleIcon className="w-12 h-12 mb-4" />
                                <p className="font-semibold text-lg">Analysis Failed</p>
                                <p className="text-sm">{currentReport.error}</p>
                            </div>
                        ) : (
                            <div className="animate-fade-in">
                               {currentReport.disaster && (
                                   <DisasterAlert disaster={currentReport.disaster} audioUrl={currentReport.audioUrl} />
                               )}
                               <ReportSection title="✅ Safety Measures Followed" items={currentReport.green} color="#22c55e" />
                               <ReportSection title="❌ Safety Violations" items={currentReport.red} color="#ef4444" />
                               <ReportSection title="🛡️ Mitigations" items={currentReport.mitigations} color="#f59e0b" />
                               
                               {/* Dynamic Standards Breakdown */}
                               <SafetyStandardsReference analysisData={currentReport.standards_breakdown} />
                            </div>
                        )
                    ) : !isAnalyzing && (
                         <div className="flex items-center justify-center h-full">
                            <p className="text-gray-500">Report will appear here once analysis starts.</p>
                        </div>
                    )}
                </div>
                 
                 <div className="flex flex-col gap-3 pt-4 mt-4 border-t border-gray-700">
                     {/* Download Single */}
                     {currentReport && !currentReport.error && (
                         <button
                            onClick={handleDownloadSinglePdf}
                            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-all duration-200 text-base hover:scale-105 active:scale-95"
                            title="Download PDF for this file only"
                        >
                            <DownloadIcon className="w-5 h-5" />
                            <span>Download This Report (PDF)</span>
                        </button>
                     )}
                     
                     {/* Download All - Only show if multiple files and analysis started/done */}
                     {hasMultipleFiles && anyReportsReady && (
                         <button
                            onClick={handleDownloadAllPdf}
                            disabled={isAnalyzing}
                            className="w-full flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 text-gray-200 font-bold py-2 px-4 rounded-md transition-all duration-200 text-base hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                            title={isAnalyzing ? "Wait for analysis to finish" : "Download combined PDF for all files"}
                        >
                            <FileTextIcon className="w-5 h-5" />
                            <span>
                                {isAnalyzing ? 'Analysis in Progress...' : 'Download Consolidated Report (All Files)'}
                            </span>
                        </button>
                     )}
                 </div>
            </div>
        </div>
    );
};
