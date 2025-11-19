
import React, { useState } from 'react';
import { 
    ShieldAlertIcon, 
    HardHatIcon, 
    ShovelIcon, 
    CubeIcon, 
    ZapIcon, 
    CraneIcon,
    ChevronRightIcon
} from './Icons';

const CAPABILITIES = [
    {
        id: 'disaster',
        label: 'Major Disasters',
        icon: ShieldAlertIcon,
        color: 'text-red-400',
        borderColor: 'border-red-500',
        bgActive: 'bg-red-900/40',
        description: 'Critical, life-threatening events that trigger immediate voice alerts.',
        detections: [
            { name: 'Structural Collapse', detail: 'Buckling columns, sagging beams, sudden deformation of formwork.' },
            { name: 'Fire & Explosion', detail: 'Visible flames, dense smoke (white/black), arc flashes.' },
            { name: 'Crane Failure', detail: 'Crane tilting, boom snapping, load dropping, outrigger failure.' },
            { name: 'Trench Cave-In', detail: 'Rapid soil movement, collapsing edges of excavation > 1.5m.' },
            { name: 'Fall from Height', detail: 'Workers falling, lifeline failure, scaffold collapse.' }
        ]
    },
    {
        id: 'ppe',
        label: 'PPE & Compliance',
        icon: HardHatIcon,
        color: 'text-yellow-400',
        borderColor: 'border-yellow-500',
        bgActive: 'bg-yellow-900/40',
        description: 'Standard personal protective equipment verification (Ref: IS 2925).',
        detections: [
            { name: 'Head Protection', detail: 'Absence of safety helmets (IS 2925). Differentiates colors.' },
            { name: 'Visibility', detail: 'Missing high-visibility reflective vests in active zones.' },
            { name: 'Fall Protection', detail: 'Missing safety harnesses for work above 2 meters.' },
            { name: 'Foot Protection', detail: 'Workers wearing sandals/slippers instead of safety boots.' }
        ]
    },
    {
        id: 'excavation',
        label: 'Excavation',
        icon: ShovelIcon,
        color: 'text-orange-400',
        borderColor: 'border-orange-500',
        bgActive: 'bg-orange-900/40',
        description: 'Earthwork safety standards (Ref: IS 3764).',
        detections: [
            { name: 'Shoring & Strutting', detail: 'Lack of support systems in trenches deeper than 1.5m.' },
            { name: 'Sloping', detail: 'Improper angle of repose for soil heaps (must be >1m away).' },
            { name: 'Barricading', detail: 'Missing warning tapes or guardrails around pit edges.' },
            { name: 'Access/Egress', detail: 'Lack of ladders or ramps for workers to exit trenches.' }
        ]
    },
    {
        id: 'scaffolding',
        label: 'Scaffolding',
        icon: CubeIcon,
        color: 'text-blue-400',
        borderColor: 'border-blue-500',
        bgActive: 'bg-blue-900/40',
        description: 'Work at height structures (Ref: IS 3696).',
        detections: [
            { name: 'Guardrails', detail: 'Missing top rails or mid-rails on working platforms.' },
            { name: 'Toe Boards', detail: 'Absence of toe boards to prevent tools falling.' },
            { name: 'Base Stability', detail: 'Scaffold legs on loose bricks or uneven ground (No base plate).' },
            { name: 'Planking', detail: 'Gaps in walking boards or non-secured planks.' }
        ]
    },
    {
        id: 'electrical',
        label: 'Electrical & Fire',
        icon: ZapIcon,
        color: 'text-purple-400',
        borderColor: 'border-purple-500',
        bgActive: 'bg-purple-900/40',
        description: 'Power safety and fire prevention (Ref: NBC 2016).',
        detections: [
            { name: 'Exposed Wiring', detail: 'Loose hanging cables, naked joints, "spaghetti" wiring.' },
            { name: 'Panel Safety', detail: 'Open DB boxes, missing danger signs, water near panels.' },
            { name: 'Fire Extinguishers', detail: 'Missing or blocked fire extinguishers in hot work zones.' },
            { name: 'Gas Cylinders', detail: 'Improper storage (horizontal stacking) of Acetylene/Oxygen.' }
        ]
    },
    {
        id: 'machinery',
        label: 'Machinery',
        icon: CraneIcon,
        color: 'text-gray-300',
        borderColor: 'border-gray-400',
        bgActive: 'bg-gray-700/40',
        description: 'Heavy equipment operation (Ref: IS 7205).',
        detections: [
            { name: 'Exclusion Zones', detail: 'Workers standing within swing radius of excavators/cranes.' },
            { name: 'Lifting Loads', detail: 'Unsecured loads, use of damaged slings/ropes.' },
            { name: 'Vehicle Safety', detail: 'Reversing without signalman, missing rollover protection.' }
        ]
    }
];

export const CapabilitiesExplorer: React.FC = () => {
    const [activeTab, setActiveTab] = useState(CAPABILITIES[0]);

    return (
        <div className="w-full max-w-6xl mx-auto mt-8 mb-8 animate-fade-in" style={{ animationDelay: '0.3s' }}>
             <div className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden backdrop-blur-sm">
                <div className="p-6 border-b border-gray-700">
                    <h3 className="text-xl font-bold text-white font-sura tracking-wide">DETECTION CAPABILITIES CATALOG</h3>
                    <p className="text-gray-400 text-sm mt-1">Explore the detailed breakdown of what the AI "sees" and analyzes.</p>
                </div>
                
                <div className="flex flex-col md:flex-row">
                    {/* Sidebar Tabs */}
                    <div className="w-full md:w-1/3 border-r border-gray-700 bg-gray-900/30">
                        {CAPABILITIES.map((cap) => (
                            <button
                                key={cap.id}
                                onClick={() => setActiveTab(cap)}
                                className={`w-full text-left px-6 py-4 flex items-center justify-between transition-all duration-200 border-l-4 ${
                                    activeTab.id === cap.id 
                                    ? `${cap.bgActive} ${cap.borderColor} text-white` 
                                    : 'border-transparent text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <cap.icon className={`w-5 h-5 ${activeTab.id === cap.id ? cap.color : 'text-gray-500'}`} />
                                    <span className="font-medium">{cap.label}</span>
                                </div>
                                {activeTab.id === cap.id && <ChevronRightIcon className="w-4 h-4 opacity-50" />}
                            </button>
                        ))}
                    </div>

                    {/* Content Area */}
                    <div className="w-full md:w-2/3 p-6 min-h-[400px] bg-gray-800/20">
                        <div className="mb-6">
                            <div className="flex items-center gap-3 mb-2">
                                <activeTab.icon className={`w-8 h-8 ${activeTab.color}`} />
                                <h2 className="text-2xl font-bold text-white">{activeTab.label} Analysis</h2>
                            </div>
                            <p className="text-gray-400 italic border-l-2 border-gray-600 pl-3">
                                {activeTab.description}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            {activeTab.detections.map((item, index) => (
                                <div 
                                    key={index} 
                                    className="bg-gray-900/50 border border-gray-700 rounded-lg p-4 hover:border-gray-500 transition-colors"
                                >
                                    <h4 className={`font-bold text-sm mb-1 ${activeTab.color}`}>{item.name}</h4>
                                    <p className="text-gray-300 text-sm leading-relaxed">{item.detail}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
             </div>
        </div>
    );
};
