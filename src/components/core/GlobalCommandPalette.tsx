import React, { useState, useEffect, useCallback, useMemo, useRef, createContext, useContext } from 'react';
import Card from '../../../Card'; // Assuming common component path
import Input from '../../../Input'; // Assuming common component path
import Modal from '../../../Modal'; // Assuming common component path
import Button from '../../../Button'; // Assuming common component path
import {
    MagnifyingGlassIcon, RocketLaunchIcon, FunnelIcon, ListBulletIcon, ChartBarIcon,
    Cog8ToothIcon, PlusIcon, UserIcon, TrophyIcon, DocumentTextIcon, FolderIcon, LightBulbIcon, ChevronRightIcon,
    CalendarDaysIcon, CurrencyDollarIcon, XMarkIcon, ExclamationTriangleIcon, ServerStackIcon
} from '@heroicons/react/24/outline';
import { GoogleGenAI } from "@google/genai";

// --- Assuming necessary types and context functions are available globally or via explicit setup ---
// Since we cannot import state hooks from other views, we define placeholder types for clarity:
type SalesTeamMember = { id: string; name: string; role: string; }; // Placeholder
type Partner = { id: string; name: string; tier: string; status: string; }; // Placeholder

// --- Simplified Component Placeholders (to ensure the palette code runs independently) ---
// In a real application, these would be imported from '../../../'
const SimpleModal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; size?: 'sm' | 'md' | 'lg' }> = ({ isOpen, onClose, title, children, size = 'lg' }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] backdrop-blur-sm" onClick={onClose}>
            <div className={`bg-gray-800 rounded-xl shadow-2xl max-h-[80vh] w-full max-w-xl transition-all duration-300 transform scale-100 border border-gray-700`} onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-xl font-semibold text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><XMarkIcon className="h-6 w-6" /></button>
                </div>
                <div className="overflow-y-auto p-4 max-h-[calc(80vh-6rem)]">
                    {children}
                </div>
            </div>
        </div>
    );
};

const SimpleInput: React.FC<{ value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder: string; className?: string; icon?: React.ElementType }> = ({ value, onChange, placeholder, className, icon: Icon }) => (
    <div className="relative">
        {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />}
        <input
            type="text"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className={`w-full bg-gray-700/50 p-3 rounded-lg text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500 ${Icon ? 'pl-10' : 'pl-4'} ${className}`}
        />
    </div>
);
// --- End of Simple Component Placeholders ---

// --- Core Palette Types and Context ---

interface CommandAction {
    id: string;
    label: string;
    description: string;
    keywords: string[];
    icon: React.ElementType;
    action: (args?: any) => void;
    category: 'Navigation' | 'Sales' | 'Partners' | 'AI Tools' | 'Settings';
    path?: string; // For navigation commands
}

// Global context to expose the palette controller
interface CommandPaletteController {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    toggle: () => void;
}

export const CommandPaletteContext = createContext<CommandPaletteController | undefined>(undefined);

export const useCommandPalette = () => {
    const context = useContext(CommandPaletteContext);
    if (!context) {
        // This is fine if used outside the provider, allowing local component control
        return { isOpen: false, setIsOpen: () => {}, toggle: () => {} };
    }
    return context;
};

// --- Command Definition and Logic ---

