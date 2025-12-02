import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useAIContext } from '../context/AIContext'; // Assuming AIContext is exported correctly
import { InteractionMode, AILogLevel, AgentStatus } from '../types/AIContextTypes'; // Adjust path as necessary

/**
 * Interface for the VoiceControlHook return value.
 */
export interface VoiceControlHook {
    isListening: boolean;
    transcript: string;
    lastCommand: string | null;
    error: string | null;
    startListening: () => Promise<void>;
    stopListening: () => Promise<void>;
    processCommand: (commandText: string) => Promise<void>;
    canListen: boolean;
}

/**
 * Mock function for processing natural language commands.
 * In a real application, this would call the AI Agent Framework (e.g., IAIContext.executeAgentTask or related functions).
 */
const mockProcessCommand = async (commandText: string, context: any, state: any): Promise<string> => {
    console.log(`[VoiceControl] Processing Command: "${commandText}"`);
    
    const lowerCommand = commandText.toLowerCase();
    const agents = state.agents;

    if (lowerCommand.includes('start listening') || lowerCommand.includes('resume')) {
        return "I am already listening, or please use the explicit start command.";
    }
    if (lowerCommand.includes('stop') || lowerCommand.includes('silence')) {
        return "Voice input paused. State remains ready.";
    }
    if (lowerCommand.includes('check status of agent')) {
        const agentNameMatch = commandText.match(/agent (\w+)/i);
        if (agentNameMatch && agents.length > 0) {
            const agent = agents.find(a => a.name.toLowerCase().includes(agentNameMatch[1].toLowerCase()));
            if (agent) {
                return `${agent.name} is currently ${agent.status}. Current Goal: ${agent.currentGoal || 'None'}.`;
            }
            return `Could not find an agent named ${agentNameMatch[1]}.`;
        }
        return `Agent status unknown. Please specify which agent you are asking about.`;
    }
    if (lowerCommand.includes('create new task')) {
        const taskNameMatch = commandText.match(/task to (.*)/i);
        if (taskNameMatch) {
            return `Task '${taskNameMatch[1].trim()}' creation request submitted to the Task Planner.`;
        }
        return "I hear you want to create a task, but I need a clear description of the task.";
    }
    if (lowerCommand.includes('what models are available')) {
        const modelNames = state.availableModels.map(m => m.name).join(', ');
        return `I have access to ${state.availableModels.length} models, including: ${modelNames.substring(0, 80)}...`;
    }

    // Default AI processing
    if (context.generateText) {
        try {
            const { text: aiResponse } = await context.generateText(`Analyze this voice command and respond naturally: "${commandText}"`, { temperature: 0.5 });
            return aiResponse;
        } catch (e) {
            console.error("AI Command Execution Error:", e);
            return "My generative core had trouble interpreting that complex command.";
        }
    }

    return `Command understood: "${commandText}". Processing initiated through agent framework.`;
};

/**
 * @hook useVoiceControl
 * @description Manages real-time voice transcription and command processing, leveraging Web Speech API and the AI Context.
 * @returns {VoiceControlHook} Object containing state and control functions.
 */
