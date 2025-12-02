import React, { useContext, useMemo, useState, useEffect, useCallback } from 'react';
import Card from '../../../Card';
import { DataContext } from '../../../../context/DataContext';
import { FunnelChart, Funnel, Tooltip, ResponsiveContainer, LabelList, PieChart, Pie, Cell, BarChart, XAxis, YAxis, Bar, Legend, CartesianGrid, LineChart, Line } from 'recharts';
import { GoogleGenAI } from "@google/genai";
import { format, parseISO, isBefore, subDays, addDays } from 'date-fns';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

// Reusable UI components (assuming they are available in the project structure)
import Modal from '../../../Modal';
import Input from '../../../Input';
import Select from '../../../Select';
import Button from '../../../Button';
import {
    ShieldCheckIcon, ExclamationTriangleIcon, BoltIcon, ChartBarIcon,
    MagnifyingGlassIcon, UserGroupIcon, Cog8ToothIcon, InformationCircleIcon,
    ArrowUpIcon, ArrowDownIcon,
} from '@heroicons/react/24/outline';

// --- Type Definitions for Autonomous Risk Engine ---

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

interface RiskEntity {
    id: string;
    name: string;
    type: 'Sales Deal' | 'Partner' | 'Project' | 'Customer Account' | 'Supplier' | string;
    riskScore: number; // 0-100
    riskLevel: RiskLevel;
    impact: 'Low' | 'Medium' | 'High';
    likelihood: 'Low' | 'Medium' | 'High';
    lastAssessmentDate: string; // ISO Date
    owner: string;
    summary: string;
    tags: string[];
}

interface RiskTimeSerie {
    date: string; // YYYY-MM-DD
    averageScore: number;
    highRiskCount: number;
}

// --- Utility Functions & Mock Data ---

const MOCK_OWNERS = ['Alice Johnson', 'Bob Smith', 'Charlie Brown', 'Diana Prince', 'Eva Green'];
const MOCK_RISK_TYPES: RiskEntity['type'][] = ['Sales Deal', 'Partner', 'Project', 'Customer Account', 'Supplier'];
const CHART_COLORS = ['#ef4444', '#f59e0b', '#10b981', '#a855f7']; // Red (Critical/High), Yellow (Medium), Green (Low), Purple (Critical)

const generateMockRiskEntity = (index: number): RiskEntity => {
    const riskScore = Math.floor(Math.random() * 95) + 5;
    let riskLevel: RiskLevel;
    if (riskScore > 85) riskLevel = 'Critical';
    else if (riskScore > 70) riskLevel = 'High';
    else if (riskScore > 40) riskLevel = 'Medium';
    else riskLevel = 'Low';

    const type = MOCK_RISK_TYPES[index % MOCK_RISK_TYPES.length];
    const owners = MOCK_OWNERS;

    return {
        id: `risk-${index}-${Math.random().toString(36).substr(2, 4)}`,
        name: `${type} ${index + 1}: Entity ${index + 1}`,
        type: type,
        riskScore: riskScore,
        riskLevel: riskLevel,
        impact: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)] as RiskEntity['impact'],
        likelihood: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)] as RiskEntity['likelihood'],
        lastAssessmentDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        owner: owners[index % owners.length],
        summary: `Automated assessment flags ${riskLevel} risk due to factors related to ${type.toLowerCase()}.`,
        tags: [riskLevel === 'Critical' ? 'Urgent Review' : 'Monitoring', Math.random() > 0.5 ? 'Financial' : 'Operational'],
    };
};

const MOCK_RISK_ENTITIES: RiskEntity[] = Array.from({ length: 150 }, (_, i) => generateMockRiskEntity(i));

const generateMockTimeSeries = (): RiskTimeSerie[] => {
    const data: RiskTimeSerie[] = [];
    let currentDate = subDays(new Date(), 180);
    const endDate = new Date();
    while (isBefore(currentDate, endDate)) {
        const dayString = format(currentDate, 'yyyy-MM-dd');
        let baseScore = 55 + Math.sin(currentDate.getTime() / (1000 * 60 * 60 * 24 * 15)) * 10;
        const avgScore = parseFloat(baseScore.toFixed(1));
        const highRiskCount = Math.floor(MOCK_RISK_ENTITIES.length * (avgScore / 100) * (0.05 + Math.random() * 0.1));

        data.push({
            date: dayString,
            averageScore: avgScore,
            highRiskCount: highRiskCount,
        });
        currentDate = addDays(currentDate, 7); // Weekly data points
    }
    return data;
};

