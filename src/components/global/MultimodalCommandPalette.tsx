import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { useAIContext } from '../../context/AIContext'; // Assuming AIContext is exported from context/AIContext
import { IconSearch, IconPlus, IconTerminal, IconMail, IconUsers, IconChartBar, IconLightBulb, IconShare, IconEye, IconCopy, IconCalendar, IconPaperAirplane, IconStop, IconPlay, IconChevronDown, IconChevronUp, IconUpload } from '@tabler/icons-react'; // Using tabler icons as replacements
import { AIModelType, InteractionMode, AITask, AILogLevel, SecurityThreatLevel, Recommendation, KnowledgeBaseEntry, GeneratedUIComponentConfig } from './DataTypes'; // Assuming DataTypes holds the advanced interfaces

// --- Placeholder for Icons if tabler/material icons are not available ---
const IconMic = (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"></path><path d="M19 10v2a7 7 0 01-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>;
const IconFileText = (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V7z"></path><path d="M14 2v4a2 2 0 002 2h4"></path><line x1="10" y1="9" x2="10" y2="9"></line><line x1="10" y1="14" x2="14" y2="14"></line><line x1="10" y1="19" x2="14" y2="19"></line></svg>;
// --- End Placeholder Icons ---


// --- Component Interfaces ---

interface CommandOption {
    id: string;
    label: string;
    icon: React.ElementType;
    action: () => void;
    category: 'Task' | 'Navigation' | 'AI Generation' | 'Data Query' | 'System';
    description: string;
    hotkey?: string;
}

interface AIResponse {
    id: string;
    type: 'text' | 'ui_component' | 'recommendation' | 'error' | 'status_update';
    content: string | React.ReactNode; // Can be raw text or a generated UI element/recommendation list
    source: string; // e.g., 'LLM', 'Agent:Planner', 'System'
    timestamp: Date;
    interactionId: string; // Link to the command that triggered it
}

// --- Hook for Voice Recording ---
const useVoiceRecording = (onResult: (text: string) => void, isEnabled: boolean) => {
    const [isRecording, setIsRecording] = useState(false);
    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const { state, transcribeAudio } = useAIContext();

    useEffect(() => {
        if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
            recognitionRef.current = new (window.webkitSpeechRecognition || window.SpeechRecognition)();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = state.currentUserPreferences.voiceSettings.accent.replace('-', '-'); // e.g., en-US

            recognitionRef.current.onresult = async (event: SpeechRecognitionEvent) => {
                const transcript = Array.from(event.results)
                    .map(result => result[0].transcript)
                    .join(' ');
                console.log("Voice recognized:", transcript);
                onResult(transcript);
                setIsRecording(false);
            };

            recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
                console.error("Speech recognition error:", event.error);
                setIsRecording(false);
                if (event.error === 'not-allowed') {
                    alert("Microphone access denied. Please enable it in your browser settings.");
                }
            };

            recognitionRef.current.onend = () => {
                if (isRecording && isEnabled) {
                    // Restart if continuous is false but we are enabled
                    recognitionRef.current?.start();
                } else {
                    setIsRecording(false);
                }
            };
        } else {
            console.warn("Web Speech API not supported in this browser.");
        }
    }, [isEnabled, onResult, state.currentUserPreferences.voiceSettings.accent]);

    const startRecording = useCallback(() => {
        if (!recognitionRef.current || !isEnabled) return;
        try {
            setIsRecording(true);
            recognitionRef.current.start();
        } catch (error) {
            console.warn("Speech recognition already started or browser error:", error);
            setIsRecording(false);
        }
    }, [isEnabled]);

    const stopRecording = useCallback(() => {
        if (recognitionRef.current && isRecording) {
            recognitionRef.current.stop();
            setIsRecording(false);
        }
    }, [isRecording]);

    return { isRecording, startRecording, stopRecording };
};

// --- Mock Command Functions (to be implemented via IAIContext) ---

