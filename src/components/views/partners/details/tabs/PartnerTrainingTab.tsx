import React, { useState, useEffect, useCallback } from 'react';
import { RocketLaunchIcon, CheckCircleIcon, PlayCircleIcon } from '@heroicons/react/24/outline'; // Icons for AI and actions
import Button from '../../../../Button'; // Assuming a generic Button component exists

// Assuming these types, utilities, AI service, and mock data are exported from the main PartnerHubView file
import {
    Partner,
    TrainingModule,
    aiService,
    formatDate,
    getOnboardingStatusColor,
    MOCK_TRAINING_MODULES, // Using global mock for now, ideally filtered per partner
    SectionCard, // Assuming SectionCard is exported from PartnerHubView or a shared UI file
    FormSelect // Assuming FormSelect is exported from PartnerHubView or a shared UI file
} from '../../../../megadashboard/ecosystem/PartnerHubView'; // Adjust path as necessary based on project structure

/**
 * Props for the PartnerTrainingTab component.
 * @typedef {Object} PartnerTrainingTabProps
 * @property {Partner} partner - The partner for whom to display training information.
 */
interface PartnerTrainingTabProps {
    partner: Partner;
}

/**
 * PartnerTrainingTab component displays assigned training modules and AI-generated training recommendations for a partner.
 * @param {PartnerTrainingTabProps} props - The properties for the component.
 * @returns {React.FC} The PartnerTrainingTab component.
 */
export const PartnerTrainingTab: React.FC<PartnerTrainingTabProps> = ({ partner }) => {
    // For simplicity, using a filtered subset of global mock training modules.
    // In a real app, this would be fetched from an API, potentially partner-specific.
    const [trainingModules, setTrainingModules] = useState<TrainingModule[]>(
        MOCK_TRAINING_MODULES
        // .filter(module => module.targetPartnerId === partner.id) // Uncomment if MOCK_TRAINING_MODULES had targetPartnerId
    );
    const [aiRecommendations, setAiRecommendations] = useState<string>('Click "Get AI Recommendations" to generate suggestions.');
    const [isLoadingAI, setIsLoadingAI] = useState(false);

    /**
     * Handles marking a specific training module as completed.
     * @param {string} moduleId - The ID of the module to mark as completed.
     */
    const handleCompleteTraining = useCallback((moduleId: string) => {
        setTrainingModules(prev => prev.map(m =>
            m.id === moduleId ? { ...m, completionStatus: 'Completed' } : m
        ));
        // In a real application, you would also trigger an API call to persist this change
        // and potentially update the partner's overall training completion metric.
        // For this mock, we only update local state.
    }, []);

    /**
     * Fetches AI-generated training recommendations for the partner.
     */
    const handleGetAIRecommendations = useCallback(async () => {
        setIsLoadingAI(true);
        setAiRecommendations('AI is analyzing training needs and generating recommendations...');

        const completedTrainingTitles = trainingModules
            .filter(m => m.completionStatus === 'Completed')
            .map(m => m.title);

        try {
            const response = await aiService.recommendTraining(partner.name, completedTrainingTitles);
            setAiRecommendations(response);
        } catch (error) {
            console.error('Error fetching AI training recommendations:', error);
            setAiRecommendations('Failed to retrieve AI recommendations. Please try again.');
        } finally {
            setIsLoadingAI(false);
        }
    }, [partner.name, trainingModules]);

    return (
        <div className="space-y-6">
            <SectionCard title="Assigned Training Modules">
                {trainingModules.length === 0 ? (
                    <p className="text-gray-400 text-center py-4">No training modules assigned or available for this partner.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th className="px-4 py-2 text-left">Title</th>
                                    <th className="px-4 py-2 text-left">Category</th>
                                    <th className="px-4 py-2 text-left">Duration</th>
                                    <th className="px-4 py-2 text-left">Due Date</th>
                                    <th className="px-4 py-2 text-left">Status</th>
                                    <th className="px-4 py-2 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {trainingModules.map(module => (
                                    <tr key={module.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                        <td className="px-4 py-2 text-white">{module.title}</td>
                                        <td className="px-4 py-2">{module.category}</td>
                                        <td className="px-4 py-2">{module.durationMinutes} min</td>
                                        <td className="px-4 py-2">{module.dueDate ? formatDate(module.dueDate) : 'N/A'}</td>
                                        <td className="px-4 py-2">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getOnboardingStatusColor(module.completionStatus).replace('text-', 'bg-')} text-white`}>
                                                {module.completionStatus}
                                            </span>
                                        </td>
                                        <td className="px-4 py-2 text-right">
                                            {module.completionStatus !== 'Completed' && (
                                                <Button onClick={() => handleCompleteTraining(module.id)} className="text-green-400 hover:text-green-500 mr-2 p-1 rounded-md hover:bg-gray-700">
                                                    <CheckCircleIcon className="h-5 w-5 inline-block" title="Mark as Completed" />
                                                </Button>
                                            )}
                                            <a href={module.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-500 p-1 rounded-md hover:bg-gray-700 inline-flex items-center">
                                                <PlayCircleIcon className="h-5 w-5 inline-block" title="View Module" />
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </SectionCard>

            <SectionCard
                title="AI Training Recommendations"
                actions={
                    <Button onClick={handleGetAIRecommendations} disabled={isLoadingAI} className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-md text-xs font-medium disabled:opacity-50 flex items-center">
                        {isLoadingAI ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Generating...
                            </>
                        ) : (
                            <>
                                <RocketLaunchIcon className="h-4 w-4 mr-2" />
                                Get AI Recommendations
                            </>
                        )}
                    </Button>
                }
            >
                <div className="min-h-[6rem] text-sm text-gray-300 whitespace-pre-line">
                    {aiRecommendations}
                </div>
            </SectionCard>
        </div>
    );
};