interface GlobalActionsProps {
    // Actions assumed to be passed from the parent application state/router
    onNavigate: (view: 'sales' | 'partners' | 'settings') => void;
    onViewChange: (domain: 'sales' | 'partners', view: string) => void;
    onOpenAddDeal: () => void;
    onOpenAddPartner: () => void;
    onTriggerAiVetting: (name?: string) => void;
    onShowToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

const getCommandActions = ({ onNavigate, onViewChange, onOpenAddDeal, onOpenAddPartner, onTriggerAiVetting, onShowToast }: GlobalActionsProps): CommandAction[] => ([
    // Navigation
    {
        id: 'nav-sales-dashboard',
        label: 'Go to Sales Dashboard',
        description: 'View sales KPIs and pipeline summary.',
        keywords: ['sales', 'pipeline', 'dashboard', 'summary', 'overview', 'kpi'],
        icon: ChartBarIcon,
        action: () => { onNavigate('sales'); onViewChange('sales', 'analytics'); },
        category: 'Navigation',
        path: '/sales/dashboard'
    },
    {
        id: 'nav-partner-hub',
        label: 'Go to Partner Hub',
        description: 'View partner directory and performance.',
        keywords: ['partner', 'directory', 'hub', 'channel', 'ecosystem'],
        icon: FolderIcon,
        action: () => { onNavigate('partners'); onViewChange('partners', 'directory'); },
        category: 'Navigation',
        path: '/partners/directory'
    },
    {
        id: 'nav-sales-list',
        label: 'View Sales Deal List',
        description: 'See all sales deals in a table view.',
        keywords: ['sales', 'deals', 'list', 'table', 'data'],
        icon: ListBulletIcon,
        action: () => { onNavigate('sales'); onViewChange('sales', 'list'); },
        category: 'Sales'
    },
    {
        id: 'nav-sales-pipeline',
        label: 'View Sales Pipeline Funnel',
        description: 'Visualize the current sales funnel.',
        keywords: ['sales', 'pipeline', 'funnel', 'stages'],
        icon: FunnelIcon,
        action: () => { onNavigate('sales'); onViewChange('sales', 'pipeline'); },
        category: 'Sales'
    },
    {
        id: 'nav-settings',
        label: 'Open Dashboard Settings',
        description: 'Configure layout and preferences.',
        keywords: ['settings', 'config', 'preferences', 'columns', 'view'],
        icon: Cog8ToothIcon,
        action: () => { onNavigate('sales'); onViewChange('sales', 'settings'); }, // Assuming settings is often accessed from sales view
        category: 'Settings'
    },

    // Data Entry
    {
        id: 'action-add-deal',
        label: 'Create New Sales Deal',
        description: 'Quickly register a new deal opportunity.',
        keywords: ['create', 'new', 'deal', 'opportunity', 'sales', 'entry'],
        icon: PlusIcon,
        action: onOpenAddDeal,
        category: 'Data Entry'
    },
    {
        id: 'action-add-partner',
        label: 'Add New Partner',
        description: 'Register a new partner organization.',
        keywords: ['create', 'new', 'partner', 'onboard', 'ecosystem'],
        icon: UserIcon,
        action: onOpenAddPartner,
        category: 'Data Entry'
    },

    // AI Tools
    {
        id: 'ai-vetting-partner',
        label: 'AI Partner Vetting',
        description: 'Trigger AI risk assessment for a prospective partner.',
        keywords: ['ai', 'vetting', 'risk', 'assessment', 'partner', 'analyze'],
        icon: ExclamationTriangleIcon,
        action: () => { onTriggerAiVetting(); onShowToast('Opening AI Vetting Tool...', 'info'); },
        category: 'AI Tools'
    },
    {
        id: 'ai-deal-probability',
        label: 'Get AI Deal Probability',
        description: 'Run AI model to predict close probability for a deal.',
        keywords: ['ai', 'probability', 'deal', 'predict', 'score', 'risk'],
        icon: RocketLaunchIcon,
        action: () => { onShowToast('Feature not fully integrated here. Search for a deal and open details.', 'info'); },
        category: 'AI Tools'
    },
]);

const fuzzySearch = (query: string, actions: CommandAction[]): CommandAction[] => {
    if (!query) {
        // If no query, return the default 10 most important actions
        return actions.slice(0, 10);
    }
    const lowerQuery = query.toLowerCase();
    const results = actions
        .map(action => {
            let score = 0;

            // 1. Exact matches (high score)
            if (action.label.toLowerCase() === lowerQuery) score += 100;

            // 2. Starts with/Label match (medium-high score)
            if (action.label.toLowerCase().startsWith(lowerQuery)) score += 70;
            if (action.label.toLowerCase().includes(lowerQuery)) score += 50;

            // 3. Keyword match (medium score)
            action.keywords.forEach(keyword => {
                if (keyword.toLowerCase().includes(lowerQuery)) score += 30;
            });

            // 4. Description match (low score)
            if (action.description.toLowerCase().includes(lowerQuery)) score += 10;

            return { action, score };
        })
        .filter(result => result.score > 0)
        .sort((a, b) => b.score - a.score)
        .map(result => result.action);

    return results;
};

// --- AI Interpretation Mock ---

const AI_INTERPRETATION_MAPPING: { [key: string]: string } = {
    'create new deal': 'action-add-deal',
    'add a deal': 'action-add-deal',
    'check risk on a new partner': 'ai-vetting-partner',
    'go to sales report': 'nav-sales-dashboard',
    'show me the pipeline': 'nav-sales-pipeline',
    'view partner list': 'nav-partner-hub'
    // In a real app, Gemini would generate JSON output mapping to action IDs and parameters.
};

const aiService = {
    generateContent: async (prompt: string): Promise<string> => {
        if (!process.env.NEXT_PUBLIC_GEMINI_API_KEY) {
            console.warn("Gemini API key not configured. Mocking AI response.");
            const matchedKey = Object.keys(AI_INTERPRETATION_MAPPING).find(key => prompt.toLowerCase().includes(key));
            return matchedKey ? JSON.stringify({ actionId: AI_INTERPRETATION_MAPPING[matchedKey] }) : "I'm sorry, I couldn't map that to a specific action. Please try searching normally.";
        }

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY as string });
            // Advanced prompt instructing the model to output a parsable JSON structure
            const systemInstruction = `You are a command palette AI assistant. Your task is to analyze the user's request and map it to the best available action ID from the list: [${getCommandActions({} as GlobalActionsProps).map(a => a.id).join(', ')}]. If the intent is unclear, use 'no-match'. Output ONLY a single JSON object: {"actionId": "ID", "certainty": 0.9}.`;
            