const mockAIAction = async (actionName: string, setResponse: (res: AIResponse) => void, interactionId: string) => {
    setResponse({
        id: `resp-${Date.now()}`,
        type: 'text',
        content: `Executing complex AI command: "${actionName}". This requires deep context processing.`,
        source: 'System',
        timestamp: new Date(),
        interactionId,
    });
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 1000));
    setResponse({
        id: `resp-final-${Date.now()}`,
        type: 'status_update',
        content: `Command "${actionName}" processed successfully. Review logs for details.`,
        source: 'Agent:Planner',
        timestamp: new Date(),
        interactionId,
    });
};

const mockAIGeneration = async (type: 'text' | 'image' | 'recommendation', setResponse: (res: AIResponse) => void, interactionId: string) => {
    setResponse({
        id: `resp-gen-${Date.now()}`,
        type: 'text',
        content: `Initiating ${type} generation request...`,
        source: 'AI Generation Module',
        timestamp: new Date(),
        interactionId,
    });

    await new Promise(resolve => setTimeout(resolve, 1500));
    let finalContent: string | React.ReactNode;

    if (type === 'image') {
        finalContent = (
            <div className="p-2 border border-cyan-500 rounded bg-gray-800/70">
                <img src="https://picsum.photos/300/200" alt="AI Generated Visual" className="w-full h-auto rounded mb-2" />
                <p className="text-sm text-gray-300">Visual artifact generated successfully.</p>
            </div>
        );
    } else if (type === 'recommendation') {
        finalContent = (
            <div className="p-2 bg-yellow-800/30 border border-yellow-600 rounded">
                <p className="font-bold text-yellow-300 mb-1">Top Recommendation:</p>
                <ul className="list-disc list-inside text-sm text-gray-200">
                    <li>Actionable Insight on Campaign X</li>
                    <li>Workflow Optimization Suggestion</li>
                </ul>
            </div>
        );
    } else {
        finalContent = "Analysis complete. I have synthesized a detailed executive summary based on the current KPI deviations and external market trends.";
    }

    setResponse({
        id: `resp-final-gen-${Date.now()}`,
        type: type === 'recommendation' ? 'recommendation' : 'text',
        content: finalContent,
        source: 'LLM Core',
        timestamp: new Date(),
        interactionId,
    });
};

// --- Main Component ---

/**
 * @component MultimodalCommandPalette
 * @description Global command palette supporting text, voice, and file input for unified AI interaction.
 */
