import React, { useState, useEffect, useCallback } from 'react';
import Card from '../../../Card'; // Assuming Card is at src/components/Card
import { Button, FormInput, FormSelect, FormTextArea, SectionCard } from '../SalesPipelineView'; // Assuming these are exported from SalesPipelineView.tsx
import { SalesDealExtended, SalesTeamMember, aiService, formatDate } from '../SalesPipelineView'; // Types and utilities exported from SalesPipelineView.tsx

// Heroicons
import { SparklesIcon, ArrowPathIcon, LightBulbIcon, DocumentTextIcon, ChatBubbleBottomCenterTextIcon, HandRaisedIcon, RocketLaunchIcon } from '@heroicons/react/24/outline';

interface AIPlaybookViewProps {
    deal: SalesDealExtended;
    teamMembers: SalesTeamMember[];
    showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const AIPlaybookView: React.FC<AIPlaybookViewProps> = ({ deal, teamMembers, showToast }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [playbookContent, setPlaybookContent] = useState<{
        strategy?: string;
        sellingPoints?: string;
        objectionHandling?: string;
        nextSteps?: string;
    }>({});
    const [generationFocus, setGenerationFocus] = useState<'overall' | 'pricing' | 'competition' | 'features' | 'custom'>('overall');
    const [customPromptAddition, setCustomPromptAddition] = useState('');

    // Clear playbook content when deal changes
    useEffect(() => {
        setPlaybookContent({});
        setGenerationFocus('overall');
        setCustomPromptAddition('');
    }, [deal.id]);

    const getOwnerName = useCallback((ownerId: string) => {
        return teamMembers.find(m => m.id === ownerId)?.name || 'Unknown';
    }, [teamMembers]);

    const basePromptContext = useCallback(() => `
        Deal Name: ${deal.name}
        Company: ${deal.company}
        Industry: ${deal.industry}
        Value: $${deal.value.toLocaleString()}
        Current Stage: ${deal.stage}
        Expected Close Date: ${formatDate(deal.expectedCloseDate)}
        Lead Source: ${deal.leadSource}
        Products/Services: ${deal.productsServices.join(', ') || 'N/A'}
        Sales Owner: ${getOwnerName(deal.ownerId)}
        Latest Next Steps (if any): ${deal.nextSteps || 'None specified'}
        Recent Activity: ${deal.activityLog.map(a => `${formatDate(a.timestamp, 'MMM dd')} - ${a.description}`).slice(-3).join('; ') || 'No recent activity.'}
        Manual Probability: ${deal.probability !== undefined ? deal.probability + '%' : 'N/A'}
        ${deal.aiProbability !== undefined && deal.aiProbability !== null ? `AI Probability: ${deal.aiProbability}%` : ''}
        ${deal.aiRiskAssessment ? `AI Risk: ${deal.aiRiskAssessment}` : ''}
    `, [deal, getOwnerName]);

    const handleGenerateSection = useCallback(async (section: keyof typeof playbookContent, specificPrompt?: string) => {
        setIsLoading(true);
        // Temporarily set content to 'Generating...' for the specific section
        setPlaybookContent(prev => ({ ...prev, [section]: 'Generating...' }));

        try {
            let prompt = `Analyze the following sales deal details to generate a sales playbook section. Use a professional, actionable tone. Format output clearly with bullet points if applicable.\n\n${basePromptContext()}\n\n`;

            if (generationFocus !== 'overall') {
                prompt += `Focus area: ${generationFocus.charAt(0).toUpperCase() + generationFocus.slice(1)}. `;
            }
            if (customPromptAddition) {
                prompt += `Additional instruction: ${customPromptAddition}. `;
            }

            switch (section) {
                case 'strategy':
                    prompt += specificPrompt || `Generate a concise sales strategy for this deal. Include 3-5 bullet points covering key objectives, overall approach, and unique leverage points.`;
                    break;
                case 'sellingPoints':
                    prompt += specificPrompt || `Generate 3-5 key selling points or value propositions tailored to the client's company and industry based on the products/services involved. Be specific and quantifiable where possible.`;
                    break;
                case 'objectionHandling':
                    prompt += specificPrompt || `Identify 2-3 potential objections for this deal at its current stage (${deal.stage}) and provide a brief, effective, and persuasive response for each.`;
                    break;
                case 'nextSteps':
                    prompt += specificPrompt || `Suggest the 3 most impactful and immediate next steps for the sales owner (${getOwnerName(deal.ownerId)}) to advance this deal, considering the expected close date (${formatDate(deal.expectedCloseDate)}) and recent activity. Phrase them as concrete actions.`;
                    break;
                default:
                    prompt += specificPrompt || `Generate an insightful summary for this section based on the deal context.`;
            }

            const result = await aiService.generateContent(prompt, 'gemini-pro'); // Use gemini-pro for more nuanced text
            setPlaybookContent(prev => ({ ...prev, [section]: result }));
            showToast(`${section.replace(/([A-Z])/g, ' $1').toLowerCase()} generated!`, 'success');
        } catch (error) {
            console.error(`Error generating ${section} playbook section:`, error);
            setPlaybookContent(prev => ({ ...prev, [section]: 'Failed to generate content. Please try again or refine your prompt.' }));
            showToast(`Failed to generate ${section}.`, 'error');
        } finally {
            setIsLoading(false);
        }
    }, [deal, showToast, generationFocus, customPromptAddition, basePromptContext, getOwnerName]);

    const handleGenerateFullPlaybook = useCallback(async () => {
        setPlaybookContent({}); // Clear previous
        setIsLoading(true);
        showToast('Generating full playbook...', 'info');

        await handleGenerateSection('strategy');
        await handleGenerateSection('sellingPoints');
        await handleGenerateSection('objectionHandling');
        await handleGenerateSection('nextSteps');

        setIsLoading(false);
        showToast('Full playbook generated!', 'success');
    }, [handleGenerateSection, showToast]);

    const renderSectionComponent = (title: string, content: string | undefined, sectionKey: keyof typeof playbookContent, icon: React.ElementType) => (
        <SectionCard
            title={
                <span className="flex items-center">
                    {React.createElement(icon, { className: "h-5 w-5 mr-2 text-cyan-400" })} {title}
                </span>
            }
            actions={
                <Button
                    onClick={() => handleGenerateSection(sectionKey)}
                    disabled={isLoading && playbookContent[sectionKey] === 'Generating...'}
                    className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-medium disabled:opacity-50 flex items-center"
                >
                    <ArrowPathIcon className="h-4 w-4 mr-1" />
                    {isLoading && playbookContent[sectionKey] === 'Generating...' ? 'Generating...' : 'Regenerate'}
                </Button>
            }
        >
            {content === 'Generating...' ? (
                <div className="flex items-center justify-center min-h-[5rem] text-cyan-400 py-4">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating {title.toLowerCase()}...
                </div>
            ) : (
                <div className="min-h-[5rem] text-sm text-gray-300 whitespace-pre-line leading-relaxed">
                    {content || (
                        <span className="text-gray-500 italic">
                            No content generated yet for this section. Click "Generate Full Playbook" or "Regenerate" above.
                        </span>
                    )}
                </div>
            )}
        </SectionCard>
    );

    return (
        <div className="space-y-6">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                <SparklesIcon className="h-6 w-6 mr-2 text-purple-400" /> AI Sales Playbook
            </h3>

            <Card className="p-6 bg-gray-800/70">
                <h4 className="text-lg font-medium text-white mb-4">Playbook Generation Options</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <FormSelect
                        label="Generation Focus"
                        id="generationFocus"
                        value={generationFocus}
                        onChange={(e) => setGenerationFocus(e.target.value as typeof generationFocus)}
                        options={[
                            { value: 'overall', label: 'Overall Strategy' },
                            { value: 'pricing', label: 'Pricing Strategy' },
                            { value: 'competition', label: 'Competitive Landscape' },
                            { value: 'features', label: 'Product Features' },
                            { value: 'custom', label: 'Custom Prompt' },
                        ]}
                        className="bg-gray-700 border-gray-600 text-white"
                    />
                    {generationFocus === 'custom' && (
                        <FormInput
                            label="Custom Prompt Addition"
                            id="customPromptAddition"
                            value={customPromptAddition}
                            onChange={(e) => setCustomPromptAddition(e.target.value)}
                            placeholder="e.g., 'Emphasize long-term partnership'"
                            className="bg-gray-700 border-gray-600 text-white"
                        />
                    )}
                </div>
                <Button
                    onClick={handleGenerateFullPlaybook}
                    disabled={isLoading}
                    className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-md font-medium disabled:opacity-50 flex items-center justify-center"
                >
                    <LightBulbIcon className="h-5 w-5 mr-2" />
                    {isLoading ? 'Generating Full Playbook...' : 'Generate Full Playbook'}
                </Button>
                <p className="text-xs text-gray-400 mt-2 text-center">
                    This will generate all playbook sections based on the deal details and selected focus.
                </p>
            </Card>

            {renderSectionComponent("Deal Strategy", playbookContent.strategy, 'strategy', DocumentTextIcon)}
            {renderSectionComponent("Key Selling Points", playbookContent.sellingPoints, 'sellingPoints', ChatBubbleBottomCenterTextIcon)}
            {renderSectionComponent("Objection Handling", playbookContent.objectionHandling, 'objectionHandling', HandRaisedIcon)}
            {renderSectionComponent("Next Steps & Actions", playbookContent.nextSteps, 'nextSteps', RocketLaunchIcon)}
        </div>
    );
};

export default AIPlaybookView;