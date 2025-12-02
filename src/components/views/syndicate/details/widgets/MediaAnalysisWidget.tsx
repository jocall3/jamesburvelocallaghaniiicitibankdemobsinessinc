import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Card from '../../../Card';
import {
    DocumentTextIcon,
    VideoCameraIcon,
    SpeakerWaveIcon,
    SparklesIcon,
    ArrowPathIcon,
    ExclamationTriangleIcon,
    TagIcon,
    ChatBubbleLeftRightIcon,
    MagnifyingGlassIcon,
    ChevronDownIcon,
    SunIcon,
    CloudIcon
} from '@heroicons/react/24/outline';
import { ChartPieIcon, CheckCircleIcon, MinusCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';

// --- Type Definitions ---

export type MediaFile = {
    id: string;
    name: string;
    type: 'video' | 'audio' | 'document';
    url?: string;
    sizeMb: number;
};

export type SentimentAnalysis = {
    overall: {
        score: number; // -1 to 1
        label: 'Positive' | 'Neutral' | 'Negative';
    };
    timeline?: {
        timestamp: number; // seconds
        score: number;
    }[];
};

export type IdentifiedEntity = {
    text: string;
    type: 'PERSON' | 'ORGANIZATION' | 'LOCATION' | 'PRODUCT' | 'EVENT' | 'KEY_CONCEPT';
    relevance: number; // 0 to 1
    mentions: number;
};

export type IdentifiedTopic = {
    topic: string;
    relevance: number; // 0 to 1
};

export type TranscriptEntry = {
    id: string;
    startTime: number;
    endTime: number;
    text: string;
    speaker: string;
};

export type VideoScene = {
    id: string;
    startTime: number;
    endTime: number;
    description: string;
    tags: string[];
};

export type KeyExcerpt = {
    id:string;
    text: string;
    pageNumber?: number;
    relevance: number;
};

export type AnalysisResult = {
    mediaId: string;
    summary: string;
    sentiment: SentimentAnalysis;
    entities: IdentifiedEntity[];
    topics: IdentifiedTopic[];
    transcript?: TranscriptEntry[];
    scenes?: VideoScene[];
    keyExcerpts?: KeyExcerpt[];
    wordCount?: number;
    durationSeconds?: number;
};

// --- Mock Data & Service ---

const generateMockAnalysis = (media: MediaFile): AnalysisResult => {
    const common = {
        mediaId: media.id,
        summary: `This ${media.type} covers several key areas. The primary focus is on strategic growth initiatives for Q4, including market expansion into APAC and the launch of 'Project Phoenix'. A secondary theme is the optimization of internal workflows using new AI-powered tools. The overall tone is cautiously optimistic, with potential challenges acknowledged.`,
        sentiment: {
            overall: { score: 0.65, label: 'Positive' as 'Positive' | 'Neutral' | 'Negative' },
        },
        entities: [
            { text: 'Project Phoenix', type: 'PRODUCT' as const, relevance: 0.9, mentions: 8 },
            { text: 'APAC', type: 'LOCATION' as const, relevance: 0.8, mentions: 5 },
            { text: 'Q4', type: 'EVENT' as const, relevance: 0.7, mentions: 12 },
            { text: 'Jane Doe', type: 'PERSON' as const, relevance: 0.6, mentions: 3 },
            { text: 'AI-powered tools', type: 'KEY_CONCEPT' as const, relevance: 0.85, mentions: 6 },
            { text: 'InnovateCorp', type: 'ORGANIZATION' as const, relevance: 0.5, mentions: 2 },
        ],
        topics: [
            { topic: 'Market Expansion', relevance: 0.95 },
            { topic: 'Artificial Intelligence', relevance: 0.88 },
            { topic: 'Quarterly Planning', relevance: 0.82 },
            { topic: 'Product Development', relevance: 0.75 },
        ],
    };

    if (media.type === 'video' || media.type === 'audio') {
        return {
            ...common,
            durationSeconds: 185,
            transcript: [
                { id: 't1', startTime: 0, endTime: 5, speaker: 'Speaker 1', text: "Alright everyone, let's kick off the Q4 strategy meeting." },
                { id: 't2', startTime: 5.5, endTime: 12, speaker: 'Speaker 1', text: "The main topic today is Project Phoenix and our expansion into the APAC region." },
                { id: 't3', startTime: 12.5, endTime: 18, speaker: 'Speaker 2', text: "Thanks, Jane. I've reviewed the latest projections for APAC, and they look very promising." },
                { id: 't4', startTime: 19, endTime: 25, speaker: 'Speaker 1', text: "Excellent. Project Phoenix is key to this. We need to ensure the AI-powered tools are fully integrated." },
                { id: 't5', startTime: 26, endTime: 32, speaker: 'Speaker 2', text: "Agreed. The team at InnovateCorp has assured us the final modules will be delivered by the end of the month." },
            ],
            scenes: media.type === 'video' ? [
                { id: 's1', startTime: 0, endTime: 12, description: "A group of people in a modern conference room.", tags: ['meeting', 'office', 'presentation'] },
                { id: 's2', startTime: 12.5, endTime: 25, description: "Close-up on a slide showing a map of the APAC region.", tags: ['data visualization', 'map', 'strategy'] },
            ] : undefined,
        };
    }

    // Document type
    return {
        ...common,
        wordCount: 2500,
        keyExcerpts: [
            { id: 'e1', text: "The strategic imperative for Q4 is to establish a strong foothold in the APAC market, leveraging the unique capabilities of Project Phoenix.", pageNumber: 1, relevance: 0.98 },
            { id: 'e2', text: "Our investment in AI-powered tools is projected to increase operational efficiency by 22% within the first six months of deployment.", pageNumber: 3, relevance: 0.92 },
            { id: 'e3', text: "Risk analysis indicates potential logistical challenges in the APAC region, which will be mitigated by partnering with local distributor InnovateCorp.", pageNumber: 5, relevance: 0.85 },
        ]
    };
};

const mockAnalysisService = {
    getAnalysis: (media: MediaFile): Promise<AnalysisResult> => {
        console.log(`Starting analysis for ${media.name}...`);
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log(`Analysis complete for ${media.name}.`);
                resolve(generateMockAnalysis(media));
            }, 1500 + Math.random() * 1000); // Simulate network and processing delay
        });
    },
};