            const response = await ai.models.generateContent({ 
                model: 'gemini-2.5-flash',
                contents: [
                    { role: "user", parts: [{ text: prompt }] }
                ],
                config: {
                    systemInstruction: systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: "object",
                        properties: {
                            actionId: { type: "string", description: "The ID of the command action." },
                            certainty: { type: "number", description: "Confidence score (0.0 to 1.0)." }
                        }
                    }
                }
            });
            return response.text;
        } catch (err) {
            console.error("AI Generation Error:", err);
            return JSON.stringify({ actionId: "ai-error" });
        }
    },
};

const useAiCommandInterpretation = (query: string, actions: CommandAction[]) => {
    const [aiResult, setAiResult] = useState<CommandAction | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (!query || query.length < 5 || query.toLowerCase().startsWith('search')) {
            setAiResult(null);
            return;
        }

        const interpret = async () => {
            setIsLoading(true);
            try {
                const responseText = await aiService.generateContent(query);
                const result = JSON.parse(responseText);

                if (result.actionId && result.certainty > 0.8) {
                    const matchedAction = actions.find(a => a.id === result.actionId);
                    if (matchedAction) {
                        setAiResult(matchedAction);
                        return;
                    }
                }
                setAiResult(null);
            } catch (e) {
                console.error("Failed to parse AI response:", e);
                setAiResult(null);
            } finally {
                setIsLoading(false);
            }
        };

        const debouncedInterpret = setTimeout(interpret, 800);
        return () => clearTimeout(debouncedInterpret);
    }, [query, actions]);

    return { aiResult, isLoading };
};


// --- Command Palette Component ---

interface GlobalCommandPaletteProps extends GlobalActionsProps {
    // We pass the controller functions here if we are using this component directly
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
}