const MOCK_RISK_TIME_SERIES = generateMockTimeSeries();

const getRiskColorClass = (level: RiskLevel): string => {
    switch (level) {
        case 'Critical': return 'bg-purple-600';
        case 'High': return 'bg-red-600';
        case 'Medium': return 'bg-yellow-500';
        case 'Low': return 'bg-green-600';
        default: return 'bg-gray-500';
    }
};

const getRiskTextColor = (level: RiskLevel): string => {
    switch (level) {
        case 'Critical': return 'text-purple-400';
        case 'High': return 'text-red-400';
        case 'Medium': return 'text-yellow-400';
        case 'Low': return 'text-green-400';
        default: return 'text-gray-400';
    }
};

const getRiskLevelFromScore = (score: number): RiskLevel => {
    if (score > 85) return 'Critical';
    if (score > 70) return 'High';
    if (score > 40) return 'Medium';
    return 'Low';
};

const calculateKpis = (entities: RiskEntity[]) => {
    const total = entities.length;
    const highRiskEntities = entities.filter(e => e.riskScore > 70);
    const criticalRiskEntities = entities.filter(e => e.riskScore > 85);
    const totalRiskScore = entities.reduce((sum, e) => sum + e.riskScore, 0);
    const averageRiskScore = total > 0 ? totalRiskScore / total : 0;
    const distribution = entities.reduce((acc, e) => {
        acc[e.riskLevel] = (acc[e.riskLevel] || 0) + 1;
        return acc;
    }, {} as Record<RiskLevel, number>);

    const distributionData = [
        { name: 'Critical', value: distribution.Critical || 0, color: CHART_COLORS[0] },
        { name: 'High', value: distribution.High || 0, color: CHART_COLORS[0] },
        { name: 'Medium', value: distribution.Medium || 0, color: CHART_COLORS[1] },
        { name: 'Low', value: distribution.Low || 0, color: CHART_COLORS[2] },
    ].filter(d => d.value > 0);

    const riskDistribution = [
        { name: 'Critical', value: distribution.Critical || 0, color: '#9333ea' }, // Purple
        { name: 'High', value: (distribution.High || 0), color: '#ef4444' }, // Red
        { name: 'Medium', value: distribution.Medium || 0, color: '#facc15' }, // Yellow
        { name: 'Low', value: distribution.Low || 0, color: '#10b981' }, // Green
    ];

    return {
        totalEntities: total,
        averageRiskScore: parseFloat(averageRiskScore.toFixed(1)),
        highRiskCount: highRiskEntities.length,
        criticalRiskCount: criticalRiskEntities.length,
        riskDistribution,
    };
};

const formatScore = (score: number) => score.toFixed(1);

// --- AI Service Wrapper (Simplified Mock) ---
const aiService = {
    generateRiskAssessment: async (entityName: string, entityType: string): Promise<{ score: number; summary: string; tags: string[] }> => {
        console.log(`Simulating AI assessment for ${entityType}: ${entityName}`);
        
        // Simulate real AI call latency
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Mock AI response logic
        const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY as string });

        const mockPrompt = `Analyze the potential risk for a new ${entityType} named "${entityName}". Focus on identifying key risk factors (e.g., Financial, Operational, Reputation). Provide a summary, a numerical risk score (0-100), and three suggested risk tags. Format the output strictly as a JSON object: {"score": number, "summary": string, "tags": string[]}.`;
        
        try {
            const response = await ai.models.generateContent({ 
                model: 'gemini-2.5-flash', 
                contents: mockPrompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: "object",
                        properties: {
                            score: { type: "number", description: "Risk score between 0 and 100" },
                            summary: { type: "string", description: "A brief summary of the risk findings" },
                            tags: { type: "array", items: { type: "string" }, description: "3 key risk tags" }
                        },
                        required: ["score", "summary", "tags"]
                    }
                }
            });
            const jsonText = response.text.trim();
            const result = JSON.parse(jsonText);
            
            // Ensure score is within range even if AI messes up
            result.score = Math.max(0, Math.min(100, result.score));

            return result;
        } catch (error) {
            console.warn("AI call failed, returning local mock data.", error);
            // Fallback to purely random mock if AI service fails
            const score = Math.floor(Math.random() * 100);
            return {
                score: score,
                summary: `[MOCK AI] Assessment complete. Detected ${getRiskLevelFromScore(score)} risk profile. The AI recommends immediate vigilance over financial stability and potential operational bottlenecks.`,
                tags: ['Simulated Result', 'Operational Risk', 'AI Generated'],
            };
        }
    },
};


