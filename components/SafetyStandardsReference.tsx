
import React from 'react';
import { SAFETY_STANDARDS_LIST } from '../constants';

export const SafetyStandardsReference: React.FC = () => {
  return (
    <div className="w-full max-w-6xl mx-auto mt-8 mb-12 animate-fade-in" style={{ animationDelay: '0.2s' }}>
      <h3 className="text-xl font-bold text-center mb-6 text-gray-300 font-sura tracking-wide uppercase">
        Referenced Indian Safety Standards
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SAFETY_STANDARDS_LIST.map((std, index) => (
          <div 
            key={index} 
            className="bg-gray-800/40 border border-gray-700 p-4 rounded-lg hover:bg-gray-800/60 transition-colors group"
          >
            <div className="flex items-start justify-between mb-2">
                <span className="font-mono text-orange-400 font-bold text-sm bg-orange-900/20 px-2 py-1 rounded border border-orange-900/50 group-hover:border-orange-500/50 transition-colors">
                    {std.code}
                </span>
            </div>
            <div className="text-gray-300 text-sm leading-snug">
                {std.title}
            </div>
          </div>
        ))}
      </div>
      <p className="text-center text-xs text-gray-500 mt-6">
        * The AI analysis references these codes to ensure compliance with Indian regulations.
      </p>
    </div>
  );
};
