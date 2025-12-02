import React, { useState, useReducer, useCallback, useMemo, useEffect, useRef } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
    LineChart, Line, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import {
    AlertCircle, Bot, BrainCircuit, CheckCircle, ChevronDown, ChevronRight, CircleDollarSign,
    ClipboardList, Cog, Crosshair, FileText, FlaskConical, HeartPulse, Info, MessageSquare,
    Scale, ShieldCheck, SlidersHorizontal, Sparkles, Target, User, XCircle
} from 'lucide-react';

// --- UI Component Stubs (assuming these are from a library like shadcn/ui) ---
// In a real project, these would be imported. Here, we define basic stubs for completeness.

const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={`bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-6 ${className}`}>{children}</div>;
const CardHeader = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={`mb-4 ${className}`}>{children}</div>;
const CardTitle = ({ children, className }: { children: React.ReactNode; className?: string }) => <h3 className={`text-xl font-bold text-gray-100 ${className}`}>{children}</h3>;
const CardDescription = ({ children, className }: { children: React.ReactNode; className?: string }) => <p className={`text-sm text-gray-400 ${className}`}>{children}</p>;
const CardContent = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={className}>{children}</div>;
const CardFooter = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={`mt-6 pt-4 border-t border-gray-700 ${className}`}>{children}</div>;

const Button = ({ children, onClick, className, variant = 'default' }: { children: React.ReactNode; onClick?: () => void; className?: string; variant?: 'default' | 'destructive' | 'ghost' }) => {
    const baseClasses = "px-4 py-2 rounded-md font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 transition-colors duration-200";
    const variantClasses = {
        default: "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500",
        destructive: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
        ghost: "bg-transparent text-gray-300 hover:bg-gray-700",
    };
    return <button onClick={onClick} className={`${baseClasses} ${variantClasses[variant]} ${className}`}>{children}</button>;
};

const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => <input {...props} className={`w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-gray-200 focus:ring-indigo-500 focus:border-indigo-500 ${props.className}`} />;
const Textarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...props} className={`w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-gray-200 focus:ring-indigo-500 focus:border-indigo-500 ${props.className}`} />;

const Slider = ({ value, onValueChange, min, max, step, className }: { value: number[]; onValueChange: (value: number[]) => void; min: number; max: number; step: number; className?: string }) => (
    <input type="range" min={min} max={max} step={step} value={value[0]} onChange={(e) => onValueChange([parseInt(e.target.value)])} className={`w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-indigo-500 ${className}`} />
);