// --- Component Sub-Sections ---

interface RiskKpisProps {
    kpis: ReturnType<typeof calculateKpis>;
}

const RiskKpis: React.FC<RiskKpisProps> = ({ kpis }) => {
    const data = [
        { title: "Total Entities Monitored", value: kpis.totalEntities, icon: UserGroupIcon, color: 'text-cyan-400' },
        { title: "Avg. Risk Score (0-100)", value: formatScore(kpis.averageRiskScore), icon: ShieldCheckIcon, color: 'text-blue-400' },
        { title: "High Risk Alerts (Score > 70)", value: kpis.highRiskCount, icon: ExclamationTriangleIcon, color: 'text-yellow-400' },
        { title: "Critical Alerts (Score > 85)", value: kpis.criticalRiskCount, icon: BoltIcon, color: 'text-red-400' },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.map((item, index) => (
                <Card key={index} className="p-4 bg-gray-800/70 border-l-4 border-cyan-600 hover:shadow-cyan-500/50 transition-shadow">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-400">{item.title}</p>
                        <item.icon className={`h-6 w-6 ${item.color}`} />
                    </div>
                    <p className="text-3xl font-bold text-white mt-1">{item.value}</p>
                </Card>
            ))}
        </div>
    );
};

interface RiskDistributionChartProps {
    data: { name: RiskLevel | string, value: number, color: string }[];
    total: number;
}