const MultimodalCommandPalette: React.FC = () => {
    const { state, generateText, generateImage, getRecommendations, processMultimodalInput, setError, getAgentState, getTaskExecutionPlan } = useAIContext();
    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [commandHistory, setCommandHistory] = useState<AIResponse[]>([]);
    const [response, setResponse] = useState<AIResponse | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [interactionMode, setInteractionMode] = useState<'text' | 'voice' | 'file'>('text');
    const inputRef = useRef<HTMLInputElement>(null);
    const responseEndRef = useRef<HTMLDivElement>(null);
    const interactionIdRef = useRef(Date.now().toString());

    const { isRecording, startRecording, stopRecording } = useVoiceRecording(
        (text) => {
            setQuery(text);
            setInteractionMode('text');
            processCommand(text, 'voice');
        },
        interactionMode === 'voice'
    );

    const availableCommands: CommandOption[] = useMemo(() => {
        const agentStates = state.agents.filter(a => a.status !== AgentStatus.Idle);
        const taskStates = state.agentTaskQueue.filter(t => t.status !== 'completed' && t.status !== 'failed');

        return [
            // Navigation (Uses LLM if configured, otherwise mocks)
            { id: 'nav-campaigns', label: 'Go to Campaigns', icon: IconChartBar, action: () => console.log('NAVIGATE_CAMPAIGNS'), category: 'Navigation', description: 'Open the Marketing Campaign overview.' },
            { id: 'nav-workflows', label: 'Go to Workflows', icon: IconShare, action: () => console.log('NAVIGATE_WORKFLOWS'), category: 'Navigation', description: 'Open the Workflow Builder.' },
            // AI Generation
            { id: 'ai-generate-text', label: 'Generate Ad Copy', icon: IconLightBulb, action: () => processCommand('Generate Ad Copy for new product feature', 'ai_generation_text'), category: 'AI Generation', description: 'Ask the LLM to draft marketing content.' },
            { id: 'ai-visualize', label: 'Generate Visual', icon: IconEye, action: () => processCommand('Generate a concept image for the new widget', 'ai_generation_image'), category: 'AI Generation', description: 'Create an image using DALL-E or Gemini Vision.' },
            { id: 'ai-recommend', label: 'Get Top Recommendations', icon: IconCopy, action: () => processCommand('What are my top 3 immediate actions?', 'ai_recommendation'), category: 'AI Generation', description: 'Fetch prioritized next steps or content suggestions.' },
            // Tasks/Agents
            { id: 'task-check-agent-status', label: 'Check Agent Status', icon: IconUsers, action: () => processCommand(`Check status of all ${agentStates.length} active agents`, 'task_agent_status'), category: 'Task', description: 'Review current state and load of cognitive agents.' },
            ...agentStates.slice(0, 3).map(agent => ({
                id: `agent-state-${agent.id}`, label: `Agent State: ${agent.name}`, icon: IconTerminal,
                action: () => processCommand(`Show detailed status and current goal for ${agent.name}`, 'task_agent_state'), category: 'Task', description: `View ${agent.name}'s current status and persona.`
            })),
            ...taskStates.slice(0, 3).map(task => ({
                id: `task-status-${task.id}`, label: `Task Status: ${task.name}`, icon: IconStop,
                action: () => processCommand(`What is the current progress of task ${task.name}?`, 'task_status'), category: 'Task', description: `Check progress on ${task.name}.`
            })),
            // Data Query / System
            { id: 'data-query-kb', label: 'Search Knowledge Base', icon: IconSearch, action: () => processCommand('Search Knowledge Base for "Data Privacy Policy"', 'data_query_kb'), category: 'Data Query', description: 'Query internal documents and knowledge assets.' },
            { id: 'sys-audit', label: 'View Audit Log', icon: IconTerminal, action: () => console.log('NAVIGATE_AUDIT'), category: 'System', description: 'Review recent system activities and security events.' },
            { id: 'sys-notify', label: 'View Notifications', icon: IconMail, action: () => console.log('NAVIGATE_NOTIFICATIONS'), category: 'System', description: 'Check for new alerts and updates.' },
        ];
    }, [state.agents, state.agentTaskQueue]);

    const filteredOptions = useMemo(() => {
        if (!query.trim()) return [];
        const lowerQuery = query.toLowerCase();
        return availableCommands
            .filter(cmd =>
                cmd.label.toLowerCase().includes(lowerQuery) ||
                cmd.description.toLowerCase().includes(lowerQuery) ||
                cmd.category.toLowerCase().includes(lowerQuery) ||
                cmd.hotkey?.toLowerCase().includes(lowerQuery)
            )
            .sort((a, b) => {
                // Prioritize exact matches at the start
                if (a.label.toLowerCase().startsWith(lowerQuery)) return -1;
                if (b.label.toLowerCase().startsWith(lowerQuery)) return 1;
                return 0;
            });
    }, [query, availableCommands]);

    const processCommand = useCallback(async (inputQuery: string, source: 'text' | 'voice' | 'file' | 'ai_generation' | 'ai_recommendation' | 'ai_multimodal') => {
        if (!inputQuery.trim() && source !== 'ai_generation' && source !== 'ai_recommendation') return;

        const interactionId = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        setIsOpen(false);
        setResponse(null);
        setFile(null);
        setQuery('');

        const initialResponse: AIResponse = {
            id: `resp-${interactionId}-init`,
            type: 'status_update',
            content: `Processing input via ${source}...`,
            source: 'System',
            timestamp: new Date(),
            interactionId,
        };
        setCommandHistory(prev => [...prev, initialResponse]);

        // Simulate complex command routing based on input type
        let finalResponse: AIResponse;

        if (source === 'ai_generation_text' || source === 'ai_generation_image' || source === 'ai_recommendation') {
            // Route specific AI generation requests directly to the generator mock
            const type = source === 'ai_generation_text' ? 'text' : (source === 'ai_generation_image' ? 'image' : 'recommendation');
            mockAIGeneration(type, (res) => setResponse(res), interactionId);
            return; // Don't wait, let the mock set the final response
        }

        if (source === 'ai_multimodal') {
            if (!file) {
                 finalResponse = { id: `resp-err-${Date.now()}`, type: 'error', content: "Multimodal command requires a file upload.", source: 'System', timestamp: new Date(), interactionId };
            } else {
                try {
                    const multimodalResult = await processMultimodalInput({ text: inputQuery, image: file }, state.currentUserPreferences.userAuthStatus === 'Authenticated' ? {} : { modelId: 'gemini-pro-vision' });
                    finalResponse = {
                        id: `resp-multi-${Date.now()}`,
                        type: 'text',
                        content: `Multimodal analysis complete. Intent detected: ${multimodalResult.intent}. Summary: ${multimodalResult.response.summary.substring(0, 100)}...`,
                        source: 'Agent:VisionProcessor',
                        timestamp: new Date(),
                        interactionId,
                    };
                } catch (e: any) {
                    finalResponse = { id: `resp-err-${Date.now()}`, type: 'error', content: `Multimodal processing failed: ${e.message}`, source: 'System', timestamp: new Date(), interactionId };
                    setError(e.message);
                }
            }
        } else if (inputQuery.toLowerCase().includes('check status') || inputQuery.toLowerCase().includes('agent')) {
            const agent = state.agents.find(a => inputQuery.toLowerCase().includes(a.name.toLowerCase()));
            if (agent) {
                const taskPlan = await getAgentExecutionPlan(agent.id, `Get current status`);
                finalResponse = {
                    id: `resp-agent-${Date.now()}`,
                    type: 'text',
                    content: (
                        <div>
                            <p className="font-bold text-cyan-300">{agent.name} ({agent.status})</p>
                            <p className="text-sm">Model: {agent.modelConfigIds[0]}</p>
                            <p className="text-sm">Next Step in Plan: {taskPlan[0]?.action || 'Idle'}</p>
                        </div>
                    ),
                    source: 'Agent Monitor',
                    timestamp: new Date(),
                    interactionId,
                };
            } else {
                 finalResponse = {
                    id: `resp-agent-status-${Date.now()}`,
                    type: 'text',
                    content: `Querying agent/task status for: "${inputQuery}".`,
                    source: 'Task Manager',
                    timestamp: new Date(),
                    interactionId,
                };
            }
        } else if (inputQuery.toLowerCase().includes('search kb') || inputQuery.toLowerCase().includes('knowledge base')) {
             const kbResults = await state.knowledgeBases.slice(0, 2);
             finalResponse = {
                id: `resp-kb-${Date.now()}`,
                type: 'text',
                content: (
                    <div>
                        <p className="font-bold text-green-300 mb-1">Knowledge Base Results ({kbResults.length}):</p>
                        {kbResults.map(kb => <p key={kb.id} className="text-sm truncate"> - {kb.title}</p>)}
                    </div>
                ),
                source: 'Knowledge Base Service',
                timestamp: new Date(),
                interactionId,
            };
        }
        else if (inputQuery.toLowerCase().startsWith('go to') || inputQuery.toLowerCase().startsWith('open')) {
            // Handle navigation commands
            const target = inputQuery.toLowerCase().split('go to')[1]?.trim() || inputQuery.toLowerCase().split('open')[1]?.trim();
            const navCmd = availableCommands.find(c => c.label.toLowerCase().includes(target || ''));
            if (navCmd && navCmd.category === 'Navigation') {
                navCmd.action(); // Execute mock navigation
                finalResponse = { id: `resp-nav-${Date.now()}`, type: 'status_update', content: `Navigating to ${navCmd.label}...`, source: 'System', timestamp: new Date(), interactionId };
            } else {
                finalResponse = { id: `resp-err-${Date.now()}`, type: 'error', content: `Could not find a clear navigation target for "${inputQuery}".`, source: 'System', timestamp: new Date(), interactionId };
            }
        }
        else {
            // Default LLM text generation fallback
            await mockAIAction(inputQuery, setResponse, interactionId);
            return; // MockAIAction sets the final response itself
        }

        setResponse(finalResponse);
    }, [interactionIdRef, processMultimodalInput, file, state.agents, state.agentTaskQueue, state.knowledgeBases, state.currentUserPreferences.userAuthStatus, availableCommands, getAgentExecutionPlan, setError, mockAIAction, mockAIGeneration]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && query.trim() && !isRecording && interactionMode === 'text') {
            e.preventDefault();
            processCommand(query, 'text');
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const uploadedFile = e.target.files[0];
            setFile(uploadedFile);
            setQuery(`File uploaded: ${uploadedFile.name} (${(uploadedFile.size / 1024).toFixed(1)} KB). Describe what to do with it.`);
            setInteractionMode('file');
        }
    };

    const handleSelectOption = (option: CommandOption) => {
        if (option.category === 'AI Generation') {
            processCommand(option.label, 'ai_generation_text'); // Routes to mockAIGeneration internally
        } else {
            option.action(); // For navigation/system commands
        }
    };

    const togglePalette = useCallback(() => {
        setIsOpen(prev => !prev);
        setQuery('');
        setResponse(null);
        setFile(null);
        setInteractionMode('text');
        interactionIdRef.current = Date.now().toString();
    }, []);

    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
            const handleGlobalKeyDown = (e: KeyboardEvent) => {
                if (e.key === 'Escape') {
                    togglePalette();
                }
                // Global open shortcut (Cmd+K) - Handled by the parent component usually, but for demo:
                if ((e.metaKey || e.ctrlKey) && e.key === 'k' && !isOpen && !isRecording) {
                    e.preventDefault();
                    togglePalette();
                }
            };
            window.addEventListener('keydown', handleGlobalKeyDown);
            return () => window.removeEventListener('keydown', handleGlobalKeyDown);
        }
    }, [isOpen, togglePalette, isRecording]);

    useEffect(() => {
        if (responseEndRef.current) {
            responseEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [response, commandHistory]);

    if (!isOpen) {
        // Global open trigger (Cmd/Ctrl + K)
        return (
            <button
                onClick={togglePalette}
                className="fixed bottom-6 right-6 p-3 bg-cyan-600 text-white rounded-full shadow-lg hover:bg-cyan-700 transition z-40 focus:outline-none focus:ring-4 focus:ring-cyan-500 focus:ring-opacity-50"
                aria-label="Open Command Palette (Cmd+K)"
            >
                <IconSearch className="w-6 h-6" />
            </button>
        );
    }

    const isProcessing = (response === null && query.trim() !== '') || isRecording;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex justify-center pt-[10vh] transition-opacity duration-200" onClick={togglePalette}>
            <div
                className="bg-gray-900/95 backdrop-blur-md rounded-xl shadow-2xl w-full max-w-4xl h-[60vh] flex flex-col border border-gray-700/70 transition-transform duration-300 transform scale-100"
                onClick={e => e.stopPropagation()}
            >
                {/* Input Header */}
                <div className="p-4 border-b border-gray-700 flex items-center">
                    <IconSearch className="w-5 h-5 text-gray-400 mr-2" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask anything... (e.g., 'What is the ROI of Campaign X?' or 'Generate an image of a cyborg cat')"
                        className="flex-grow bg-transparent text-white placeholder-gray-500 text-lg focus:outline-none"
                        autoFocus
                    />
                    <div className="flex items-center space-x-2 ml-4">
                        {/* File Upload Trigger */}
                        <label className="cursor-pointer p-2 rounded-lg hover:bg-gray-800 transition text-gray-400 hover:text-cyan-400">
                            <IconUpload className="w-5 h-5" />
                            <input type="file" onChange={handleFileChange} className="hidden" accept="image/*,application/pdf,.txt" />
                        </label>
                        {/* Voice Input Toggle */}
                        <button
                            onClick={() => {
                                if (isRecording) {
                                    stopRecording();
                                } else {
                                    setFile(null); // Clear file if switching to voice
                                    setInteractionMode('voice');
                                    startRecording();
                                }
                            }}
                            className={`p-2 rounded-lg transition ${isRecording ? 'bg-red-600 text-white' : 'hover:bg-gray-800 text-gray-400 hover:text-cyan-400'}`}
                            title={isRecording ? "Stop Voice Input" : "Start Voice Input (Listening)"}
                            disabled={!state.currentUserPreferences.interactionMode.includes(InteractionMode.Voice)}
                        >
                            <IconMic className="w-5 h-5" />
                        </button>
                        <span className="text-xs text-gray-500">|</span>
                        <button onClick={togglePalette} className="p-1 rounded text-gray-400 hover:bg-gray-800 hover:text-white">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                    </div>
                </div>

                {/* Context & Status Display */}
                <div className="px-4 py-2 text-xs border-b border-gray-800 flex justify-between items-center text-gray-400 bg-gray-800/50">
                    <div>
                        Mode: <span className="font-semibold text-cyan-400 capitalize">{interactionMode}</span>
                        {file && <span className="ml-3 text-yellow-400"><IconFileText className="inline w-3 h-3 mr-1" /> File Attached: {file.name}</span>}
                    </div>
                    <div>
                        Active Model: <span className="font-semibold text-white">{state.activeModelId || 'Default'}</span>
                        {state.currentUserPreferences.userAuthStatus === 'Authenticated' ? <IconEye className="inline ml-3 w-3 h-3 text-green-400" title="Authenticated" /> : <IconEye className="inline ml-3 w-3 h-3 text-red-400" title="Guest" />}
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 overflow-hidden flex">
                    {/* Left Panel: Suggestions / History */}
                    <div className={`w-1/3 border-r border-gray-800 p-3 overflow-y-auto ${isOpen && query.trim() === '' ? 'block' : 'hidden md:block'}`}>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase">Quick Actions</h4>
                        {query.trim() === '' && (
                            <div className="space-y-1">
                                <p className="text-xs text-gray-500 mb-2">Start typing or use voice/file mode.</p>
                                {availableCommands.slice(0, 5).map(cmd => (
                                    <button
                                        key={cmd.id}
                                        onClick={() => { setQuery(cmd.label); inputRef.current?.focus(); }}
                                        className="w-full text-left p-2 text-sm rounded-lg hover:bg-gray-800 transition flex justify-between items-center text-gray-300"
                                    >
                                        <span>{cmd.label} <span className='text-gray-500 text-xs'>({cmd.category})</span></span>
                                        {cmd.hotkey && <span className='text-xs bg-gray-700 px-1 rounded'>{cmd.hotkey}</span>}
                                    </button>
                                ))}
                            </div>
                        )}
                        {query.trim() !== '' && filteredOptions.length > 0 && (
                            <div className="space-y-1">
                                <h4 className="text-sm font-bold text-cyan-400 mb-2 uppercase">Matching Commands</h4>
                                {filteredOptions.map(cmd => (
                                    <button
                                        key={cmd.id}
                                        onClick={() => handleSelectOption(cmd)}
                                        className="w-full text-left p-2 rounded-lg bg-gray-800/50 hover:bg-cyan-900/50 transition flex flex-col"
                                    >
                                        <div className='flex justify-between items-center'>
                                            <span className='font-medium text-white'>{cmd.label}</span>
                                            <span className='text-xs text-gray-500'>{cmd.category}</span>
                                        </div>
                                        <span className='text-xs text-gray-400 mt-0.5'>{cmd.description}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                        {query.trim() !== '' && filteredOptions.length === 0 && (
                             <div className="p-4 text-center text-gray-500">No specific commands matched. Proceeding to AI query.</div>
                        )}
                    </div>

                    {/* Right Panel: Interaction / Results */}
                    <div className="w-2/3 p-4 flex flex-col overflow-y-auto">
                        <h4 className="text-sm font-bold text-white mb-3 uppercase">Interaction Window</h4>

                        {/* Command History */}
                        <div className="space-y-3 max-h-[20vh] overflow-y-auto mb-3 pr-2">
                            {commandHistory.map((cmd) => (
                                <div key={cmd.id} className={`p-2 rounded-lg text-xs ${cmd.source === 'System' ? 'bg-gray-800' : 'bg-gray-700/50'}`}>
                                    <span className="text-gray-500 mr-2">[{new Date(cmd.timestamp).toLocaleTimeString()}]</span>
                                    <span className="font-medium text-gray-300">{cmd.source}:</span> {typeof cmd.content === 'string' ? cmd.content : 'Complex Content'}
                                </div>
                            ))}
                            {response && (
                                <div key={response.id} className={`p-3 rounded-lg shadow-lg border-l-4 ${response.type === 'error' ? 'border-red-500 bg-red-900/30' : response.type === 'recommendation' ? 'border-yellow-500 bg-yellow-900/30' : 'border-cyan-500 bg-gray-800/70'}`}>
                                    <span className="text-gray-300 mr-2 font-semibold">{response.source} ({response.type}):</span>
                                    <div className="mt-1 text-sm text-white whitespace-pre-wrap break-words">
                                        {response.content}
                                    </div>
                                </div>
                            )}
                            {isProcessing && !response && (
                                <div className="flex items-center space-x-2 p-3 text-cyan-400">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyan-400"></div>
                                    <span className='text-sm'>Processing Request...</span>
                                </div>
                            )}
                            <div ref={responseEndRef} />
                        </div>
                    </div>
                </div>

                {/* Footer Actions/Status */}
                <div className="p-3 border-t border-gray-700 flex justify-between items-center text-xs bg-gray-800/70">
                    <div className="flex space-x-3">
                        <button onClick={() => { setInteractionMode('text'); setFile(null); }} className={`px-2 py-1 rounded transition ${interactionMode === 'text' ? 'bg-cyan-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>Text Input</button>
                        <button onClick={() => { if (!isRecording) startRecording(); }} disabled={!state.currentUserPreferences.interactionMode.includes(InteractionMode.Voice)} className={`px-2 py-1 rounded transition flex items-center space-x-1 ${interactionMode === 'voice' ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50'}`}>
                            <IconMic className='w-3 h-3' />
                            <span>Voice ({isRecording ? 'ON' : 'OFF'})</span>
                        </button>
                        <button onClick={() => inputRef.current?.click()} disabled={!state.currentUserPreferences.interactionMode.includes(InteractionMode.Visual)} className={`px-2 py-1 rounded transition flex items-center space-x-1 ${interactionMode === 'file' ? 'bg-cyan-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50'}`}>
                            <IconUpload className='w-3 h-3' />
                            <span>File Upload</span>
                        </button>
                    </div>
                    <button onClick={togglePalette} className="text-gray-400 hover:text-white">Close (ESC)</button>
                </div>
            </div>
        </div>
    );
};

// Export necessary components and hooks (mocking export setup)
export {
    MultimodalCommandPalette,
    useVoiceRecording,
    AIContextProvider,
    useAIContext,
    initialAIContextState,
    CEOIntro,
    PhilosophicalMeditationChapter1,
    PhilosophicalMeditationChapter2,
    PhilosophicalMeditationChapter3,
    PhilosophicalMeditationChapter4,
    PhilosophicalMeditationChapter5,
    PhilosophicalMeditationChapter6,
    PhilosophicalMeditationChapter7,
    PhilosophicalMeditationChapter8,
    PhilosophicalMeditationChapter9,
    PhilosophicalMeditationChapter10,
};