export const useVoiceControl = (): VoiceControlHook => {
    const { state, generateText, logUserFeedback, executeAgentTask, setError } = useAIContext();
    
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [lastCommand, setLastCommand] = useState<string | null>(null);
    const [error, setErrorState] = useState<string | null>(null);

    // Ref to hold the SpeechRecognition instance across renders
    const recognitionRef = useRef<SpeechRecognition | null>(null);
    
    // Determine if voice mode is enabled and browser supports it
    const canListen = useMemo(() => {
        return state.currentUserPreferences.interactionMode.includes(InteractionMode.Voice) && 'webkitSpeechRecognition' in window;
    }, [state.currentUserPreferences.interactionMode]);

    // --- Initialization ---
    useEffect(() => {
        if (!canListen) {
            stopListening();
            return;
        }

        // Dynamically get the global SpeechRecognition object (prefixed for cross-browser support)
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setErrorState("Speech Recognition API not supported by this browser.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = false; // Stop after a pause in speech
        recognition.interimResults = true; // Show results as they are being spoken
        recognition.lang = state.currentUserPreferences.voiceSettings.accent || 'en-US';
        recognitionRef.current = recognition;

        recognition.onstart = () => {
            setIsListening(true);
            setErrorState(null);
            console.log('[VoiceControl] Recognition started.');
        };

        recognition.onresult = (event: SpeechRecognitionEvent) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                const transcriptSegment = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcriptSegment + ' ';
                } else {
                    interimTranscript += transcriptSegment;
                }
            }

            setTranscript(prev => finalTranscript + interimTranscript);
        };

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
            console.error('[VoiceControl] Recognition Error:', event.error);
            setErrorState(`Voice recognition error: ${event.error}. Try again.`);
            setIsListening(false);
            // Common errors like 'not-allowed' happen when permission is revoked
        };

        recognition.onend = () => {
            if (isListening) {
                // If we were listening continuously (continuous=true), we'd restart here.
                // Since continuous=false, onend indicates speech ended or an error occurred.
                console.log('[VoiceControl] Recognition ended.');
                setIsListening(false);
                if (finalTranscript && !error) {
                    // If we captured a final transcript, process it immediately
                    processCommand(finalTranscript.trim(), { generateText }, state);
                }
                setTranscript('');
            }
        };

        return () => {
            // Cleanup: Ensure recognition stops when component unmounts or dependencies change
            recognition.stop();
            recognitionRef.current = null;
        };
    }, [canListen, state.currentUserPreferences.voiceSettings.accent, state.currentUserPreferences.interactionMode, state.agents, state.availableModels, error, isListening, state.currentUserPreferences]); // Dependencies for full re-initialization

    // --- Command Processing ---
    const processCommand = useCallback(async (commandText: string, contextOverride: any = {}, agentState: AIContextState | undefined = state) => {
        if (!commandText.trim()) return;

        setLastCommand(commandText);
        setTranscript(''); // Clear current listening transcript

        // Log interaction feedback
        await logUserFeedback(
            state.currentUserPreferences.userAuthStatus === UserAuthStatus.Authenticated ? 'current_user_id' : 'guest_id',
            'VoiceCommand',
            commandText,
            'neutral',
            { interactionMode: InteractionMode.Voice, stateSnapshot: { activeAgent: agentState.activeAgentId, status: agentState.agents.find(a => a.id === agentState.activeAgentId)?.status } }
        );

        try {
            // Use mock processor, passing necessary context/state for potential AI calls
            const responseText = await mockProcessCommand(commandText, contextOverride, agentState);
            
            // For visual feedback, log the result as an 'Info' log or a specific 'CommandResponse' event
            console.log(`[VoiceControl] Command Response: ${responseText}`);
            
            // Optionally, generate a spoken response using generateAudio (if supported by AI Context implementation)
            // contextOverride.generateAudio?.(responseText, { voiceId: state.currentUserPreferences.voiceSettings.voiceId });

            setLastCommand(commandText + " [Processed]");

        } catch (err: any) {
            console.error("[VoiceControl] Command Processing Failed:", err);
            setErrorState(`Command execution failed: ${err.message}`);
        }
    }, [logUserFeedback, state.currentUserPreferences.voiceSettings.voiceId, state.agents, state.activeAgentId, state.currentUserPreferences.userAuthStatus, state.currentUserPreferences.interactionMode, state.availableModels, state.currentUserPreferences, state]);

    // --- Control Functions ---
    const startListening = useCallback(async () => {
        if (!canListen || isListening) {
            setErrorState(canListen ? null : "Voice input is not supported or configured.");
            return;
        }
        if (recognitionRef.current) {
            try {
                setTranscript('');
                setErrorState(null);
                // The onstart handler in useEffect will set isListening=true
                recognitionRef.current.start();
            } catch (e) {
                // Recognition might already be running, or permission denied immediately
                console.warn('[VoiceControl] Could not start listening. Recognition might already be active or access denied.', e);
                setErrorState("Failed to start listening. Ensure microphone permissions are granted.");
                setIsListening(false);
            }
        }
    }, [canListen, isListening]);

    const stopListening = useCallback(async () => {
        if (recognitionRef.current && isListening) {
            try {
                recognitionRef.current.stop();
                // onend handler will set isListening=false
            } catch (e) {
                console.warn('[VoiceControl] Could not stop listening gracefully.', e);
                setIsListening(false);
                setErrorState("Recognition stopped abruptly.");
            }
        } else {
            setIsListening(false);
            setErrorState(null);
        }
    }, [isListening]);
    
    // --- Cleanup on state change ---
    useEffect(() => {
        if (!canListen && isListening) {
            stopListening();
        }
    }, [canListen, isListening, stopListening]);


    return {
        isListening,
        transcript,
        lastCommand,
        error,
        startListening,
        stopListening,
        processCommand,
        canListen,
    };
};
// Adjust the import path for AIContextTypes if necessary based on your actual file structure
// export default useVoiceControl;