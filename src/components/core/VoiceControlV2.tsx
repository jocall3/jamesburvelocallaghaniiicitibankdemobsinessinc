import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import {
    MicrophoneIcon, StopIcon, Cog8ToothIcon, InformationCircleIcon,
    ArrowPathIcon, CheckCircleIcon, XMarkIcon, RocketLaunchIcon,
    ChartBarIcon, FunnelIcon, UserIcon, TrashIcon
} from '@heroicons/react/24/outline';
import Modal from '../Modal'; // Assuming a generic Modal component exists
import Button from '../Button'; // Assuming a generic Button component exists
import Input from '../Input'; // Assuming a generic Input component exists

// --- Type Definitions ---

export type CommandType = 'NAVIGATE' | 'FILTER' | 'CREATE' | 'UPDATE' | 'RETRIEVE' | 'ANALYZE' | 'UTILITY' | 'SETTINGS';

export interface VoiceCommand {
    type: CommandType;
    targetModule: 'SALES' | 'PARTNER_HUB' | 'REPORTING' | 'GLOBAL' | string;
    action: string; // Specific action verb (e.g., 'set_view', 'filter_by_stage', 'add_new_deal')
    params: Record<string, any>; // Key-value pairs extracted from the command
    confidence: number; // AI confidence score (0.0 to 1.0)
    rawTranscript: string; // The input text used for analysis
}

// Simulated props for interacting with the main application state
export interface VoiceControlV2Props {
    // Global actions
    handleNavigation: (module: string, view: string) => void;
    handleFilterAction: (module: string, filterName: string, value: any) => void;
    handleCreateDeal: (params: Record<string, any>) => void;
    handleRetrieveData: (module: string, query: string) => void;
    handleShowModal: (name: string, data?: any) => void; // General handler for opening complex forms/modals
    // Current context data
    currentModule: 'SALES' | 'PARTNER_HUB' | 'REPORTING';
    availableSalesStages: string[];
    availablePartnerTiers: string[];
    showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

// JSON Schema for AI Output
const COMMAND_SCHEMA = {
    type: Type.OBJECT,
    properties: {
        type: {
            type: Type.STRING,
            description: "The broad category of the command (NAVIGATE, FILTER, CREATE, ANALYZE, UTILITY, SETTINGS)."
        },
        targetModule: {
            type: Type.STRING,
            description: "The primary application module the command targets (e.g., SALES, PARTNER_HUB, GLOBAL)."
        },
        action: {
            type: Type.STRING,
            description: "A specific, descriptive action verb or identifier (e.g., 'set_view', 'filter_by_stage', 'add_new_deal', 'calculate_win_rate')."
        },
        params: {
            type: Type.OBJECT,
            description: "A dictionary of key-value parameters needed to execute the action.",
            properties: {
                value: { type: Type.STRING, description: "Monetary value, quantity, or metric value (e.g., '$50000')." },
                name: { type: Type.STRING, description: "Name of the entity, company, or person." },
                stage: { type: Type.STRING, description: "Sales or funnel stage (e.g., 'Qualification')." },
                owner: { type: Type.STRING, description: "Sales rep name." },
                view: { type: Type.STRING, description: "Target view name (e.g., 'analytics', 'directory', 'pipeline')." },
                tier: { type: Type.STRING, description: "Partner tier (e.g., 'Platinum')." }
            }
        },
        confidence: {
            type: Type.NUMBER,
            description: "AI confidence score in understanding the intent (0.0 to 1.0)."
        }
    },
    required: ["type", "targetModule", "action", "params", "confidence"]
};

// --- Mock Speech Recognition Hook ---
// Simulates the browser's Web Speech API for transcription
const useSpeechRecognition = (onTranscript: (t: string) => void) => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');

    const startListening = useCallback(() => {
        setIsListening(true);
        setTranscript('');

        // Mock delay and simulated random command
        const mockCommands = [
            "show me the sales analytics dashboard",
            "filter deals by qualification stage",
            "create a new deal worth fifty thousand dollars for Apex Corp",
            "what is the average deal size for Alice Johnson",
            "navigate to the partner hub directory",
            "Set the items per page to 50",
            "Show all partners who are Platinum tier"
        ];
        const randomCommand = mockCommands[Math.floor(Math.random() * mockCommands.length)];

        setTimeout(() => {
            setTranscript(randomCommand);
            setIsListening(false);
            onTranscript(randomCommand);
        }, 3000);
    }, [onTranscript]);