// --- Helper & Sub-Components ---

const SentimentIndicator: React.FC<{ sentiment: SentimentAnalysis['overall'] }> = ({ sentiment }) => {
    const { score, label } = sentiment;
    const color = score > 0.3 ? 'green' : score < -0.3 ? 'red' : 'yellow';
    const Icon = score > 0.3 ? CheckCircleIcon : score < -0.3 ? XCircleIcon : MinusCircleIcon;

    return (
        <div className="flex items-center gap-2">
            <Icon className={`h-8 w-8 text-${color}-400`} />
            <div>
                <span className={`text-lg font-semibold text-${color}-400`}>{label}</span>
                <p className="text-xs text-gray-400">Score: {score.toFixed(2)}</p>
            </div>
        </div>
    );
};

const TabButton: React.FC<{ label: string; icon: React.ElementType; isActive: boolean; onClick: () => void }> = ({ label, icon: Icon, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
            isActive ? 'bg-cyan-600 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
        }`}
    >
        <Icon className="h-5 w-5" />
        <span>{label}</span>
    </button>
);

const AnalysisSkeletonLoader = () => (
    <div className="p-4 animate-pulse">
        <div className="h-6 bg-gray-700 rounded w-3/4 mb-4"></div>
        <div className="h-4 bg-gray-700 rounded w-1/2 mb-6"></div>
        <div className="space-y-3">
            <div className="h-4 bg-gray-700 rounded"></div>
            <div className="h-4 bg-gray-700 rounded w-5/6"></div>
            <div className="h-4 bg-gray-700 rounded w-4/6"></div>
        </div>
        <div className="flex gap-4 mt-8">
            <div className="h-10 bg-gray-700 rounded w-24"></div>
            <div className="h-10 bg-gray-700 rounded w-24"></div>
        </div>
    </div>
);

// --- Tab Content Components ---

const SummaryView: React.FC<{ result: AnalysisResult }> = ({ result }) => (
    <div className="space-y-6 p-1">
        <div>
            <h4 className="text-lg font-semibold text-gray-200 mb-2">AI Summary</h4>
            <p className="text-gray-300 leading-relaxed">{result.summary}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h4 className="text-lg font-semibold text-gray-200 mb-3">Overall Sentiment</h4>
                <SentimentIndicator sentiment={result.sentiment.overall} />
            </div>
            <div>
                <h4 className="text-lg font-semibold text-gray-200 mb-3">Key Topics</h4>
                <div className="flex flex-wrap gap-2">
                    {result.topics.map(topic => (
                        <div key={topic.topic} className="bg-gray-700 text-cyan-200 text-xs font-medium px-2.5 py-1 rounded-full">
                            {topic.topic}
                        </div>
                    ))}
                </div>
            </div>
        </div>
        {result.keyExcerpts && (
             <div>
                <h4 className="text-lg font-semibold text-gray-200 mb-3">Key Excerpts</h4>
                <div className="space-y-3">
                    {result.keyExcerpts.map(excerpt => (
                        <blockquote key={excerpt.id} className="p-3 bg-gray-900/50 border-l-4 border-cyan-500 text-gray-300 italic">
                           "{excerpt.text}"
                           {excerpt.pageNumber && <cite className="block text-right not-italic text-xs text-gray-500 mt-1">- Page {excerpt.pageNumber}</cite>}
                        </blockquote>
                    ))}
                </div>
            </div>
        )}
    </div>
);

const TranscriptView: React.FC<{ transcript: TranscriptEntry[] }> = ({ transcript }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const filteredTranscript = useMemo(() =>
        transcript.filter(entry => entry.text.toLowerCase().includes(searchTerm.toLowerCase())),
        [transcript, searchTerm]
    );

    const formatTime = (seconds: number) => new Date(seconds * 1000).toISOString().substr(14, 5);

    return (
        <div className="space-y-4">
            <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search transcript..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-gray-700/50 p-2 pl-10 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
                />
            </div>
            <div className="max-h-[400px] overflow-y-auto pr-2 space-y-4 custom-scrollbar">
                {filteredTranscript.map(entry => (
                    <div key={entry.id} className="flex gap-4">
                        <div className="text-sm font-mono text-cyan-400 flex-shrink-0 pt-1 cursor-pointer" title={`Jump to ${formatTime(entry.startTime)}`}>
                            {formatTime(entry.startTime)}
                        </div>
                        <div className="flex-grow">
                            <p className="font-semibold text-gray-300">{entry.speaker}</p>
                            <p className="text-gray-400">{entry.text}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const EntitiesView: React.FC<{ entities: IdentifiedEntity[] }> = ({ entities }) => {
    const [selectedType, setSelectedType] = useState<IdentifiedEntity['type'] | 'ALL'>('ALL');
    const entityTypes = useMemo(() => ['ALL', ...Array.from(new Set(entities.map(e => e.type)))], [entities]);

    const filteredEntities = useMemo(() =>
        selectedType === 'ALL' ? entities : entities.filter(e => e.type === selectedType),
        [entities, selectedType]
    );
    
    const getTypePillColor = (type: IdentifiedEntity['type']) => {
        const colors: Record<IdentifiedEntity['type'], string> = {
            PERSON: 'bg-blue-800 text-blue-200',
            ORGANIZATION: 'bg-purple-800 text-purple-200',
            LOCATION: 'bg-green-800 text-green-200',
            PRODUCT: 'bg-yellow-800 text-yellow-200',
            EVENT: 'bg-red-800 text-red-200',
            KEY_CONCEPT: 'bg-indigo-800 text-indigo-200',
        };
        return colors[type] || 'bg-gray-700 text-gray-200';
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-gray-400">Filter by type:</span>
                {entityTypes.map(type => (
                    <button
                        key={type}
                        onClick={() => setSelectedType(type as any)}
                        className={`px-2.5 py-1 text-xs rounded-full font-medium ${selectedType === type ? 'bg-cyan-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                    >
                        {type}
                    </button>
                ))}
            </div>
            <ul className="space-y-2">
                {filteredEntities.map(entity => (
                    <li key={entity.text} className="p-3 bg-gray-900/50 rounded-lg flex justify-between items-center">
                        <div>
                            <span className="font-semibold text-white">{entity.text}</span>
                            <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-full ${getTypePillColor(entity.type)}`}>{entity.type}</span>
                        </div>
                        <div className="text-sm text-gray-400">
                           Mentions: {entity.mentions}
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};

// --- Main Widget Component ---

interface MediaAnalysisWidgetProps {
    mediaFile: MediaFile;
}

const MediaAnalysisWidget: React.FC<MediaAnalysisWidgetProps> = ({ mediaFile }) => {
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState('summary');

    const runAnalysis = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        setAnalysis(null);
        setActiveTab('summary');
        try {
            const result = await mockAnalysisService.getAnalysis(mediaFile);
            setAnalysis(result);
        } catch (e) {
            setError('Failed to analyze the media file. Please try again.');
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    }, [mediaFile]);

    useEffect(() => {
        runAnalysis();
    }, [runAnalysis]);

    const MediaIcon = useMemo(() => {
        switch (mediaFile.type) {
            case 'video': return VideoCameraIcon;
            case 'audio': return SpeakerWaveIcon;
            case 'document': return DocumentTextIcon;
            default: return SunIcon;
        }
    }, [mediaFile.type]);

    const renderTabContent = () => {
        if (!analysis) return null;

        switch (activeTab) {
            case 'summary': return <SummaryView result={analysis} />;
            case 'transcript': return analysis.transcript ? <TranscriptView transcript={analysis.transcript} /> : <p>No transcript available.</p>;
            case 'entities': return <EntitiesView entities={analysis.entities} />;
            default: return null;
        }
    };

    const tabs = useMemo(() => {
        if (!analysis) return [];
        const availableTabs = [
            { id: 'summary', label: 'Summary', icon: ChartPieIcon },
        ];
        if (analysis.transcript) {
            availableTabs.push({ id: 'transcript', label: 'Transcript', icon: ChatBubbleLeftRightIcon });
        }
        if (analysis.entities) {
            availableTabs.push({ id: 'entities', label: 'Entities', icon: TagIcon });
        }
        return availableTabs;
    }, [analysis]);
    

    return (
        <Card>
            <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <MediaIcon className="h-6 w-6 text-cyan-400" />
                    <div>
                        <h3 className="text-lg font-bold text-white">{mediaFile.name}</h3>
                        <p className="text-xs text-gray-400 uppercase">{mediaFile.type} - {mediaFile.sizeMb}MB</p>
                    </div>
                </div>
                <button onClick={runAnalysis} disabled={isLoading} className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center gap-2">
                    <ArrowPathIcon className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                    {isLoading ? 'Analyzing...' : 'Re-analyze'}
                </button>
            </div>
            <div className="p-4">
                {isLoading && <AnalysisSkeletonLoader />}
                {error && (
                     <div className="text-center py-8">
                        <ExclamationTriangleIcon className="h-12 w-12 text-red-500 mx-auto mb-2" />
                        <p className="text-red-400">{error}</p>
                        <button onClick={runAnalysis} className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg">
                            Try Again
                        </button>
                    </div>
                )}
                {analysis && !isLoading && !error && (
                    <div className="space-y-4">
                        <div className="flex space-x-2 border-b border-gray-700 pb-2">
                            {tabs.map(tab => (
                                <TabButton
                                    key={tab.id}
                                    label={tab.label}
                                    icon={tab.icon}
                                    isActive={activeTab === tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                />
                            ))}
                        </div>
                        <div className="mt-4 min-h-[300px]">
                           {renderTabContent()}
                        </div>
                    </div>
                )}
            </div>
        </Card>
    );
};

export default MediaAnalysisWidget;