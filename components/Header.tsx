import React from 'react';
import { ShieldCheckIcon } from './Icons';

export const Header: React.FC = () => {
  return (
    <header className="text-center animate-slide-in-up">
      <div className="inline-flex items-center bg-gray-800/50 px-6 py-3 rounded-lg border border-gray-700 backdrop-blur-sm">
        <ShieldCheckIcon className="w-8 h-8 text-orange-400 mr-3" />
        <h1 className="font-sura text-3xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-orange-400 to-amber-300 text-transparent bg-clip-text animate-text-gradient-flow">
          Suraksha Chakra
        </h1>
      </div>
      <p className="mt-3 text-gray-400 max-w-2xl mx-auto">
        Upload construction site images, videos, or PDFs to get an instant AI-powered safety analysis based on Indian safety codes.
      </p>
    </header>
  );
};