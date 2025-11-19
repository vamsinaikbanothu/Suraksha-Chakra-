
import React from 'react';
import { UploadCloudIcon, BrainIcon, SirenIcon, ReportIcon } from './Icons';

export const ProcessInfographic: React.FC = () => {
  return (
    <div className="w-full max-w-6xl mx-auto mt-8 p-6 md:p-8 bg-gray-800/30 rounded-2xl border border-gray-700/50 backdrop-blur-sm animate-fade-in">
       <h3 className="text-xl font-bold text-center mb-10 text-gray-300 font-sura tracking-wide">HOW IT WORKS</h3>
       <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
          
          {/* Connector Line (Hidden on mobile) */}
          <div className="hidden md:block absolute top-10 left-[12%] right-[12%] h-1 bg-gray-700/50 -z-0"></div>

          {/* Step 1 */}
          <div className="flex flex-col items-center text-center relative z-10 group">
             <div className="w-20 h-20 bg-blue-900/40 rounded-2xl flex items-center justify-center border-2 border-blue-500/50 mb-4 shadow-[0_0_15px_rgba(59,130,246,0.2)] transition-all duration-300 group-hover:border-blue-400 group-hover:scale-110">
                <UploadCloudIcon className="w-10 h-10 text-blue-300" />
             </div>
             <h4 className="font-bold text-lg text-white">1. Upload Evidence</h4>
             <p className="text-sm text-gray-400 mt-2 leading-snug">Drag & Drop site photos, CCTV videos, or PDF documents.</p>
          </div>

           {/* Step 2 */}
          <div className="flex flex-col items-center text-center relative z-10 group">
             <div className="w-20 h-20 bg-purple-900/40 rounded-2xl flex items-center justify-center border-2 border-purple-500/50 mb-4 shadow-[0_0_15px_rgba(168,85,247,0.2)] transition-all duration-300 group-hover:border-purple-400 group-hover:scale-110">
                <BrainIcon className="w-10 h-10 text-purple-300" />
             </div>
             <h4 className="font-bold text-lg text-white">2. AI Analysis</h4>
             <p className="text-sm text-gray-400 mt-2 leading-snug">Gemini 2.5 scans for safety codes, PPE, and compliance.</p>
          </div>

           {/* Step 3 */}
          <div className="flex flex-col items-center text-center relative z-10 group">
             <div className="w-20 h-20 bg-red-900/40 rounded-2xl flex items-center justify-center border-2 border-red-500/50 mb-4 shadow-[0_0_15px_rgba(239,68,68,0.2)] transition-all duration-300 group-hover:border-red-400 group-hover:scale-110 animate-pulse">
                <SirenIcon className="w-10 h-10 text-red-300" />
             </div>
             <h4 className="font-bold text-lg text-white">3. Disaster Scan</h4>
             <p className="text-sm text-gray-400 mt-2 leading-snug">Detects fire, structural collapse, and critical hazards.</p>
          </div>

           {/* Step 4 */}
          <div className="flex flex-col items-center text-center relative z-10 group">
             <div className="w-20 h-20 bg-green-900/40 rounded-2xl flex items-center justify-center border-2 border-green-500/50 mb-4 shadow-[0_0_15px_rgba(34,197,94,0.2)] transition-all duration-300 group-hover:border-green-400 group-hover:scale-110">
                <ReportIcon className="w-10 h-10 text-green-300" />
             </div>
             <h4 className="font-bold text-lg text-white">4. Instant Results</h4>
             <p className="text-sm text-gray-400 mt-2 leading-snug">Get PDF reports and downloadable voice alerts.</p>
          </div>
       </div>
    </div>
  );
};