const RiskDistributionChart: React.FC<RiskDistributionChartProps> = ({ data, total }) => (
    <Card title="Risk Level Distribution">
        <ResponsiveContainer width="100%" height={300}>
            <PieChart>
                <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, value }) => `${name}: ${((value / total) * 100).toFixed(1)}%`}
                    labelLine={false}
                >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                </Pie>
                <Tooltip
                    formatter={(value, name) => [`${value} Entities`, name]}
                    contentStyle={{ backgroundColor: '#1a202c', borderColor: '#4a5568', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    </Card>
);

interface RiskTrendChartProps {
    data: RiskTimeSerie[];
}

const RiskTrendChart: React.FC<RiskTrendChartProps> = ({ data }) => (
    <Card title="Average Risk Score Trend (Last 6 Months)">
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                <XAxis
                    dataKey="date"
                    stroke="#cbd5e0"
                    tickFormatter={(tick) => format(parseISO(tick), 'MMM dd')}
                    minTickGap={30}
                />
                <YAxis
                    stroke="#cbd5e0"
                    domain={[40, 75]}
                    label={{ value: 'Avg Score', angle: -90, position: 'insideLeft', fill: '#cbd5e0' }}
                />
                <Tooltip
                    formatter={(value, name) => [value.toFixed(1), name]}
                    labelFormatter={(label) => format(parseISO(label), 'MMM dd, yyyy')}
                    contentStyle={{ backgroundColor: '#1a202c', borderColor: '#4a5568', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                />
                <Legend />
                <Line type="monotone" dataKey="averageScore" stroke="#06b6d4" strokeWidth={2} name="Average Score" />
            </LineChart>
        </ResponsiveContainer>
    </Card>
);

interface HighRiskListProps {
    entities: RiskEntity[];
}

const HighRiskList: React.FC<HighRiskListProps> = ({ entities }) => {
    const highRiskEntities = useMemo(() => {
        return entities
            .filter(e => e.riskScore > 70)
            .sort((a, b) => b.riskScore - a.riskScore)
            .slice(0, 10);
    }, [entities]);

    return (
        <Card title="Top High-Risk Entities for Review (Score > 70)" className="lg:col-span-2">
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                    <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                        <tr>
                            <th className="px-4 py-2 text-left">Entity</th>
                            <th className="px-4 py-2 text-left">Type</th>
                            <th className="px-4 py-2 text-center">Score</th>
                            <th className="px-4 py-2 text-left">Risk Level</th>
                            <th className="px-4 py-2 text-left">Owner</th>
                            <th className="px-4 py-2 text-left">Tags</th>
                        </tr>
                    </thead>
                    <tbody>
                        {highRiskEntities.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-4 py-4 text-center text-gray-500">No high-risk entities currently requiring immediate attention.</td>
                            </tr>
                        ) : (
                            highRiskEntities.map(entity => (
                                <tr key={entity.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="px-4 py-2 text-white font-medium">{entity.name}</td>
                                    <td className="px-4 py-2 text-gray-400">{entity.type}</td>
                                    <td className="px-4 py-2 text-center font-bold" style={{ color: getRiskTextColor(entity.riskLevel) }}>{entity.riskScore.toFixed(0)}</td>
                                    <td className="px-4 py-2">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold text-white ${getRiskColorClass(entity.riskLevel)}`}>
                                            {entity.riskLevel}
                                        </span>
                                    </td>
                                    <td className="px-4 py-2">{entity.owner}</td>
                                    <td className="px-4 py-2">
                                        <div className="flex gap-1 flex-wrap">
                                            {entity.tags.map((tag, i) => (
                                                <span key={i} className="text-xs px-2 py-0.5 bg-gray-700 rounded-md text-gray-300">{tag}</span>
                                            ))}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};

// --- AI Vetting Tool Component ---

const AIVettingTool: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [entityName, setEntityName] = useState('Acme Corp Deal');
    const [entityType, setEntityType] = useState('Sales Deal');
    const [isLoading, setIsLoading] = useState(false);
    const [report, setReport] = useState<any>(null);

    const handleGenerateReport = async () => {
        if (!entityName) return;
        setIsLoading(true);
        setReport(null);

        const result = await aiService.generateRiskAssessment(entityName, entityType);
        
        setReport(result);
        setIsLoading(false);
    };

    const riskLevel = report ? getRiskLevelFromScore(report.score) : null;

    return (
        <Card title="AI Vetting Workbench" actions={<Button onClick={() => setIsModalOpen(true)} className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-sm">Run Assessment</Button>}>
            <p className="text-gray-400 text-sm">Manually input an entity for deep AI risk analysis before engagement.</p>
            {report && (
                <div className="mt-4 p-4 bg-gray-900/50 border border-gray-700 rounded-lg">
                    <p className="font-semibold text-white">Latest Assessment:</p>
                    <div className="flex justify-between items-center mt-1">
                        <span className="text-xl font-bold">Score: {report.score.toFixed(1)}</span>
                        <span className={`px-3 py-1 rounded-full text-sm font-bold text-white ${getRiskColorClass(riskLevel!)}`}>{riskLevel}</span>
                    </div>
                    <p className="text-gray-400 text-sm mt-2 line-clamp-2">{report.summary}</p>
                </div>
            )}

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Run New AI Risk Assessment" size="md">
                <div className="space-y-4">
                    <Select
                        label="Entity Type"
                        value={entityType}
                        onChange={(e) => setEntityType(e.target.value)}
                        options={MOCK_RISK_TYPES.map(t => ({ value: t, label: t }))}
                        className="bg-gray-700"
                    />
                    <Input
                        label="Entity Name/ID"
                        id="entityName"
                        value={entityName}
                        onChange={(e) => setEntityName(e.target.value)}
                        placeholder="e.g., Q3 Cloud Migration Project"
                    />
                    <Button
                        onClick={handleGenerateReport}
                        disabled={isLoading || !entityName}
                        className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg disabled:opacity-50 flex items-center justify-center"
                    >
                        {isLoading ? (
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        ) : (
                            <ChartBarIcon className="h-5 w-5 mr-2" />
                        )}
                        {isLoading ? 'Analyzing Risk...' : 'Generate Risk Report'}
                    </Button>
                </div>

                {report && (
                    <div className="mt-6 p-4 bg-gray-800 border border-cyan-600 rounded-lg space-y-3">
                        <h4 className="text-lg font-bold text-white flex justify-between items-center">
                            Risk Analysis Report
                            <span className={`px-3 py-1 rounded-full text-sm font-bold text-white ${getRiskColorClass(riskLevel!)}`}>
                                {riskLevel}
                            </span>
                        </h4>
                        <p className="text-4xl font-extrabold text-cyan-400">{report.score.toFixed(1)}/100</p>
                        <p className="text-gray-300 text-sm italic">{report.summary}</p>
                        <div className="flex flex-wrap gap-2 pt-2">
                            {report.tags.map((tag: string, i: number) => (
                                <span key={i} className="text-xs px-2 py-0.5 bg-purple-700 rounded-full text-purple-100">{tag}</span>
                            ))}
                        </div>
                    </div>
                )}
            </Modal>
        </Card>
    );
};

// --- Main Dashboard Component ---

const AutonomousRiskEngineDashboard: React.FC = () => {
    // We use mock data for the risk engine, regardless of the DataContext for this specific specialized dashboard
    const [riskEntities, setRiskEntities] = useState<RiskEntity[]>(MOCK_RISK_ENTITIES);
    const [riskTimeSeries, setRiskTimeSeries] = useState<RiskTimeSerie[]>(MOCK_RISK_TIME_SERIES);

    const [filterType, setFilterType] = useState('All');
    const [filterLevel, setFilterLevel] = useState('All');

    const kpis = useMemo(() => calculateKpis(riskEntities), [riskEntities]);

    // Data for charts
    const chartData = useMemo(() => {
        // Filter out entities based on controls
        const filteredEntities = riskEntities.filter(e => {
            const typeMatch = filterType === 'All' || e.type === filterType;
            const levelMatch = filterLevel === 'All' || e.riskLevel === filterLevel;
            return typeMatch && levelMatch;
        });

        const kpi = calculateKpis(filteredEntities);
        return {
            distribution: kpi.riskDistribution,
            filteredEntities: filteredEntities
        };
    }, [riskEntities, filterType, filterLevel]);


    return (
        <div className="space-y-6">
            <header className="flex justify-between items-center">
                <h1 className="text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
                    <ShieldCheckIcon className="h-9 w-9 text-purple-400" />
                    Autonomous Risk Engine Dashboard
                </h1>
                <Button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium flex items-center">
                    <Cog8ToothIcon className="h-5 w-5 mr-2" /> Engine Configuration
                </Button>
            </header>

            <RiskKpis kpis={kpis} />

            {/* Filters */}
            <Card className="p-4 bg-gray-800/70">
                <div className="flex gap-4">
                    <Select
                        label="Filter Entity Type"
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        options={[{ value: 'All', label: 'All Types' }, ...MOCK_RISK_TYPES.map(t => ({ value: t, label: t }))]}
                        className="w-48 bg-gray-700"
                    />
                    <Select
                        label="Filter Risk Level"
                        value={filterLevel}
                        onChange={(e) => setFilterLevel(e.target.value)}
                        options={[{ value: 'All', label: 'All Levels' }, 'Low', 'Medium', 'High', 'Critical'].map(l => ({ value: l, label: l }))}
                        className="w-48 bg-gray-700"
                    />
                    <div className="text-sm text-gray-400 self-end mb-1">
                        Showing {chartData.filteredEntities.length} of {riskEntities.length} Entities
                    </div>
                </div>
            </Card>


            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <RiskDistributionChart data={chartData.distribution} total={chartData.filteredEntities.length} />
                <div className="lg:col-span-2">
                    <RiskTrendChart data={riskTimeSeries} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <HighRiskList entities={chartData.filteredEntities} />
                <AIVettingTool />
            </div>

            <Card title="Detailed Risk Breakdown (Filtered)" className="mt-6">
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                            <tr>
                                <th className="px-4 py-2 text-left">Name</th>
                                <th className="px-4 py-2 text-left">Type</th>
                                <th className="px-4 py-2 text-center">Score</th>
                                <th className="px-4 py-2 text-left">Level</th>
                                <th className="px-4 py-2 text-left">Impact/Likelihood</th>
                                <th className="px-4 py-2 text-left">Last Assessed</th>
                                <th className="px-4 py-2 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {chartData.filteredEntities.slice(0, 50).map(entity => ( // Limit list size
                                <tr key={entity.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="px-4 py-2 text-white font-medium">{entity.name}</td>
                                    <td className="px-4 py-2 text-gray-400">{entity.type}</td>
                                    <td className="px-4 py-2 text-center font-bold" style={{ color: getRiskTextColor(entity.riskLevel) }}>{entity.riskScore.toFixed(0)}</td>
                                    <td className="px-4 py-2">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold text-white ${getRiskColorClass(entity.riskLevel)}`}>
                                            {entity.riskLevel}
                                        </span>
                                    </td>
                                    <td className="px-4 py-2 text-gray-400">{entity.impact} / {entity.likelihood}</td>
                                    <td className="px-4 py-2 text-xs text-gray-500">{format(parseISO(entity.lastAssessmentDate), 'MMM dd, HH:mm')}</td>
                                    <td className="px-4 py-2 text-right">
                                        <Button className="text-xs text-cyan-400 hover:text-cyan-300">View Report</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {chartData.filteredEntities.length > 50 && (
                    <p className="text-center text-gray-500 mt-4">... Showing first 50 results. Apply more filters for a tighter view.</p>
                )}
            </Card>

        </div>
    );
};

export default AutonomousRiskEngineDashboard;