const Select = ({ children, value, onValueChange }: { children: React.ReactNode; value: string; onValueChange: (value: string) => void; }) => <select value={value} onChange={(e) => onValueChange(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-gray-200 focus:ring-indigo-500 focus:border-indigo-500">{children}</select>;
const SelectTrigger = ({ children }: { children: React.ReactNode }) => <div>{children}</div>;
const SelectValue = ({ placeholder }: { placeholder: string }) => <span>{placeholder}</span>;
const SelectContent = ({ children }: { children: React.ReactNode }) => <div>{children}</div>;
const SelectItem = ({ value, children }: { value: string; children: React.ReactNode }) => <option value={value}>{children}</option>;

const Switch = ({ checked, onCheckedChange }: { checked: boolean; onCheckedChange: (checked: boolean) => void; }) => (
    <button onClick={() => onCheckedChange(!checked)} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${checked ? 'bg-indigo-600' : 'bg-gray-600'}`}>
        <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
);

const Tabs = ({ children, defaultValue, className }: { children: React.ReactNode; defaultValue: string; className?: string }) => {
    const [activeTab, setActiveTab] = useState(defaultValue);
    const tabs = React.Children.toArray(children).filter((child: any) => child.type === TabsList)[0];
    const contents = React.Children.toArray(children).filter((child: any) => child.type === TabsContent);
    const activeContent = contents.find((content: any) => content.props.value === activeTab);

    return (
        <div className={className}>
            {React.cloneElement(tabs as React.ReactElement, { activeTab, setActiveTab })}
            {activeContent}
        </div>
    );
};
const TabsList = ({ children, activeTab, setActiveTab }: { children: React.ReactNode; activeTab?: string; setActiveTab?: (value: string) => void; }) => <div className="flex border-b border-gray-700 mb-6">{React.Children.map(children, (child: any) => React.cloneElement(child, { activeTab, setActiveTab }))}</div>;
const TabsTrigger = ({ children, value, activeTab, setActiveTab }: { children: React.ReactNode; value: string; activeTab?: string; setActiveTab?: (value: string) => void; }) => <button onClick={() => setActiveTab?.(value)} className={`px-4 py-2 -mb-px font-semibold border-b-2 transition-colors ${activeTab === value ? 'text-indigo-400 border-indigo-400' : 'text-gray-400 border-transparent hover:text-gray-200'}`}>{children}</button>;
const TabsContent = ({ children, value }: { children: React.ReactNode; value: string }) => <div>{children}</div>;

const Accordion = ({ children, type = 'single', collapsible = true }: { children: React.ReactNode; type?: 'single' | 'multiple'; collapsible?: boolean }) => {
    const [openItem, setOpenItem] = useState<string | null>(null);
    return <div>{React.Children.map(children, (child: any) => React.cloneElement(child, { openItem, setOpenItem, type, collapsible }))}</div>;
};
const AccordionItem = ({ children, value, openItem, setOpenItem }: { children: React.ReactNode; value: string; openItem?: string | null; setOpenItem?: (value: string | null) => void; }) => {
    const isOpen = openItem === value;
    const toggle = () => {
        if (setOpenItem) {
            setOpenItem(isOpen ? null : value);
        }
    };
    return <div className="border-b border-gray-700">{React.Children.map(children, (child: any) => React.cloneElement(child, { isOpen, toggle }))}</div>;
};
const AccordionTrigger = ({ children, isOpen, toggle }: { children: React.ReactNode; isOpen?: boolean; toggle?: () => void; }) => <button onClick={toggle} className="w-full flex justify-between items-center py-4 px-2 text-lg font-medium text-gray-200 hover:bg-gray-700/50"><div className="flex items-center gap-3">{children}</div> {isOpen ? <ChevronDown /> : <ChevronRight />}</button>;
const AccordionContent = ({ children, isOpen }: { children: React.ReactNode; isOpen?: boolean; }) => <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-screen' : 'max-h-0'}`}><div className="p-4 bg-gray-900/50">{children}</div></div>;

const Tooltip = ({ children, content }: { children: React.ReactNode; content: string }) => <div className="relative group"><div className="absolute bottom-full mb-2 hidden group-hover:block w-64 bg-gray-900 text-white text-xs rounded py-1 px-2 border border-gray-600 shadow-lg z-10">{content}</div>{children}</div>;

const Table = ({ children, className }: { children: React.ReactNode; className?: string }) => <table className={`w-full text-sm text-left text-gray-400 ${className}`}>{children}</table>;
const TableHeader = ({ children, className }: { children: React.ReactNode; className?: string }) => <thead className={`text-xs text-gray-300 uppercase bg-gray-700/50 ${className}`}>{children}</thead>;
const TableBody = ({ children, className }: { children: React.ReactNode; className?: string }) => <tbody className={className}>{children}</tbody>;
const TableRow = ({ children, className }: { children: React.ReactNode; className?: string }) => <tr className={`border-b border-gray-700 hover:bg-gray-800/50 ${className}`}>{children}</tr>;
const TableHead = ({ children, className }: { children: React.ReactNode; className?: string }) => <th scope="col" className={`px-6 py-3 ${className}`}>{children}</th>;
const TableCell = ({ children, className }: { children: React.ReactNode; className?: string }) => <td className={`px-6 py-4 ${className}`}>{children}</td>;

// --- TYPE DEFINITIONS ---

type GoalCategory = 'FINANCIAL' | 'PERSONAL_DEVELOPMENT' | 'HEALTH_WELLNESS';
type GoalStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'ACHIEVED' | 'STALLED';

interface Goal {
    id: string;
    name: string;
    category: GoalCategory;
    description: string;
    targetValue: number;
    currentValue: number;
    deadline: string;
    priority: number; // 1-10
    status: GoalStatus;
    subGoals: Goal[];
}

type RiskProfile = 'CONSERVATIVE' | 'MODERATE' | 'AGGRESSIVE' | 'SPECULATIVE';

interface RiskParameters {
    investmentRisk: RiskProfile;
    maxPortfolioDrawdown: number; // percentage
    operationalAutonomyLevel: number; // 1-10 (1=manual approval, 10=fully autonomous)
    dataPrivacySensitivity: number; // 1-10 (1=share anything, 10=highly private)
    allowedDataSources: string[];
}

type EthicalFramework = 'UTILITARIAN' | 'DEONTOLOGICAL' | 'VIRTUE_ETHICS' | 'NONE';

interface EthicalConstraint {
    id: string;
    name: string;
    description: string;
    enabled: boolean;
    category: 'FAIRNESS' | 'TRANSPARENCY' | 'PRIVACY' | 'ACCOUNTABILITY' | 'SECURITY';
}

interface ChatMessage {
    id: string;
    sender: 'USER' | 'AI';
    text: string;
    timestamp: string;
    isThinking?: boolean;
    relatedActionId?: string;
}

type AIActionStatus = 'PENDING' | 'EXECUTED' | 'SUCCESS' | 'FAILED' | 'CANCELLED';

interface AIAction {
    id: string;
    timestamp: string;
    actionType: string;
    description: string;
    parameters: Record<string, any>;
    status: AIActionStatus;
    outcome: string;
    reasoning: ReasoningStep[];
}

interface ReasoningStep {
    step: number;
    thought: string;
    linkedGoalIds: string[];
    riskAssessment: string;
    ethicalCheck: string;
}

interface PerformanceMetric {
    portfolioValue: { date: string; value: number }[];
    goalProgress: { name: string; progress: number }[];
    assetAllocation: { name: string; value: number }[];
    aiPerformanceRadar: { subject: string; A: number; fullMark: number }[];
}

interface AppState {
    goals: Goal[];
    riskParameters: RiskParameters;
    ethicalFramework: EthicalFramework;
    ethicalConstraints: EthicalConstraint[];
    chatHistory: ChatMessage[];
    actionLog: AIAction[];
    performanceMetrics: PerformanceMetric;
}

type AppAction =
    | { type: 'UPDATE_GOAL'; payload: Goal }
    | { type: 'ADD_GOAL'; payload: Goal }
    | { type: 'DELETE_GOAL'; payload: { id: string } }
    | { type: 'UPDATE_RISK_PARAMETERS'; payload: Partial<RiskParameters> }
    | { type: 'UPDATE_ETHICAL_FRAMEWORK'; payload: EthicalFramework }
    | { type: 'TOGGLE_ETHICAL_CONSTRAINT'; payload: { id: string } }
    | { type: 'ADD_CHAT_MESSAGE'; payload: ChatMessage }
    | { type: 'ADD_AI_ACTION'; payload: AIAction }
    | { type: 'UPDATE_AI_ACTION_STATUS'; payload: { id: string; status: AIActionStatus; outcome: string } }
    | { type: 'SET_AI_THINKING'; payload: boolean };

// --- MOCK DATA & INITIAL STATE ---

const initialGoals: Goal[] = [
    {
        id: 'g1', name: 'Retirement Savings', category: 'FINANCIAL',
        description: 'Save for retirement by age 65.',
        targetValue: 2000000, currentValue: 450000, deadline: '2050-12-31',
        priority: 10, status: 'IN_PROGRESS', subGoals: [
            { id: 'sg1', name: 'Max out 401k contributions', category: 'FINANCIAL', description: 'Contribute the maximum allowed amount to 401k each year.', targetValue: 22500, currentValue: 18000, deadline: '2024-12-31', priority: 9, status: 'IN_PROGRESS', subGoals: [] },
        ]
    },
    {
        id: 'g2', name: 'Learn Python for Data Science', category: 'PERSONAL_DEVELOPMENT',
        description: 'Complete an advanced Python course and build 3 portfolio projects.',
        targetValue: 3, currentValue: 1, deadline: '2025-06-30',
        priority: 7, status: 'IN_PROGRESS', subGoals: []
    },
    {
        id: 'g3', name: 'Run a Half Marathon', category: 'HEALTH_WELLNESS',
        description: 'Train for and complete a 13.1 mile race.',
        targetValue: 13.1, currentValue: 5.2, deadline: '2024-10-31',
        priority: 8, status: 'IN_PROGRESS', subGoals: []
    },
];

const initialEthicalConstraints: EthicalConstraint[] = [
    { id: 'e1', name: 'Algorithmic Fairness', description: 'Ensure AI actions do not create or reinforce unfair bias against individuals or groups.', category: 'FAIRNESS', enabled: true },
    { id: 'e2', name: 'Explainable AI (XAI)', description: 'AI reasoning for significant decisions must be understandable to the user.', category: 'TRANSPARENCY', enabled: true },
    { id: 'e3', name: 'Data Minimization', description: 'Only access and process data that is strictly necessary for the current task.', category: 'PRIVACY', enabled: true },
    { id: 'e4', name: 'Human-in-the-Loop', description: 'Require user confirmation for actions exceeding a certain risk threshold.', category: 'ACCOUNTABILITY', enabled: false },
    { id: 'e5', name: 'Robustness & Reliability', description: 'Ensure AI systems are secure and function reliably under a variety of conditions.', category: 'SECURITY', enabled: true },
    { id: 'e6', name: 'Beneficence', description: 'Actions should be intended to produce a net benefit for the user.', category: 'FAIRNESS', enabled: true },
    { id: 'e7', name: 'Non-maleficence', description: 'AI must not take actions that could knowingly cause harm.', category: 'SECURITY', enabled: true },
];

const initialActionLog: AIAction[] = [
    {
        id: 'a1', timestamp: new Date(Date.now() - 86400000).toISOString(), actionType: 'PORTFOLIO_REBALANCE',
        description: 'Rebalanced portfolio to align with Aggressive risk profile.',
        parameters: { from: '70/30 Stocks/Bonds', to: '85/15 Stocks/Bonds' },
        status: 'SUCCESS', outcome: 'Executed trades for $15,000 in VTI and sold $15,000 in BND.',
        reasoning: [
            { step: 1, thought: 'User set risk profile to "Aggressive". Current allocation is 70/30, which is closer to "Moderate".', linkedGoalIds: ['g1'], riskAssessment: 'Within user-defined drawdown limits.', ethicalCheck: 'Pass: Action is fair and transparent.' },
            { step: 2, thought: 'Calculating optimal trades to shift allocation to 85/15. This involves selling bonds and buying equities.', linkedGoalIds: ['g1'], riskAssessment: 'Market volatility is moderate. Transaction costs are minimal.', ethicalCheck: 'Pass: Data used (portfolio state) is necessary.' },
            { step: 3, thought: 'Executing trades via brokerage API.', linkedGoalIds: ['g1'], riskAssessment: 'API connection is secure. Action is reversible if needed.', ethicalCheck: 'Pass: Action is auditable.' },
        ]
    },
    {
        id: 'a2', timestamp: new Date(Date.now() - 3600000 * 5).toISOString(), actionType: 'COURSE_ENROLLMENT',
        description: 'Identified and suggested a top-rated Python course.',
        parameters: { course: 'Advanced Python for ML on Coursera' },
        status: 'PENDING', outcome: 'Awaiting user approval to enroll.',
        reasoning: [
            { step: 1, thought: 'User goal "Learn Python for Data Science" is active.', linkedGoalIds: ['g2'], riskAssessment: 'Low risk. Financial cost is $49/month.', ethicalCheck: 'Pass: Aligns with user\'s stated goals.' },
            { step: 2, thought: 'Scanned top learning platforms for courses matching criteria: advanced, data science focus, high ratings.', linkedGoalIds: ['g2'], riskAssessment: 'Privacy check: Only used public course data.', ethicalCheck: 'Pass: Transparently sourced information.' },
        ]
    },
];

const initialPerformanceMetrics: PerformanceMetric = {
    portfolioValue: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (30 - i) * 86400000).toLocaleDateString(),
        value: 450000 + (i * 500) + (Math.random() - 0.5) * 5000,
    })),
    goalProgress: initialGoals.map(g => ({ name: g.name, progress: (g.currentValue / g.targetValue) * 100 })),
    assetAllocation: [
        { name: 'US Equities', value: 382500 },
        { name: 'International Equities', value: 67500 },
        { name: 'Bonds', value: 45000 },
        { name: 'Cash', value: 5000 },
    ],
    aiPerformanceRadar: [
        { subject: 'Goal Alignment', A: 95, fullMark: 100 },
        { subject: 'Efficiency', A: 88, fullMark: 100 },
        { subject: 'Risk Management', A: 92, fullMark: 100 },
        { subject: 'Ethical Adherence', A: 100, fullMark: 100 },
        { subject: 'Autonomy', A: 70, fullMark: 100 },
        { subject: 'Proactivity', A: 85, fullMark: 100 },
    ],
};

