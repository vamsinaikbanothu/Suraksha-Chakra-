
import React from 'react';
import { SAFETY_STANDARDS_LIST } from '../constants';
import { StandardAnalysis } from '../types';
import { CheckCircleIcon, AlertTriangleIcon } from './Icons';

interface SafetyStandardsReferenceProps {
  analysisData?: StandardAnalysis[];
}

export const SafetyStandardsReference: React.FC<SafetyStandardsReferenceProps> = ({ analysisData }) => {
  
  // Helper to merge static list with analysis data
  const getCardContent = (std: { code: string, title: string }) => {
    if (!analysisData) {
      return {
        status: 'idle',
        text: std.title,
        borderColor: 'border-gray-700',
        bgColor: 'bg-gray-800/40',
        textColor: 'text-gray-300'
      };
    }

    // Fuzzy match code to handle slight AI formatting variations
    const analysis = analysisData.find(a => a.code.includes(std.code.split(':')[0]));

    if (!analysis || analysis.status === 'not_applicable') {
      return {
        status: 'na',
        text: analysis ? analysis.observation : "No relevant activity detected.",
        borderColor: 'border-gray-700/50',
        bgColor: 'bg-gray-800/20',
        textColor: 'text-gray-500'
      };
    }

    if (analysis.status === 'compliant') {
      return {
        status: 'compliant',
        text: analysis.observation,
        borderColor: 'border-green-500',
        bgColor: 'bg-green-900/20',
        textColor: 'text-green-200'
      };
    }

    if (analysis.status === 'violation') {
      return {
        status: 'violation',
        text: analysis.observation,
        borderColor: 'border-red-500',
        bgColor: 'bg-red-900/20',
        textColor: 'text-red-200'
      };
    }

    return { status: 'unknown', text: std.title, borderColor: 'border-gray-700', bgColor: 'bg-gray-800', textColor: 'text-gray-400' };
  };

  return (
    <div className="w-full mt-8 mb-8 animate-fade-in" style={{ animationDelay: '0.2s' }}>
      <h3 className="text-xl font-bold text-center mb-6 text-gray-300 font-sura tracking-wide uppercase">
        {analysisData ? "Detailed IS Code Compliance Analysis" : "Referenced Indian Safety Standards"}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SAFETY_STANDARDS_LIST.map((std, index) => {
          const content = getCardContent(std);
          
          return (
            <div 
              key={index} 
              className={`${content.bgColor} border ${content.borderColor} p-4 rounded-lg transition-all duration-300 flex flex-col h-full shadow-sm hover:shadow-md min-h-[140px]`}
            >
              <div className="flex items-start justify-between mb-3">
                  <div className="flex flex-col">
                      <span className={`font-mono font-bold text-sm px-2 py-1 rounded w-fit mb-1 border ${content.status === 'violation' ? 'bg-red-900/50 border-red-500 text-red-200' : content.status === 'compliant' ? 'bg-green-900/50 border-green-500 text-green-200' : 'bg-gray-700/50 border-gray-600 text-gray-300'}`}>
                          {std.code}
                      </span>
                      {analysisData && (
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">
                            {std.title.split('(')[0]}
                        </span>
                      )}
                  </div>
                  {content.status === 'compliant' && <CheckCircleIcon className="w-6 h-6 text-green-500 flex-shrink-0" />}
                  {content.status === 'violation' && <AlertTriangleIcon className="w-6 h-6 text-red-500 flex-shrink-0" />}
              </div>
              
              <div className="flex-grow">
                 {/* Title only shown large if idle */}
                 {!analysisData && (
                    <p className="text-xs text-gray-400 mb-1 font-medium uppercase tracking-wider">{std.title}</p>
                 )}
                 <p className={`${content.textColor} text-sm leading-relaxed font-medium`}>
                    {content.text}
                 </p>
              </div>
            </div>
          );
        })}
      </div>
      {!analysisData && (
        <p className="text-center text-xs text-gray-500 mt-6">
            * The AI analysis references these codes to ensure compliance with Indian regulations.
        </p>
      )}
    </div>
  );
};
