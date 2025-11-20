
import React from 'react';
import { SirenIcon, ZapIcon, BrainIcon, ShieldCheckIcon, ShieldAlertIcon } from './Icons';
import { AppSettings } from '../types';

interface SettingsPanelProps {
    settings: AppSettings;
    onSettingsChange: (newSettings: AppSettings) => void;
    disabled: boolean;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onSettingsChange, disabled }) => {
    
    const toggleDisaster = () => {
        if (disabled) return;
        onSettingsChange({ ...settings, enableDisasterCheck: !settings.enableDisasterCheck });
    };

    const toggleFastMode = () => {
        if (disabled) return;
        onSettingsChange({ ...settings, fastMode: !settings.fastMode });
    };

    return (
        <div className="flex flex-col sm:flex-row gap-4 mb-4 animate-fade-in" style={{ animationDelay: '100ms' }}>
            {/* Disaster Mode Switch */}
            <div 
                onClick={toggleDisaster}
                className={`flex-1 p-4 rounded-lg border cursor-pointer transition-all duration-300 flex items-center gap-4 group relative overflow-hidden
                ${settings.enableDisasterCheck 
                    ? 'bg-red-900/30 border-red-500/50 hover:bg-red-900/40' 
                    : 'bg-gray-800/50 border-gray-700 hover:bg-gray-800'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                <div className={`p-3 rounded-full transition-colors ${settings.enableDisasterCheck ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.6)]' : 'bg-gray-700 text-gray-400'}`}>
                    {settings.enableDisasterCheck ? <SirenIcon className="w-6 h-6 animate-pulse" /> : <ShieldCheckIcon className="w-6 h-6" />}
                </div>
                <div className="flex-grow relative z-10">
                    <h3 className={`font-bold ${settings.enableDisasterCheck ? 'text-red-300' : 'text-gray-300'}`}>
                        Disaster Detection
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                        {settings.enableDisasterCheck ? 'Mode ON: Scanning for critical life-threatening hazards.' : 'Mode OFF: Focusing only on standard code compliance.'}
                    </p>
                </div>
                <div className={`w-12 h-6 rounded-full relative transition-colors ${settings.enableDisasterCheck ? 'bg-red-600' : 'bg-gray-600'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${settings.enableDisasterCheck ? 'left-7' : 'left-1'}`}></div>
                </div>
            </div>

            {/* Speed Mode Switch */}
            <div 
                onClick={toggleFastMode}
                className={`flex-1 p-4 rounded-lg border cursor-pointer transition-all duration-300 flex items-center gap-4 group relative overflow-hidden
                ${settings.fastMode 
                    ? 'bg-blue-900/30 border-blue-500/50 hover:bg-blue-900/40' 
                    : 'bg-purple-900/20 border-purple-500/50 hover:bg-purple-900/30'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                <div className={`p-3 rounded-full transition-colors ${settings.fastMode ? 'bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.6)]' : 'bg-purple-600 text-white'}`}>
                    {settings.fastMode ? <ZapIcon className="w-6 h-6" /> : <BrainIcon className="w-6 h-6" />}
                </div>
                <div className="flex-grow relative z-10">
                    <h3 className={`font-bold ${settings.fastMode ? 'text-blue-300' : 'text-purple-300'}`}>
                        {settings.fastMode ? 'Turbo Mode' : 'Deep Scan Mode'}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                        {settings.fastMode 
                            ? 'Max Speed. Ideal for quick checks.' 
                            : 'Max Reasoning. Ideal for complex videos & docs.'}
                    </p>
                </div>
                 {/* Toggle UI */}
                 <div className={`w-12 h-6 rounded-full relative transition-colors ${settings.fastMode ? 'bg-blue-500' : 'bg-purple-600'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${settings.fastMode ? 'left-7' : 'left-1'}`}></div>
                </div>
            </div>
        </div>
    );
};