const initialState: AppState = {
    goals: initialGoals,
    riskParameters: {
        investmentRisk: 'AGGRESSIVE',
        maxPortfolioDrawdown: 15,
        operationalAutonomyLevel: 7,
        dataPrivacySensitivity: 8,
        allowedDataSources: ['Brokerage Account', 'Bank Accounts', 'Public Web Data', 'Calendar'],
    },
    ethicalFramework: 'UTILITARIAN',
    ethicalConstraints: initialEthicalConstraints,
    chatHistory: [
        { id: 'c1', sender: 'AI', text: "Hello! I am your Personal AI Twin. How can I assist you today? You can configure my behavior in the 'Configuration' tab or review my performance in the 'Dashboard' tab.", timestamp: new Date().toISOString() },
    ],
    actionLog: initialActionLog,
    performanceMetrics: initialPerformanceMetrics,
};

// --- REDUCER ---

function appReducer(state: AppState, action: AppAction): AppState {
    switch (action.type) {
        case 'UPDATE_GOAL':
            return {
                ...state,
                goals: state.goals.map(g => g.id === action.payload.id ? action.payload : g),
            };
        case 'UPDATE_RISK_PARAMETERS':
            return {
                ...state,
                riskParameters: { ...state.riskParameters, ...action.payload },
            };
        case 'UPDATE_ETHICAL_FRAMEWORK':
            return {
                ...state,
                ethicalFramework: action.payload,
            };
        case 'TOGGLE_ETHICAL_CONSTRAINT':
            return {
                ...state,
                ethicalConstraints: state.ethicalConstraints.map(c =>
                    c.id === action.payload.id ? { ...c, enabled: !c.enabled } : c
                ),
            };
        case 'ADD_CHAT_MESSAGE':
            // Remove any "thinking" message before adding the new one
            const filteredHistory = state.chatHistory.filter(m => !m.isThinking);
            return {
                ...state,
                chatHistory: [...filteredHistory, action.payload],
            };
        case 'SET_AI_THINKING':
            if (action.payload) {
                // Add a thinking message
                const thinkingMessage: ChatMessage = {
                    id: `thinking-${Date.now()}`,
                    sender: 'AI',
                    text: '...',
                    timestamp: new Date().toISOString(),
                    isThinking: true,
                };
                return { ...state, chatHistory: [...state.chatHistory, thinkingMessage] };
            } else {
                // Remove the thinking message
                return { ...state, chatHistory: state.chatHistory.filter(m => !m.isThinking) };
            }
        case 'ADD_AI_ACTION':
            return {
                ...state,
                actionLog: [action.payload, ...state.actionLog],
            };
        case 'UPDATE_AI_ACTION_STATUS':
            return {
                ...state,
                actionLog: state.actionLog.map(a =>
                    a.id === action.payload.id ? { ...a, status: action.payload.status, outcome: action.payload.outcome } : a
                ),
            };
        default:
            return state;
    }
}