    const stopListening = useCallback(() => {
        setIsListening(false);
    }, []);

    return { isListening, transcript, startListening, stopListening };
};

// --- Main Component ---

interface VoiceControlState {
    currentTranscript: string;
    processing: boolean;
    lastCommand: VoiceCommand | null;
    error: string | null;
    isModalOpen: boolean;
}

const VoiceControlV2: React.FC<VoiceControlV2Props> = ({
    handleNavigation,
    handleFilterAction,
    handleCreateDeal,
    handleRetrieveData,
    handleShowModal,
    currentModule,
    availableSalesStages,
    availablePartnerTiers,
    showToast,
}) => {
    const [state, setState] = useState<VoiceControlState>({
        currentTranscript: '',
        processing: false,
        lastCommand: null,
        error: null,
        isModalOpen: false,
    });

    // Initialize GoogleGenAI
    const ai = useMemo(() => {
        if (!process.env.NEXT_PUBLIC_GOOGLE_GEMINI_API_KEY) {
            console.warn("GEMINI_API_KEY is missing. Voice control will use mock AI response.");
            return null;
        }
        return new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GOOGLE_GEMINI_API_KEY });
    }, []);

    // --- AI/NLP Logic ---

    const analyzeCommand = useCallback(async (transcription: string): Promise<VoiceCommand | null> => {
        setState(prev => ({ ...prev, currentTranscript: transcription, processing: true, error: null }));

        if (!ai) {
            // Mock AI response for development/missing key
            await new Promise(resolve => setTimeout(resolve, 1500));
            return {
                type: 'NAVIGATE',
                targetModule: 'SALES',
                action: 'set_view',
                params: { view: 'analytics' },
                confidence: 0.95,
                rawTranscript: transcription,
            } as VoiceCommand;
        }

        const systemInstruction = `
            You are an intelligent command interpreter for a sophisticated CRM/Partnership dashboard.
            The user's spoken command needs to be interpreted into a standardized JSON format.
            Current context module: ${currentModule}.
            Available Sales stages: ${availableSalesStages.join(', ')}.
            Available Partner tiers: ${availablePartnerTiers.join(', ')}.
            
            Strictly output only the JSON object conforming to the provided schema. Analyze the entire request and extract ALL necessary parameters.
            For numbers or currency, extract the value as a clean string (e.g., '$50000' or '50').
        `;

        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: transcription,
                config: {
                    systemInstruction: systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: COMMAND_SCHEMA,
                }
            });

            const jsonText = response.text.trim();
            const command: VoiceCommand = { ...JSON.parse(jsonText), rawTranscript: transcription };

            if (typeof command.confidence !== 'number' || command.confidence > 1 || command.confidence < 0) {
                throw new Error("Invalid confidence score returned by AI.");
            }

            return command;

        } catch (error) {
            console.error("AI Command Analysis Error:", error);
            return null;
        }
    }, [ai, currentModule, availableSalesStages, availablePartnerTiers]);

    // --- Command Execution Logic ---

    const executeCommand = useCallback((command: VoiceCommand) => {
        const { type, targetModule, action, params, confidence } = command;

        if (confidence < 0.75) {
            showToast(`Intent unclear (${(confidence * 100).toFixed(0)}%). Please be more specific.`, "error");
            return;
        }

        // Clean up monetary values if necessary
        const cleanParams = { ...params };
        if (cleanParams.value) {
            cleanParams.value = cleanParams.value.toString().replace(/[^0-9.]/g, '');
        }

        let successMessage = '';
        let executed = true;

        try {
            switch (type) {
                case 'NAVIGATE':
                    if (action === 'set_view' && params.view) {
                        handleNavigation(targetModule, params.view);
                        successMessage = `Navigated to ${targetModule} > ${params.view}.`;
                    } else if (action === 'change_module' && targetModule) {
                        handleNavigation(targetModule, 'dashboard');
                        successMessage = `Switched module to ${targetModule} Dashboard.`;
                    } else {
                        executed = false;
                    }
                    break;

                case 'FILTER':
                    if (targetModule === 'SALES' && action === 'filter_by_stage' && params.stage) {
                        handleFilterAction('SALES', 'stage', params.stage);
                        successMessage = `Filtered Sales Pipeline by stage: ${params.stage}.`;
                    } else if (targetModule === 'PARTNER_HUB' && action === 'filter_by_tier' && params.tier) {
                        handleFilterAction('PARTNER_HUB', 'tier', params.tier);
                        successMessage = `Filtered Partner Hub by tier: ${params.tier}.`;
                    } else {
                        executed = false;
                    }
                    break;

                case 'CREATE':
                    if (targetModule === 'SALES' && action === 'add_new_deal' && cleanParams.name && cleanParams.value) {
                        handleCreateDeal(cleanParams);
                        successMessage = `Creating new deal: ${cleanParams.name} worth ${cleanParams.value}.`;
                    } else if (targetModule === 'PARTNER_HUB' && action === 'add_new_partner') {
                        handleShowModal('AddPartnerModal', cleanParams);
                        successMessage = `Opened form to add new partner.`;
                    } else {
                        executed = false;
                    }
                    break;

                case 'ANALYZE':
                    if (action === 'calculate_win_rate' || action === 'avg_deal_size') {
                        handleRetrieveData(targetModule, `ANALYTICS:${action}`);
                        handleNavigation(targetModule, 'analytics');
                        successMessage = `Requested ${action.replace('_', ' ')} analysis. Navigating to Analytics.`;
                    } else {
                        executed = false;
                    }
                    break;

                case 'SETTINGS':
                    if (action === 'set_items_per_page' && cleanParams.value) {
                        // This would typically involve calling a global settings update function
                        handleFilterAction('GLOBAL', 'items_per_page', parseInt(cleanParams.value as string));
                        successMessage = `Updated list view settings: ${cleanParams.value} items per page.`;
                    } else if (action === 'open_module_settings') {
                        handleNavigation(targetModule, 'settings');
                        successMessage = `Navigating to ${targetModule} settings.`;
                    } else {
                        executed = false;
                    }
                    break;

                case 'UTILITY':
                    if (action === 'clear_filters') {
                        handleFilterAction(targetModule, 'clear_all', true);
                        successMessage = `All filters cleared in ${targetModule}.`;
                    } else {
                        executed = false;
                    }
                    break;

                default:
                    executed = false;
                    break;
            }

            if (executed) {
                showToast(successMessage, "success");
            } else {
                showToast(`Action "${action}" on type ${type} could not be completed with current parameters.`, "error");
            }

        } catch (error) {
            console.error("Execution error:", error);
            showToast("An unexpected error occurred during command execution.", "error");
        }
    }, [handleNavigation, handleFilterAction, handleCreateDeal, handleRetrieveData, handleShowModal, showToast]);

    // --- Lifecycle and Handlers ---

    const handleNewTranscript = useCallback(async (transcription: string) => {
        if (!transcription) {
            setState(prev => ({ ...prev, currentTranscript: '', processing: false }));
            return;
        }

        const command = await analyzeCommand(transcription);

        setState(prev => ({ ...prev, processing: false, lastCommand: command, error: command ? null : "Failed to interpret command." }));

        if (command) {
            executeCommand(command);
        }
    }, [analyzeCommand, executeCommand]);

    const handleMicClick = () => {
        if (state.processing) return; // Prevent clicking while processing AI response

        if (isListening) {
            stopListening();
        } else {
            setState(prev => ({ ...prev, currentTranscript: 'Listening...', processing: false, lastCommand: null, error: null }));
            startListening();
        }
    };

    const handleOpenModal = () => {
        setState(prev => ({ ...prev, isModalOpen: true }));
    };

    const handleCloseModal = () => {
        stopListening();
        setState(prev => ({ ...prev, isModalOpen: false, currentTranscript: '', error: null, processing: false }));
    };


    const { isListening, transcript, startListening, stopListening } = useSpeechRecognition(handleNewTranscript);


    const renderStatus = () => {
        if (state.processing) {
            return (
                <div className="flex items-center text-cyan-400">
                    <RocketLaunchIcon className="h-5 w-5 mr-2 animate-pulse" />
                    AI Analyzing Intent...
                </div>
            );
        }
        if (state.error) {
            return (
                <div className="flex items-center text-red-400">
                    <XMarkIcon className="h-5 w-5 mr-2" />
                    Error: {state.error}
                </div>
            );
        }
        if (isListening) {
            return (
                <div className="flex items-center text-red-500">
                    <MicrophoneIcon className="h-5 w-5 mr-2 animate-bounce" />
                    Listening... Say a command.
                </div>
            );
        }
        if (state.lastCommand) {
            return (
                <div className="flex items-center text-green-400">
                    <CheckCircleIcon className="h-5 w-5 mr-2" />
                    Command Executed Successfully
                </div>
            );
        }
        return (
            <div className="flex items-center text-gray-400">
                <InformationCircleIcon className="h-5 w-5 mr-2" />
                Ready for command.
            </div>
        );
    };

    const renderCommandDetails = () => {
        if (!state.lastCommand) return null;
        const cmd = state.lastCommand;
        return (
            <div className="mt-4 p-4 bg-gray-700/50 rounded-lg space-y-2 text-sm">
                <h4 className="font-bold text-white flex items-center gap-2">
                    <ChartBarIcon className="h-5 w-5 text-cyan-400" /> AI Interpretation
                </h4>
                <p><strong>Type:</strong> <span className="text-cyan-300">{cmd.type}</span></p>
                <p><strong>Target Module:</strong> <span className="text-cyan-300">{cmd.targetModule}</span></p>
                <p><strong>Action:</strong> <span className="text-cyan-300">{cmd.action}</span></p>
                <p><strong>Confidence:</strong> <span className={cmd.confidence > 0.85 ? 'text-green-400' : 'text-yellow-400'}>{(cmd.confidence * 100).toFixed(0)}%</span></p>
                <div className="pt-2 border-t border-gray-600">
                    <p className="font-semibold text-gray-300 mb-1">Parameters:</p>
                    {Object.keys(cmd.params).length > 0 ? (
                        <ul className="list-disc list-inside ml-2 text-gray-400">
                            {Object.entries(cmd.params).map(([key, value]) => (
                                <li key={key}><strong>{key}:</strong> {value}</li>
                            ))}
                        </ul>
                    ) : <p className="text-gray-500">None extracted.</p>}
                </div>
            </div>
        );
    };

    return (
        <>
            {/* Persistent Control Button */}
            <div className="fixed bottom-6 right-6 z-40">
                <Button
                    onClick={handleOpenModal}
                    className="p-4 bg-cyan-600 hover:bg-cyan-700 rounded-full shadow-lg transition duration-200"
                    title="Open Voice Control"
                >
                    <MicrophoneIcon className="h-7 w-7 text-white" />
                </Button>
            </div>

            {/* Voice Control Modal */}
            <Modal
                isOpen={state.isModalOpen}
                onClose={handleCloseModal}
                title="Voice Control Center V2"
                size="md"
            >
                <div className="space-y-4">
                    <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-lg font-semibold text-white">Status</h4>
                            {renderStatus()}
                        </div>
                        <p className={`text-xl font-medium ${isListening ? 'text-white' : 'text-gray-300'}`}>
                            {isListening ? state.currentTranscript : (state.currentTranscript || "Click the microphone to begin.")}
                        </p>
                        {state.lastCommand && (
                            <p className="text-xs text-gray-500 mt-1">
                                Raw Input: {state.lastCommand.rawTranscript}
                            </p>
                        )}
                    </div>

                    {renderCommandDetails()}

                    {/* Action Bar */}
                    <div className="pt-4 flex justify-between items-center border-t border-gray-700">
                        <Button
                            onClick={() => { /* Placeholder for settings expansion */ }}
                            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-full"
                            title="Voice Settings"
                        >
                            <Cog8ToothIcon className="h-6 w-6" />
                        </Button>
                        <Button
                            onClick={handleMicClick}
                            disabled={state.processing}
                            className={`p-4 rounded-full transition duration-300 shadow-xl transform hover:scale-105 ${
                                isListening ? 'bg-red-600 hover:bg-red-700' : 'bg-cyan-600 hover:bg-cyan-700'
                            } disabled:opacity-50`}
                        >
                            {isListening ? <StopIcon className="h-8 w-8 text-white" /> : <MicrophoneIcon className="h-8 w-8 text-white" />}
                        </Button>
                        <Button
                            onClick={() => setState(prev => ({ ...prev, lastCommand: null, currentTranscript: '', error: null }))}
                            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-full"
                            title="Clear History"
                        >
                            <TrashIcon className="h-6 w-6" />
                        </Button>
                    </div>

                    <div className="text-xs text-gray-500 pt-2 text-center">
                        Example Commands: "Go to Sales Analytics", "Filter partners by Gold tier", "Create new deal for Acme Inc valued at $10k".
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default VoiceControlV2;