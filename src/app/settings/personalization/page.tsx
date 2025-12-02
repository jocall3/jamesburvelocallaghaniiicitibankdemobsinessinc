import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useAIContext } from '../../../../context/AIContext'; // Assuming AIContext is available here
import { UserProfileAIPreferences, AIModelType, InteractionMode, DataPrivacyLevel } from '../../../../types'; // Assuming types are structured this way

// Placeholder Components (must be imported or defined)
const Card: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
    <div className={`bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 ${className}`}>
        <h2 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2">{title}</h2>
        <div className="space-y-4">{children}</div>
    </div>
);

const Selector: React.FC<{
    label: string;
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
    disabled?: boolean;
}> = ({ label, value, options, onChange, disabled = false }) => (
    <div>
        <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            className="mt-1 block w-full bg-gray-700/50 border border-gray-600 text-white p-2 rounded-md focus:ring-cyan-500 focus:border-cyan-500 disabled:opacity-50"
        >
            {options.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
        </select>
    </div>
);

const ToggleSwitch: React.FC<{
    label: string;
    description: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}> = ({ label, description, checked, onChange }) => (
    <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
        <div>
            <span className="text-white font-medium">{label}</span>
            <p className="text-xs text-gray-400 mt-0.5">{description}</p>
        </div>
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${checked ? 'bg-cyan-600' : 'bg-gray-600'}`}
        >
            <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`}
            />
        </button>
    </div>
);

const IconSave = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-3 0V5a2 2 0 00-2-2H11a2 2 0 00-2 2v2m-4 7h12m-6-3v6" /></svg>;
const IconRefreshCw = () => <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0l.786 1.572M15 12a3 3 0 11-6 0 3 3 0 016 0zm3 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;

// --- MAIN COMPONENT ---

const ModelSelector: React.FC<{
    modelType: AIModelType;
    availableModels: { id: string; name: string }[];
    currentModelId: string | undefined;
    onSelect: (modelId: string) => void;
    isLoading: boolean;
}> = ({ modelType, availableModels, currentModelId, onSelect, isLoading }) => {
    const modelOptions = availableModels.map(m => ({ value: m.id, label: `${m.name} (${m.id})` }));

    if (isLoading) {
        return <div className="h-20 flex items-center justify-center"><IconRefreshCw /></div>;
    }

    if (!modelOptions.length) {
        return <p className="text-red-400 text-sm p-2">No models found for type: {modelType}</p>;
    }

    return (
        <Selector
            label={`${modelType} Model Selection`}
            value={currentModelId || modelOptions[0].value}
            options={modelOptions}
            onChange={(value) => onSelect(value)}
        />
    );
};


