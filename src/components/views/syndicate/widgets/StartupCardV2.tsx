```typescript
import React, { useMemo } from 'react';
import {
    BuildingOffice2Icon,
    MapPinIcon,
    CurrencyDollarIcon,
    UsersIcon,
    ChevronRightIcon,
    FlagIcon,
    ShieldCheckIcon,
    ExclamationTriangleIcon,
    LightBulbIcon,
    ChartBarIcon,
    UserGroupIcon,
} from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleSolidIcon } from '@heroicons/react/24/solid';

// --- Type Definitions ---

export type AIRiskFactor = {
    risk: string;
    severity: 'Low' | 'Medium' | 'High';
    category: 'Team' | 'Market' | 'Product' | 'Financial' | 'Traction';
};

export type AIScreening = {
    teamScore: number; // 0-100
    marketScore: number; // 0-100
    productScore: number; // 0-100
    tractionScore: number; // 0-100
    overallScore: number; // 0-100
};

export type StartupProfileV2 = {
    id: string;
    name: string;
    logoUrl: string;
    tagline: string;
    industry: string;
    location: string;
    fundingStage: string;
    lastFundingAmount: number;
    valuation: number;
    teamSize: number;
    dealLead: {
        name: string;
        avatarUrl: string;
    };
    status: 'Screening' | 'Due Diligence' | 'Committed' | 'Passed';
    aiScreening: AIScreening;
    aiRiskFactors: AIRiskFactor[];
};

interface StartupCardV2Props {
    startup: StartupProfileV2;
    onViewDetails: (id: string) => void;
}

// --- Helper Functions & Components ---

const getScoreColor = (score: number): string => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
};

const getSeverityStyles = (severity: AIRiskFactor['severity']): { icon: React.ReactNode; color: string } => {
    switch (severity) {
        case 'High':
            return { icon: <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />, color: 'text-red-300' };
        case 'Medium':
            return { icon: <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />, color: 'text-yellow-300' };
        case 'Low':
            return { icon: <ShieldCheckIcon className="h-5 w-5 text-green-400" />, color: 'text-green-300' };
        default:
            return { icon: <ExclamationTriangleIcon className="h-5 w-5 text-gray-400" />, color: 'text-gray-300' };
    }
};

const formatCurrency = (value: number): string => {
    if (value >= 1_000_000_000) {
        return `$${(value / 1_000_000_000).toFixed(1)}B`;
    }
    if (value >= 1_000_000) {
        return `$${(value / 1_000_000).toFixed(1)}M`;
    }
    if (value >= 1_000) {
        return `$${(value / 1_000).toFixed(1)}K`;
    }
    return `$${value}`;
};

const getStatusBadgeColor = (status: StartupProfileV2['status']): string => {
    switch (status) {
        case 'Screening': return 'bg-blue-600/50 text-blue-300 border-blue-500';
        case 'Due Diligence': return 'bg-yellow-600/50 text-yellow-300 border-yellow-500';
        case 'Committed': return 'bg-green-600/50 text-green-300 border-green-500';
        case 'Passed': return 'bg-red-600/50 text-red-300 border-red-500';
        default: return 'bg-gray-600/50 text-gray-300 border-gray-500';
    }
};


const CircularProgress: React.FC<{ score: number; size?: number; strokeWidth?: number }> = ({ score, size = 100, strokeWidth = 10 }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;
    const color = getScoreColor(score).replace('text-', ''); // Extract color name

    const colorMap: { [key: string]: string } = {
        'green-400': '#4ade80',
        'yellow-400': '#facc15',
        'orange-400': '#fb923c',
        'red-400': '#f87171'
    };

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg className="transform -rotate-90" width={size} height={size}>
                <circle
                    className="text-gray-700"
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                />
                <circle
                    stroke={colorMap[color]}
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    fill="transparent"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                    style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
                />
            </svg>
            <span className={`absolute inset-0 flex items-center justify-center text-2xl font-bold ${getScoreColor(score)}`}>
                {score}
            </span>
        </div>
    );
};


// --- Main Component ---

export const StartupCardV2: React.FC<StartupCardV2Props> = ({ startup, onViewDetails }) => {

    const highestSeverityRisk = useMemo(() => {
        if (startup.aiRiskFactors.length === 0) return null;
        return startup.aiRiskFactors.sort((a, b) => {
            const severityOrder = { 'High': 2, 'Medium': 1, 'Low': 0 };
            return severityOrder[b.severity] - severityOrder[a.severity];
        })[0];
    }, [startup.aiRiskFactors]);


    return (
        <div
            className="bg-gray-800/70 border border-gray-700 rounded-lg shadow-lg hover:shadow-cyan-500/10 hover:border-cyan-700 transition-all duration-300 ease-in-out flex flex-col cursor-pointer overflow-hidden"
            onClick={() => onViewDetails(startup.id)}
        >
            {/* Header */}
            <div className="p-4 flex items-start justify-between border-b border-gray-700 bg-gray-900/30">
                <div className="flex items-start space-x-3">
                    <img src={startup.logoUrl} alt={`${startup.name} logo`} className="w-12 h-12 rounded-md object-cover border-2 border-gray-600" />
                    <div>
                        <h3 className="text-lg font-bold text-white">{startup.name}</h3>
                        <p className="text-sm text-gray-400 italic">"{startup.tagline}"</p>
                    </div>
                </div>
                <div className="flex flex-col items-end flex-shrink-0 ml-2">
                     <span className={`px-2 py-1 text-xs font-semibold rounded-md border ${getStatusBadgeColor(startup.status)}`}>
                        {startup.status}
                    </span>
                    <div className="flex items-center space-x-2 mt-2" title={`Deal Lead: ${startup.dealLead.name}`}>
                        <span className="text-xs text-gray-500">{startup.dealLead.name.split(' ')[0]}</span>
                        <img src={startup.dealLead.avatarUrl} alt={startup.dealLead.name} className="w-6 h-6 rounded-full" />
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 flex-grow grid grid-cols-1 md:grid-cols-5 gap-4">
                {/* AI Screening Section */}
                <div className="md:col-span-2 flex flex-col items-center justify-center p-4 bg-gray-900/50 rounded-lg border border-gray-700">
                    <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-2">AI Pre-Screening</h4>
                    <CircularProgress score={startup.aiScreening.overallScore} size={110} strokeWidth={8} />
                    <div className="w-full grid grid-cols-2 gap-x-4 gap-y-2 mt-4 text-xs">
                       <div className="flex items-center space-x-1.5">
                           <UserGroupIcon className="h-4 w-4 text-gray-500" />
                           <span className="text-gray-400">Team:</span>
                           <span className={`font-bold ${getScoreColor(startup.aiScreening.teamScore)}`}>{startup.aiScreening.teamScore}</span>
                       </div>
                       <div className="flex items-center space-x-1.5">
                           <ChartBarIcon className="h-4 w-4 text-gray-500" />
                           <span className="text-gray-400">Market:</span>
                           <span className={`font-bold ${getScoreColor(startup.aiScreening.marketScore)}`}>{startup.aiScreening.marketScore}</span>
                       </div>
                       <div className="flex items-center space-x-1.5">
                           <LightBulbIcon className="h-4 w-4 text-gray-500" />
                           <span className="text-gray-400">Product:</span>
                           <span className={`font-bold ${getScoreColor(startup.aiScreening.productScore)}`}>{startup.aiScreening.productScore}</span>
                       </div>
                       <div className="flex items-center space-x-1.5">
                           <CheckCircleSolidIcon className="h-4 w-4 text-gray-500" />
                           <span className="text-gray-400">Traction:</span>
                           <span className={`font-bold ${getScoreColor(startup.aiScreening.tractionScore)}`}>{startup.aiScreening.tractionScore}</span>
                       </div>
                    </div>
                </div>

                {/* Details & Risks Section */}
                <div className="md:col-span-3 flex flex-col justify-between">
                    <div>
                        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                            <div className="flex items-center space-x-2 text-gray-300">
                                <BuildingOffice2Icon className="h-5 w-5 text-gray-500" />
                                <span>{startup.industry}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-gray-300">
                                <MapPinIcon className="h-5 w-5 text-gray-500" />
                                <span>{startup.location}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-gray-300">
                                <CurrencyDollarIcon className="h-5 w-5 text-gray-500" />
                                <span>{startup.fundingStage} ({formatCurrency(startup.lastFundingAmount)})</span>
                            </div>
                            <div className="flex items-center space-x-2 text-gray-300">
                                <UsersIcon className="h-5 w-5 text-gray-500" />
                                <span>Team of {startup.teamSize}</span>
                            </div>
                        </div>

                        {/* AI Risks */}
                        <div className="space-y-2">
                             <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">AI-Identified Risks</h4>
                             {startup.aiRiskFactors.length > 0 ? (
                                <ul className="space-y-1.5">
                                    {startup.aiRiskFactors.slice(0, 3).map((risk, index) => {
                                        const { icon, color } = getSeverityStyles(risk.severity);
                                        return (
                                            <li key={index} className="flex items-start space-x-2 text-sm">
                                                <div className="flex-shrink-0 pt-0.5">{icon}</div>
                                                <span className={color}>{risk.risk}</span>
                                            </li>
                                        );
                                    })}
                                    {startup.aiRiskFactors.length > 3 && (
                                         <li className="text-xs text-cyan-400 pl-7 hover:underline">
                                             + {startup.aiRiskFactors.length - 3} more...
                                         </li>
                                    )}
                                </ul>
                             ) : (
                                <div className="flex items-center space-x-2 text-sm text-green-400">
                                    <ShieldCheckIcon className="h-5 w-5"/>
                                    <span>No significant risks identified.</span>
                                </div>
                             )}
                        </div>
                    </div>

                </div>
            </div>

            {/* Footer */}
            <div className="p-3 bg-gray-900/30 flex justify-between items-center text-sm font-medium">
                <div className="flex space-x-2">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            alert(`Flagging ${startup.name}`);
                        }}
                        className="text-gray-400 hover:text-white flex items-center space-x-1 transition-colors"
                        title="Flag for review"
                    >
                        <FlagIcon className="h-4 w-4" />
                        <span>Flag</span>
                    </button>
                </div>
                 <div className="text-cyan-400 hover:text-cyan-300 flex items-center space-x-1 transition-colors">
                    <span>View Details</span>
                    <ChevronRightIcon className="h-4 w-4" />
                </div>
            </div>
        </div>
    );
};

export default StartupCardV2;
```