export const GlobalCommandPalette: React.FC<GlobalCommandPaletteProps> = ({
    isOpen, setIsOpen, onNavigate, onViewChange, onOpenAddDeal, onOpenAddPartner, onTriggerAiVetting, onShowToast
}) => {
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);

    const allActions = useMemo(() => getCommandActions({ onNavigate, onViewChange, onOpenAddDeal, onOpenAddPartner, onTriggerAiVetting, onShowToast }), [
        onNavigate, onViewChange, onOpenAddDeal, onOpenAddPartner, onTriggerAiVetting, onShowToast
    ]);

    const { aiResult, isLoading } = useAiCommandInterpretation(query, allActions);

    const filteredActions = useMemo(() => {
        if (aiResult) return [aiResult]; // If AI has a strong suggestion, override search
        return fuzzySearch(query, allActions);
    }, [query, allActions, aiResult]);

    const inputRef = useRef<HTMLInputElement>(null);
    const resultsRef = useRef<HTMLUListElement>(null);

    useEffect(() => {
        if (isOpen) {
            setQuery('');
            setSelectedIndex(0);
            inputRef.current?.focus();
        }
    }, [isOpen]);

    useEffect(() => {
        // Ensure selectedIndex is valid when filtered results change
        if (selectedIndex >= filteredActions.length) {
            setSelectedIndex(Math.max(0, filteredActions.length - 1));
        }
    }, [filteredActions.length, selectedIndex]);

    // Handle Keyboard Shortcuts (Cmd+K/Ctrl+K)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsOpen(!isOpen);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, setIsOpen]);

    // Handle Command Palette Navigation
    const handleKeyNavigation = useCallback((e: React.KeyboardEvent) => {
        if (filteredActions.length === 0) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setSelectedIndex(prev => Math.min(prev + 1, filteredActions.length - 1));
                break;
            case 'ArrowUp':
                e.preventDefault();
                setSelectedIndex(prev => Math.max(prev - 1, 0));
                break;
            case 'Enter':
                e.preventDefault();
                if (filteredActions[selectedIndex]) {
                    filteredActions[selectedIndex].action();
                    setIsOpen(false);
                }
                break;
            case 'Escape':
                e.preventDefault();
                setIsOpen(false);
                break;
        }
    }, [filteredActions, selectedIndex, setIsOpen]);

    // Scroll selected item into view
    useEffect(() => {
        if (resultsRef.current) {
            const selectedItem = resultsRef.current.children[selectedIndex] as HTMLLIElement;
            if (selectedItem) {
                selectedItem.scrollIntoView({ block: 'nearest' });
            }
        }
    }, [selectedIndex]);


    const executeCommand = useCallback((action: CommandAction) => {
        action.action();
        setIsOpen(false);
    }, [setIsOpen]);


    const getCategoryIcon = (category: CommandAction['category']) => {
        switch (category) {
            case 'Navigation': return <ChevronRightIcon className="w-4 h-4 text-gray-400" />;
            case 'Sales': return <CurrencyDollarIcon className="w-4 h-4 text-green-400" />;
            case 'Partners': return <UserIcon className="w-4 h-4 text-cyan-400" />;
            case 'AI Tools': return <LightBulbIcon className="w-4 h-4 text-purple-400" />;
            case 'Settings': return <Cog8ToothIcon className="w-4 h-4 text-yellow-400" />;
            case 'Data Entry': return <PlusIcon className="w-4 h-4 text-blue-400" />;
            default: return <ServerStackIcon className="w-4 h-4 text-gray-400" />;
        }
    }

    return (
        <SimpleModal
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            title="Global Command Palette (CMD + K)"
            size="lg"
        >
            <div className="flex flex-col space-y-4" onKeyDown={handleKeyNavigation}>
                <SimpleInput
                    ref={inputRef as React.Ref<HTMLInputElement>}
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setSelectedIndex(0);
                    }}
                    placeholder={aiResult ? "AI Suggested Action Ready (Press Enter)" : "Type a command, deal name, or partner name..."}
                    icon={MagnifyingGlassIcon}
                    className="text-lg"
                />

                {isLoading && (
                    <div className="flex items-center justify-center p-4 text-cyan-400">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        AI interpreting request...
                    </div>
                )}
                
                {aiResult && !isLoading && (
                     <div className="p-3 bg-purple-900/40 border border-purple-700 rounded-lg text-sm text-purple-300 flex items-center gap-2">
                        <LightBulbIcon className="w-5 h-5" />
                        AI Suggestion: Press Enter to execute 
                        <span className='font-semibold ml-2 text-white'>{aiResult.label}</span>
                     </div>
                )}


                <ul ref={resultsRef} className="max-h-80 overflow-y-auto space-y-1 p-1 -m-1 custom-scrollbar">
                    {filteredActions.length === 0 && !isLoading ? (
                        <li className="p-4 text-gray-400 text-center">
                            No matching commands or actions found.
                        </li>
                    ) : (
                        filteredActions.map((action, index) => {
                            const Icon = action.icon;
                            const isSelected = index === selectedIndex;
                            return (
                                <li
                                    key={action.id}
                                    className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${isSelected ? 'bg-cyan-600/70 text-white' : 'hover:bg-gray-700/50 text-gray-200'}`}
                                    onClick={() => executeCommand(action)}
                                    onMouseEnter={() => setSelectedIndex(index)}
                                >
                                    <div className="flex items-center space-x-3">
                                        <Icon className={`w-6 h-6 ${isSelected ? 'text-white' : 'text-cyan-400'}`} />
                                        <div>
                                            <p className={`font-medium ${isSelected ? 'text-white' : 'text-gray-100'}`}>{action.label}</p>
                                            <p className={`text-xs ${isSelected ? 'text-cyan-100' : 'text-gray-400'}`}>{action.description}</p>
                                        </div>
                                    </div>
                                    <div className={`flex items-center text-xs px-2 py-1 rounded-full ${isSelected ? 'bg-white/20' : 'bg-gray-700'}`}>
                                        {getCategoryIcon(action.category)}
                                        <span className="ml-1">{action.category}</span>
                                    </div>
                                </li>
                            );
                        })
                    )}
                </ul>

                <div className="flex justify-between items-center text-xs text-gray-500 pt-2 border-t border-gray-700/50">
                    <div className="flex space-x-2">
                        <span className="bg-gray-700 px-1.5 py-0.5 rounded">↑↓</span>
                        <span>to navigate</span>
                    </div>
                    <div className="flex space-x-2">
                        <span className="bg-gray-700 px-1.5 py-0.5 rounded">⏎</span>
                        <span>to select</span>
                    </div>
                    <div className="flex space-x-2">
                        <span className="bg-gray-700 px-1.5 py-0.5 rounded">Esc</span>
                        <span>to close</span>
                    </div>
                </div>
            </div>
        </SimpleModal>
    );
};

// --- Command Palette Provider (Wrapper) ---
// This provider is designed to wrap the entire application and manage the global visibility state.

interface CommandPaletteProviderProps {
    children: React.ReactNode;
    // Pass the required action handlers down to the palette component
    globalActions: GlobalActionsProps;
}

export const CommandPaletteProvider: React.FC<CommandPaletteProviderProps> = ({ children, globalActions }) => {
    const [isOpen, setIsOpen] = useState(false);

    const toggle = useCallback(() => {
        setIsOpen(prev => !prev);
    }, []);

    const controller: CommandPaletteController = useMemo(() => ({
        isOpen,
        setIsOpen,
        toggle,
    }), [isOpen, setIsOpen, toggle]);

    return (
        <CommandPaletteContext.Provider value={controller}>
            {children}
            <GlobalCommandPalette
                isOpen={isOpen}
                setIsOpen={setIsOpen}
                {...globalActions}
            />
        </CommandPaletteContext.Provider>
    );
};

// --- EXPORT EXAMPLE USAGE (Not part of final component but needed for raw code file integrity if context setup is required) ---

// This structure demonstrates how the component would be used in the main application layout.
// Since the prompt asks for the file content, we export the core component and provider.

export default GlobalCommandPalette;
// Note: In a real dashboard implementation, the parent index file would wrap the app with CommandPaletteProvider,
// passing real action functions tied to the router/global state managers (like Redux or Zustand).