const PersonalizationSettingsPage: React.FC = () => {
    const { state, updateUserPreferences, getUserPreferences, getModelConfig, getAgentState } = useAIContext();
    const userId = 'current_user_id'; // In a real app, this would come from auth context
    const [preferences, setPreferences] = useState<UserProfileAIPreferences>(state.currentUserPreferences);
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

    // Initialize state from context on load/update
    useEffect(() => {
        setPreferences(state.currentUserPreferences);
    }, [state.currentUserPreferences]);

    // Derived state for model lookups
    const preferredModelConfigs = useMemo(() => {
        const configs: Record<AIModelType, { id: string; name: string } | undefined> = {} as any;
        Object.entries(preferences.preferredModels).forEach(([type, id]) => {
            const config = getModelConfig(id as string);
            if (config) {
                configs[type as AIModelType] = { id: config.id, name: config.name };
            }
        });
        return configs;
    }, [preferences.preferredModels, getModelConfig]);

    const handleSave = useCallback(async () => {
        setIsSaving(true);
        setSaveStatus('idle');
        try {
            await updateUserPreferences(userId, preferences);
            setSaveStatus('success');
        } catch (e) {
            console.error("Failed to save preferences:", e);
            setSaveStatus('error');
        } finally {
            setIsSaving(false);
            setTimeout(() => setSaveStatus('idle'), 3000);
        }
    }, [userId, preferences, updateUserPreferences]);

    const handlePreferenceChange = useCallback((key: keyof UserProfileAIPreferences, value: any) => {
        setPreferences(prev => {
            if (key === 'preferredModels' || key === 'privacySettings' || key === 'voiceSettings' || key === 'visualPreferences' || key === 'notificationSettings') {
                // Deep merge for nested objects, handled by the provider logic, but we ensure structure here
                return { ...prev, [key]: value };
            }
            return { ...prev, [key]: value };
        });
    }, []);

    const handleVoiceSettingChange = useCallback((key: keyof UserProfileAIPreferences['voiceSettings'], value: any) => {
        handlePreferenceChange('voiceSettings', { ...preferences.voiceSettings, [key]: value });
    }, [preferences.voiceSettings, handlePreferenceChange]);

    const handleVisualSettingChange = useCallback((key: keyof UserProfileAIPreferences['visualPreferences'], value: any) => {
        handlePreferenceChange('visualPreferences', { ...preferences.visualPreferences, [key]: value });
    }, [preferences.visualPreferences, handlePreferenceChange]);

    const handleNotificationSettingChange = useCallback((key: keyof UserProfileAIPreferences['notificationSettings'], value: boolean) => {
        handlePreferenceChange('notificationSettings', { ...preferences.notificationSettings, [key]: value });
    }, [preferences.notificationSettings, handlePreferenceChange]);


    // --- Render Logic ---

    const modelOptions = state.availableModels.map(m => ({ value: m.id, label: `${m.name} (${m.provider})` }));
    const interactionOptions = [
        { value: InteractionMode.Text, label: 'Text Input' },
        { value: InteractionMode.Voice, label: 'Voice/Speech' },
        { value: InteractionMode.Visual, label: 'Image/Video Input' },
        { value: InteractionMode.AR, label: 'Augmented Reality Interface' },
        { value: InteractionMode.BCI, label: 'Brain Computer Interface (Experimental)' },
        { value: InteractionMode.Haptic, label: 'Haptic Feedback' },
        { value: InteractionMode.Gesture, label: 'Gesture Control' },
    ];
    const privacyLevelOptions = [
        { value: DataPrivacyLevel.Public, label: 'Public (Shared/Non-Sensitive)' },
        { value: DataPrivacyLevel.Private, label: 'Private (Personal Data)' },
        { value: DataPrivacyLevel.Confidential, label: 'Confidential (Internal Business Data)' },
        { value: DataPrivacyLevel.HighlySensitive, label: 'Highly Sensitive (PII/PHI)' },
        { value: DataPrivacyLevel.Federated, label: 'Federated (On-Device Processing)' },
        { value: DataPrivacyLevel.Encrypted, label: 'Encrypted (Zero-Knowledge Proofs)' },
    ];
    const personalizationOptions = [
        { value: 'none', label: 'None (Static Experience)' },
        { value: 'basic', label: 'Basic (History Aware)' },
        { value: 'advanced', label: 'Advanced (Preference Matching)' },
        { value: 'hyper-adaptive', label: 'Hyper-Adaptive (Real-time Load/Emotion Matching)' },
    ];
    const feedbackFrequencyOptions = [
        { value: 'never', label: 'Never' },
        { value: 'occasional', label: 'Occasionally' },
        { value: 'frequent', label: 'Frequently' },
        { value: 'always', label: 'Always Prompt Me' },
    ];
    const toneOptions = [
        { value: 'neutral', label: 'Neutral' },
        { value: 'friendly', label: 'Friendly' },
        { value: 'assertive', label: 'Assertive/Direct' },
    ];

    const availableLLMs = state.availableModels
        .filter(m => m.type === AIModelType.LLM)
        .map(m => ({ value: m.id, label: m.name }));

    const availableVisionModels = state.availableModels
        .filter(m => m.type === AIModelType.Vision || m.type === AIModelType.Multimodal)
        .map(m => ({ value: m.id, label: m.name }));

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-4xl font-extrabold text-white mb-6 border-b border-cyan-600 pb-2">AI Personalization Settings</h1>
            
            {/* Save Status Bar */}
            {saveStatus === 'success' && (
                <div className="p-3 mb-4 bg-green-900/50 border border-green-600 text-green-300 rounded-lg font-medium">
                    Preferences saved successfully!
                </div>
            )}
            {saveStatus === 'error' && (
                <div className="p-3 mb-4 bg-red-900/50 border border-red-600 text-red-300 rounded-lg font-medium">
                    Error saving preferences. Please check console for details.
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* COL 1: Core Model Selection */}
                <div className="lg:col-span-1 space-y-8">
                    <Card title="Core Model Preferences" className="h-full">
                        <ModelSelector
                            modelType={AIModelType.LLM}
                            availableModels={availableLLMs}
                            currentModelId={preferences.preferredModels[AIModelType.LLM]}
                            onSelect={(id) => handlePreferenceChange('preferredModels', { ...preferences.preferredModels, [AIModelType.LLM]: id })}
                            isLoading={state.isInitializing}
                        />
                        <ModelSelector
                            modelType={AIModelType.Vision}
                            availableModels={availableVisionModels}
                            currentModelId={preferences.preferredModels[AIModelType.Vision]}
                            onSelect={(id) => handlePreferenceChange('preferredModels', { ...preferences.preferredModels, [AIModelType.Vision]: id })}
                            isLoading={state.isInitializing}
                        />
                        <Selector
                            label="Personalization Depth"
                            value={preferences.personalizationLevel}
                            options={personalizationOptions}
                            onChange={(v) => handlePreferenceChange('personalizationLevel', v)}
                        />
                         <ToggleSwitch
                            label="Adaptive UX Based on Cognitive Load"
                            description="Allow the interface and AI response style to dynamically adjust based on measured user load."
                            checked={preferences.cognitiveLoadMonitoringOptIn}
                            onChange={(v) => handlePreferenceChange('cognitiveLoadMonitoringOptIn', v)}
                        />
                    </Card>
                </div>

                {/* COL 2: Interaction & Modality */}
                <div className="lg:col-span-2 space-y-8">
                    <Card title="Interaction & Modality Settings">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Primary Interaction Modes (Select all that apply)</label>
                            <div className="flex flex-wrap gap-3">
                                {interactionOptions.map(opt => {
                                    const isSelected = preferences.interactionMode.includes(opt.value as InteractionMode);
                                    return (
                                        <button
                                            key={opt.value}
                                            onClick={() => {
                                                const newModes = isSelected
                                                    ? preferences.interactionMode.filter(m => m !== opt.value)
                                                    : [...preferences.interactionMode, opt.value as InteractionMode];
                                                handlePreferenceChange('interactionMode', newModes);
                                            }}
                                            className={`px-3 py-1.5 text-sm rounded-full transition duration-150 ${isSelected ? 'bg-cyan-700 text-white shadow-lg' : 'bg-gray-700 text-gray-300 hover:bg-gray-600 border border-gray-600'}`}
                                        >
                                            {opt.label} {isSelected ? '✅' : ''}
                                        </button>
                                    );
                                })}
                            </div>
                            <p className="text-xs text-gray-500 mt-2">This determines how you input commands and data to the system.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-700">
                            <Selector
                                label="Voice Tone Preference"
                                value={preferences.voiceSettings.tone}
                                options={toneOptions}
                                onChange={(v) => handleVoiceSettingChange('tone', v)}
                            />
                             <div className="col-span-2">
                                <ToggleSwitch
                                    label="Emotion Recognition Opt-In"
                                    description="Allow the system to gauge emotional context from voice/text for better empathetic responses."
                                    checked={preferences.emotionRecognitionOptIn}
                                    onChange={(v) => handlePreferenceChange('emotionRecognitionOptIn', v)}
                                />
                            </div>
                        </div>
                    </Card>

                    <Card title="Visual & Feedback Settings">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Selector
                                label="UI Theme"
                                value={preferences.visualPreferences.theme}
                                options={[{ value: 'dark', label: 'Dark Mode' }, { value: 'light', label: 'Light Mode' }, { value: 'contrast', label: 'High Contrast' }]}
                                onChange={(v) => handleVisualSettingChange('theme', v)}
                            />
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Font Size (px)</label>
                                <input
                                    type="range"
                                    min="12" max="24"
                                    value={preferences.visualPreferences.fontSize}
                                    onChange={(e) => handleVisualSettingChange('fontSize', parseInt(e.target.value))}
                                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer range-lg [&::-webkit-slider-thumb]:bg-cyan-500 [&::-moz-range-thumb]:bg-cyan-500"
                                />
                                <span className="text-sm text-gray-400 float-right">{preferences.visualPreferences.fontSize}px</span>
                            </div>
                        </div>
                        <div className="mt-4 space-y-2">
                             <ToggleSwitch
                                label="Dynamic Layout Adaptation"
                                description="Allow the AI to suggest re-arrangements of dashboard widgets based on task context."
                                checked={preferences.visualPreferences.dynamicLayoutEnabled}
                                onChange={(v) => handleVisualSettingChange('dynamicLayoutEnabled', v)}
                            />
                            <Selector
                                label="Feedback Frequency"
                                value={preferences.feedbackFrequency}
                                options={feedbackFrequencyOptions}
                                onChange={(v) => handlePreferenceChange('feedbackFrequency', v)}
                            />
                        </div>
                    </Card>
                </div>
            </div>

            {/* Privacy & Security Section */}
            <Card title="Data Privacy and Security Configuration">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Default Data Ingestion Privacy Level</label>
                        <select
                            value={preferences.privacySettings['default_ingestion'] || DataPrivacyLevel.Private}
                            onChange={(e) => handlePreferenceChange('privacySettings', { ...preferences.privacySettings, default_ingestion: e.target.value })}
                            className="mt-1 block w-full bg-gray-700/50 border border-gray-600 text-white p-2 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
                        >
                            {privacyLevelOptions.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                        <p className="text-xs text-gray-500 mt-1">Sets the default sensitivity tag for new, uncategorized data.</p>
                    </div>

                    <ToggleSwitch
                        label="Enable Ethical Bias Mitigation in LLMs"
                        description="Actively filters model outputs for known biases before presentation."
                        checked={preferences.ethicalBiasMitigationEnabled}
                        onChange={(v) => handlePreferenceChange('ethicalBiasMitigationEnabled', v)}
                    />
                </div>

                <div className="mt-6 pt-4 border-t border-gray-700">
                    <h4 className="text-md font-semibold text-white mb-2">Granular Data Source Access Permissions</h4>
                    <div className="space-y-2">
                        {/* Mocking Data Sources for granular control example */}
                        {['CRM_DB', 'Web_Logs', 'Quantum_Results', 'IoT_Sensors'].map(source => {
                            const currentLevel = preferences.privacySettings[source] || DataPrivacyLevel.Private;
                            return (
                                <div key={source} className="flex items-center justify-between p-2 bg-gray-700/20 rounded-md">
                                    <span className="text-sm text-gray-300 w-1/3">{source}</span>
                                    <div className="w-2/3">
                                        <Selector
                                            label=""
                                            value={currentLevel}
                                            options={privacyLevelOptions.filter(opt => ![DataPrivacyLevel.Federated, DataPrivacyLevel.Encrypted].includes(opt.value as DataPrivacyLevel))} // Hide complex options for simple dropdown example
                                            onChange={(v) => handlePreferenceChange('privacySettings', { ...preferences.privacySettings, [source]: v })}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </Card>

            {/* Notifications & Agent Settings */}
            <Card title="Agent & Notification Controls">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ToggleSwitch
                        label="Agent Update Notifications"
                        description="Receive alerts when agents complete learning cycles or change status."
                        checked={preferences.notificationSettings.agentUpdates}
                        onChange={(v) => handleNotificationSettingChange('agentUpdates', v)}
                    />
                     <ToggleSwitch
                        label="Security Critical Alerts"
                        description="Immediate notification for security policy violations or threat detection escalations."
                        checked={preferences.notificationSettings.securityAlerts}
                        onChange={(v) => handleNotificationSettingChange('securityAlerts', v)}
                    />
                    <ToggleSwitch
                        label="AI Recommendation Alerts"
                        description="Get notified when the system suggests new actions or content based on usage."
                        checked={preferences.notificationSettings.recommendations}
                        onChange={(v) => handleNotificationSettingChange('recommendations', v)}
                    />
                    <ToggleSwitch
                        label="Multi-Factor Authentication Required"
                        description="Force MFA verification on new devices or critical administrative actions."
                        checked={state.currentUserPreferences.userAuthStatus !== UserAuthStatus.Authenticated}
                        onChange={(v) => { /* In a real system, this would call an auth API, not change preference directly */ }}
                    />
                </div>

                <div className="mt-4 pt-4 border-t border-gray-700">
                    <label className="block text-sm font-medium text-gray-400 mb-1">Voice Authentication Preference</label>
                    <Selector
                        label="Voice Signature Verification"
                        value={preferences.voiceSettings.accent}
                        options={[{ value: 'en-US', label: 'US English' }, { value: 'en-GB', label: 'UK English' }, { value: 'es-ES', label: 'Spanish' }]}
                        onChange={(v) => handleVoiceSettingChange('accent', v)}
                    />
                    <p className="text-xs text-gray-500 mt-1">Used for voice biometric verification checks.</p>
                </div>
            </Card>


            <div className="mt-10 flex justify-end">
                <button
                    onClick={handleSave}
                    disabled={isSaving || saveStatus === 'success'}
                    className="px-8 py-3 text-lg font-semibold bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg shadow-md transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                    {isSaving ? <IconRefreshCw /> : <IconSave />}
                    <span>{isSaving ? 'Applying Changes...' : 'Save All Preferences'}</span>
                </button>
            </div>
        </div>
    );
};

export default PersonalizationSettingsPage;