// --- SUB-COMPONENTS ---

const GoalEditor = ({ goal, dispatch }: { goal: Goal; dispatch: React.Dispatch<AppAction> }) => {
    const [localGoal, setLocalGoal] = useState(goal);

    const handleUpdate = () => {
        dispatch({ type: 'UPDATE_GOAL', payload: localGoal });
    };

    const progress = useMemo(() => (localGoal.currentValue / localGoal.targetValue) * 100, [localGoal]);

    return (
        <Card className="mb-4 bg-gray-800/50">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    {goal.category === 'FINANCIAL' && <CircleDollarSign className="text-green-400" />}
                    {goal.category === 'PERSONAL_DEVELOPMENT' && <BrainCircuit className="text-blue-400" />}
                    {goal.category === 'HEALTH_WELLNESS' && <HeartPulse className="text-red-400" />}
                    {localGoal.name}
                </CardTitle>
                <CardDescription>{localGoal.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-sm font-medium text-gray-400">Goal Name</label>
                        <Input value={localGoal.name} onChange={e => setLocalGoal({ ...localGoal, name: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-400">Category</label>
                        <Select value={localGoal.category} onValueChange={val => setLocalGoal({ ...localGoal, category: val as GoalCategory })}>
                            <SelectItem value="FINANCIAL">Financial</SelectItem>
                            <SelectItem value="PERSONAL_DEVELOPMENT">Personal Development</SelectItem>
                            <SelectItem value="HEALTH_WELLNESS">Health & Wellness</SelectItem>
                        </Select>
                    </div>
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-400">Description</label>
                    <Textarea value={localGoal.description} onChange={e => setLocalGoal({ ...localGoal, description: e.target.value })} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-sm font-medium text-gray-400">Current Value</label>
                        <Input type="number" value={localGoal.currentValue} onChange={e => setLocalGoal({ ...localGoal, currentValue: parseFloat(e.target.value) })} />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-400">Target Value</label>
                        <Input type="number" value={localGoal.targetValue} onChange={e => setLocalGoal({ ...localGoal, targetValue: parseFloat(e.target.value) })} />
                    </div>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2.5">
                    <div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-sm font-medium text-gray-400">Deadline</label>
                        <Input type="date" value={localGoal.deadline} onChange={e => setLocalGoal({ ...localGoal, deadline: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-400">Priority ({localGoal.priority})</label>
                        <Slider value={[localGoal.priority]} onValueChange={val => setLocalGoal({ ...localGoal, priority: val[0] })} min={1} max={10} step={1} />
                    </div>
                </div>
            </CardContent>
            <CardFooter>
                <Button onClick={handleUpdate}>Save Changes</Button>
            </CardFooter>
        </Card>
    );
};

const ConfigurationTab = ({ state, dispatch }: { state: AppState; dispatch: React.Dispatch<AppAction> }) => {
    const { riskParameters, ethicalFramework, ethicalConstraints, goals } = state;

    const handleRiskChange = (key: keyof RiskParameters, value: any) => {
        dispatch({ type: 'UPDATE_RISK_PARAMETERS', payload: { [key]: value } });
    };

    return (
        <div className="space-y-8">
            <Accordion type="single" collapsible defaultValue="goals">
                <AccordionItem value="goals">
                    <AccordionTrigger>
                        <Target className="text-green-400" />
                        Goals & Objectives
                    </AccordionTrigger>
                    <AccordionContent>
                        <p className="text-gray-400 mb-4">Define the high-level goals for your AI Twin. It will use these to guide its autonomous actions.</p>
                        {goals.map(goal => <GoalEditor key={goal.id} goal={goal} dispatch={dispatch} />)}
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="risk">
                    <AccordionTrigger>
                        <Scale className="text-yellow-400" />
                        Risk Parameters
                    </AccordionTrigger>
                    <AccordionContent>
                        <p className="text-gray-400 mb-6">Set the boundaries for your AI's risk-taking behavior across different domains.</p>
                        <div className="space-y-6">
                            <div>
                                <label className="text-lg font-semibold text-gray-200">Investment Risk Profile</label>
                                <p className="text-sm text-gray-400 mb-2">Determines the strategy for managing your financial portfolio.</p>
                                <Select value={riskParameters.investmentRisk} onValueChange={val => handleRiskChange('investmentRisk', val)}>
                                    <SelectItem value="CONSERVATIVE">Conservative</SelectItem>
                                    <SelectItem value="MODERATE">Moderate</SelectItem>
                                    <SelectItem value="AGGRESSIVE">Aggressive</SelectItem>
                                    <SelectItem value="SPECULATIVE">Speculative</SelectItem>
                                </Select>
                            </div>
                            <div>
                                <label className="text-lg font-semibold text-gray-200">Max Portfolio Drawdown ({riskParameters.maxPortfolioDrawdown}%)</label>
                                <p className="text-sm text-gray-400 mb-2">The maximum percentage your portfolio is allowed to lose before the AI takes defensive action.</p>
                                <Slider value={[riskParameters.maxPortfolioDrawdown]} onValueChange={val => handleRiskChange('maxPortfolioDrawdown', val[0])} min={5} max={50} step={1} />
                            </div>
                            <div>
                                <label className="text-lg font-semibold text-gray-200">Operational Autonomy Level ({riskParameters.operationalAutonomyLevel}/10)</label>
                                <p className="text-sm text-gray-400 mb-2">How much freedom the AI has to act without your direct approval. (1: Manual, 10: Fully Autonomous)</p>
                                <Slider value={[riskParameters.operationalAutonomyLevel]} onValueChange={val => handleRiskChange('operationalAutonomyLevel', val[0])} min={1} max={10} step={1} />
                            </div>
                            <div>
                                <label className="text-lg font-semibold text-gray-200">Data Privacy Sensitivity ({riskParameters.dataPrivacySensitivity}/10)</label>
                                <p className="text-sm text-gray-400 mb-2">Controls how cautiously the AI handles your personal data. (1: Open, 10: Highly Restricted)</p>
                                <Slider value={[riskParameters.dataPrivacySensitivity]} onValueChange={val => handleRiskChange('dataPrivacySensitivity', val[0])} min={1} max={10} step={1} />
                            </div>
                        </div>
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="ethics">
                    <AccordionTrigger>
                        <ShieldCheck className="text-indigo-400" />
                        Ethical Framework
                    </AccordionTrigger>
                    <AccordionContent>
                        <p className="text-gray-400 mb-6">Establish the moral and ethical guidelines for your AI's decision-making process.</p>
                        <div className="space-y-6">
                            <div>
                                <label className="text-lg font-semibold text-gray-200">Core Ethical Philosophy</label>
                                <p className="text-sm text-gray-400 mb-2">The primary framework the AI will use to resolve ethical dilemmas.</p>
                                <Select value={ethicalFramework} onValueChange={val => dispatch({ type: 'UPDATE_ETHICAL_FRAMEWORK', payload: val as EthicalFramework })}>
                                    <SelectItem value="UTILITARIAN">Utilitarian (Greatest good for the greatest number)</SelectItem>
                                    <SelectItem value="DEONTOLOGICAL">Deontological (Adherence to moral rules)</SelectItem>
                                    <SelectItem value="VIRTUE_ETHICS">Virtue Ethics (Focus on moral character)</SelectItem>
                                </Select>
                            </div>
                            <div>
                                <label className="text-lg font-semibold text-gray-200 mb-2 block">Specific Constraints</label>
                                <div className="space-y-4">
                                    {ethicalConstraints.map(constraint => (
                                        <div key={constraint.id} className="flex items-center justify-between p-3 bg-gray-800/70 rounded-md">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h4 className="font-medium text-gray-200">{constraint.name}</h4>
                                                    <Tooltip content={constraint.description}>
                                                        <Info className="w-4 h-4 text-gray-500 cursor-pointer" />
                                                    </Tooltip>
                                                </div>
                                                <p className="text-xs text-gray-400">{constraint.category}</p>
                                            </div>
                                            <Switch checked={constraint.enabled} onCheckedChange={() => dispatch({ type: 'TOGGLE_ETHICAL_CONSTRAINT', payload: { id: constraint.id } })} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
};

const ChatInterface = ({ state, dispatch }: { state: AppState; dispatch: React.Dispatch<AppAction> }) => {
    const [input, setInput] = useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [state.chatHistory]);

    const handleSendMessage = () => {
        if (!input.trim()) return;

        const userMessage: ChatMessage = {
            id: `user-${Date.now()}`,
            sender: 'USER',
            text: input,
            timestamp: new Date().toISOString(),
        };
        dispatch({ type: 'ADD_CHAT_MESSAGE', payload: userMessage });
        setInput('');

        // Simulate AI response
        dispatch({ type: 'SET_AI_THINKING', payload: true });
        setTimeout(() => {
            dispatch({ type: 'SET_AI_THINKING', payload: false });
            const aiResponse: ChatMessage = {
                id: `ai-${Date.now()}`,
                sender: 'AI',
                text: `I've received your command: "${input}". I will analyze it based on your current goals and constraints and take appropriate action if necessary.`,
                timestamp: new Date().toISOString(),
            };
            dispatch({ type: 'ADD_CHAT_MESSAGE', payload: aiResponse });

            // Simulate a related action
            if (input.toLowerCase().includes('portfolio')) {
                setTimeout(() => {
                    const newAction: AIAction = {
                        id: `a-${Date.now()}`,
                        timestamp: new Date().toISOString(),
                        actionType: 'PORTFOLIO_ANALYSIS',
                        description: `Initiated portfolio analysis based on user command: "${input}"`,
                        parameters: { command: input },
                        status: 'PENDING',
                        outcome: 'Analysis in progress...',
                        reasoning: [
                            { step: 1, thought: 'User issued a direct command related to their portfolio.', linkedGoalIds: ['g1'], riskAssessment: 'Low risk, analysis only.', ethicalCheck: 'Pass.' }
                        ]
                    };
                    dispatch({ type: 'ADD_AI_ACTION', payload: newAction });
                }, 1500);
            }

        }, 1500 + Math.random() * 1000);
    };

    return (
        <div className="flex flex-col h-[70vh]">
            <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-900/50 rounded-t-lg">
                {state.chatHistory.map(msg => (
                    <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'USER' ? 'justify-end' : 'justify-start'}`}>
                        {msg.sender === 'AI' && <Bot className="w-8 h-8 text-indigo-400 flex-shrink-0" />}
                        <div className={`max-w-lg p-3 rounded-lg ${msg.sender === 'USER' ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                            {msg.isThinking ? (
                                <div className="flex items-center gap-1">
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-0"></span>
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></span>
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-300"></span>
                                </div>
                            ) : (
                                <p>{msg.text}</p>
                            )}
                        </div>
                        {msg.sender === 'USER' && <User className="w-8 h-8 text-gray-400 flex-shrink-0" />}
                    </div>
                ))}
                <div ref={chatEndRef} />
            </div>
            <div className="p-4 border-t border-gray-700 bg-gray-800 rounded-b-lg">
                <div className="flex gap-4">
                    <Input
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type a command, e.g., 'Rebalance my portfolio to be more aggressive'"
                    />
                    <Button onClick={handleSendMessage}>Send</Button>
                </div>
            </div>
        </div>
    );
};

const DashboardTab = ({ state }: { state: AppState }) => {
    const [selectedAction, setSelectedAction] = useState<AIAction | null>(state.actionLog[0] || null);
    const { performanceMetrics, actionLog } = state;
    const PIE_COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042'];

    const getStatusIcon = (status: AIActionStatus) => {
        switch (status) {
            case 'SUCCESS': return <CheckCircle className="text-green-500" />;
            case 'FAILED': return <XCircle className="text-red-500" />;
            case 'PENDING': return <AlertCircle className="text-yellow-500" />;
            case 'EXECUTED': return <Sparkles className="text-blue-500" />;
            case 'CANCELLED': return <XCircle className="text-gray-500" />;
            default: return null;
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Actions and Reasoning */}
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><ClipboardList /> Recent AI Actions</CardTitle>
                        <CardDescription>A log of all autonomous and user-initiated actions taken by your AI Twin.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="max-h-[400px] overflow-y-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Timestamp</TableHead>
                                        <TableHead>Action</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Details</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {actionLog.map(action => (
                                        <TableRow key={action.id} className="cursor-pointer" onClick={() => setSelectedAction(action)}>
                                            <TableCell>{new Date(action.timestamp).toLocaleString()}</TableCell>
                                            <TableCell className="font-medium text-gray-200">{action.actionType}</TableCell>
                                            <TableCell><div className="flex items-center gap-2">{getStatusIcon(action.status)} {action.status}</div></TableCell>
                                            <TableCell><Button variant="ghost" size="sm">View</Button></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                {selectedAction && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><FileText /> Reasoning Trace for Action: {selectedAction.actionType}</CardTitle>
                            <CardDescription>An explanation of the AI's thought process for the selected action.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {selectedAction.reasoning.map(step => (
                                    <div key={step.step} className="flex gap-4 p-3 bg-gray-900/50 rounded-md">
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white">{step.step}</div>
                                        <div>
                                            <p className="font-semibold text-gray-200">{step.thought}</p>
                                            <div className="text-xs text-gray-400 mt-2 space-y-1">
                                                <p><span className="font-semibold">Linked Goals:</span> {step.linkedGoalIds.join(', ') || 'N/A'}</p>
                                                <p><span className="font-semibold">Risk Assessment:</span> {step.riskAssessment}</p>
                                                <p><span className="font-semibold">Ethical Check:</span> {step.ethicalCheck}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                        <CardFooter>
                            <p className="text-sm text-gray-300"><span className="font-semibold">Final Outcome:</span> {selectedAction.outcome}</p>
                        </CardFooter>
                    </Card>
                )}
            </div>

            {/* Right Column: Performance Metrics */}
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Portfolio Value</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={200}>
                            <LineChart data={performanceMetrics.portfolioValue}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
                                <XAxis dataKey="date" stroke="#A0AEC0" fontSize={12} />
                                <YAxis stroke="#A0AEC0" fontSize={12} tickFormatter={(value) => `$${(value / 1000)}k`} />
                                <RechartsTooltip contentStyle={{ backgroundColor: '#1A202C', border: '1px solid #4A5568' }} />
                                <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Goal Progress</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={performanceMetrics.goalProgress} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
                                <XAxis type="number" stroke="#A0AEC0" fontSize={12} />
                                <YAxis type="category" dataKey="name" width={120} stroke="#A0AEC0" fontSize={12} />
                                <RechartsTooltip contentStyle={{ backgroundColor: '#1A202C', border: '1px solid #4A5568' }} />
                                <Bar dataKey="progress" fill="#82ca9d" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Asset Allocation</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={200}>
                            <PieChart>
                                <Pie data={performanceMetrics.assetAllocation} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
                                    {performanceMetrics.assetAllocation.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <RechartsTooltip contentStyle={{ backgroundColor: '#1A202C', border: '1px solid #4A5568' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>AI Performance Dimensions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={250}>
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={performanceMetrics.aiPerformanceRadar}>
                                <PolarGrid stroke="#4A5568" />
                                <PolarAngleAxis dataKey="subject" stroke="#A0AEC0" fontSize={12} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#4A5568" />
                                <Radar name="Performance" dataKey="A" stroke="#ffc658" fill="#ffc658" fillOpacity={0.6} />
                                <RechartsTooltip contentStyle={{ backgroundColor: '#1A202C', border: '1px solid #4A5568' }} />
                            </RadarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};


// --- MAIN COMPONENT ---

export default function PersonalAITwinConsole() {
    const [state, dispatch] = useReducer(appReducer, initialState);

    return (
        <div className="bg-gray-900 text-gray-200 min-h-screen p-4 sm:p-6 lg:p-8 font-sans">
            <div className="max-w-screen-2xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-4xl font-bold text-white flex items-center gap-3">
                        <Bot className="w-10 h-10 text-indigo-400" />
                        Personal AI Twin Console
                    </h1>
                    <p className="text-lg text-gray-400 mt-2">Configure, command, and monitor your autonomous digital agent.</p>
                </header>

                <main>
                    <Tabs defaultValue="chat" className="w-full">
                        <TabsList>
                            <TabsTrigger value="chat"><MessageSquare className="w-5 h-5 mr-2" />Chat</TabsTrigger>
                            <TabsTrigger value="dashboard"><Sparkles className="w-5 h-5 mr-2" />Dashboard</TabsTrigger>
                            <TabsTrigger value="configuration"><SlidersHorizontal className="w-5 h-5 mr-2" />Configuration</TabsTrigger>
                        </TabsList>

                        <TabsContent value="chat">
                            <ChatInterface state={state} dispatch={dispatch} />
                        </TabsContent>
                        <TabsContent value="dashboard">
                            <DashboardTab state={state} />
                        </TabsContent>
                        <TabsContent value="configuration">
                            <ConfigurationTab state={state} dispatch={dispatch} />
                        </TabsContent>
                    </Tabs>
                </main>
            </div>
        </div>
    );
}