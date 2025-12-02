import React, { useState, useCallback } from 'react';
import { AIInsight } from '../../../../types'; // Assuming AIInsight type is available here
import { aiService, generateUUID, formatDate } from '../../../../utils/mockData'; // Adjust import path as necessary
import { SectionCard, Button, FormInput, FormTextArea } from '../../../SharedComponents'; // Assuming shared components are available
import { RocketLaunchIcon, PuzzlePieceIcon, TrophyIcon, XMarkIcon, CheckCircleIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

// Placeholder imports for types that should exist in the real environment
type Partner = {
    id: string;
    name: string;
    tier: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
    status: 'Active' | 'Pending Review' | 'Onboarding' | 'Inactive';
    revenueGenerated: number;
    onboardingStatus: 'Not Started' | 'In Progress' | 'Completed' | 'Delayed';
    joinDate: string;
    lastActivity: string;
    contactInfo: {
        mainContactName: string;
        mainContactEmail: string;
        mainContactPhone: string;
        headquartersAddress: string;
        country: string;
    };
    description: string;
    performanceMetrics: {
        dealsClosed: number;
        leadsGenerated: number;
        conversionRate: number;
        customerSatisfaction: number;
        trainingCompletion: number;
    };
    marketingBudget: number;
    supportTickets: number;
    geography: string;
    industryFocus: string[];
    website: string;
    complianceScore: number;
    riskAssessmentScore: number;
    notes: string;
    logoUrl?: string;
};

interface TrainingModule {
    id: string;
    title: string;
    category: 'Sales' | 'Technical' | 'Product' | 'Compliance';
    url: string;
    durationMinutes: number;
    completionStatus: 'Not Started' | 'In Progress' | 'Completed';
    dueDate?: string;
    description: string;
}

// --- Component Start ---

export const PartnerAIInsightsTab: React.FC<{ partnerId: string; partnerName: string }> = ({ partnerId, partnerName }) => {
    // Mock state for initial setup, actual implementation should fetch this data
    const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
    const [riskReport, setRiskReport] = useState<string>('');
    const [isGeneratingRisk, setIsGeneratingRisk] = useState(false);
    const [marketingCopy, setMarketingCopy] = useState<string>('');
    const [isGeneratingMarketingCopy, setIsGeneratingMarketingCopy] = useState(false);
    const [productForCopy, setProductForCopy] = useState<string>('');
    const [audienceForCopy, setAudienceForCopy] = useState<string>('');
    const [toneForCopy, setToneForCopy] = useState<string>('Professional');

    // Mock function for retrieving training modules (needed for recommendations)
    const getCompletedTrainingTitles = useCallback((): string[] => {
        // In a real app, this data would come from a context/hook fetching modules related to partnerId
        const mockCompleted = ['Sales Fundamentals', 'Compliance Basics'];
        return mockCompleted;
    }, []);

    const handleGenerateRiskReport = async () => {
        setIsGeneratingRisk(true);
        setRiskReport('');
        try {
            // In a real app, this would call a backend function that hits the Gemini API securely
            const report = await aiService.generateRiskAssessment(partnerName);
            setRiskReport(report);
            setAiInsights(prev => [
                {
                    id: generateUUID(),
                    type: 'Risk',
                    summary: `New risk assessment for ${partnerName}`,
                    details: report,
                    dateGenerated: new Date().toISOString(),
                    relatedPartnerId: partnerId,
                    confidenceScore: 0.85,
                },
                ...prev,
            ]);
        } catch (e) {
            setRiskReport("Error generating risk report: Could not connect to AI service.");
        } finally {
            setIsGeneratingRisk(false);
        }
    };

    const handleGenerateMarketingCopy = async () => {
        if (!productForCopy || !audienceForCopy) {
            alert("Please provide product name and target audience for marketing copy.");
            return;
        }
        setIsGeneratingMarketingCopy(true);
        setMarketingCopy('');
        try {
            const copy = await aiService.generateMarketingCopy(productForCopy, partnerName, audienceForCopy, toneForCopy);
            setMarketingCopy(copy);
            setAiInsights(prev => [
                {
                    id: generateUUID(),
                    type: 'Content Suggestion',
                    summary: `New marketing copy for ${productForCopy} for ${partnerName}`,
                    details: copy,
                    dateGenerated: new Date().toISOString(),
                    relatedPartnerId: partnerId,
                    confidenceScore: 0.9,
                },
                ...prev,
            ]);
        } catch (e) {
            setMarketingCopy("Error generating copy.");
        } finally {
            setIsGeneratingMarketingCopy(false);
        }
    };
    
    const handleGetAIRecommendations = async () => {
        setIsGeneratingRisk(true); // Reusing loading state for recommendations
        
        const completedTrainingTitles = getCompletedTrainingTitles();
        
        try {
            const response = await aiService.recommendTraining(partnerName, completedTrainingTitles);
            setAiInsights(prev => [
                {
                    id: generateUUID(),
                    type: 'Recommendation',
                    summary: `AI Training Recommendation for ${partnerName}`,
                    details: response,
                    dateGenerated: new Date().toISOString(),
                    relatedPartnerId: partnerId,
                    confidenceScore: 0.75,
                },
                ...prev,
            ]);
            // In a real app, we might navigate to the Training tab or prompt the user here.
        } catch (e) {
            console.error("Error generating training recommendations", e);
        } finally {
            setIsGeneratingRisk(false);
        }
    };


    const handleViewDetails = (insight: AIInsight) => {
        alert(`Insight Details:\nSummary: ${insight.summary}\nDetails: ${insight.details}`);
    };

    const aiRiskColor = (risk: string | undefined) => {
        switch (risk) {
            case 'Low': return 'text-green-400';
            case 'Medium': return 'text-yellow-400';
            case 'High': return 'text-red-400';
            default: return 'text-gray-400';
        }
    };

    return (
        <div className="space-y-6">
            <SectionCard title="AI Generated Insights History">
                {aiInsights.length === 0 ? (
                    <p className="text-gray-400 text-center py-4">No AI insights generated for this partner yet.</p>
                ) : (
                    <div className="space-y-4">
                        {aiInsights.map(insight => (
                            <div key={insight.id} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                                <div className="flex justify-between items-center mb-2">
                                    <h5 className="text-white font-semibold text-base">
                                        {insight.type}
                                        {insight.confidenceScore && <span className="ml-2 text-xs text-cyan-400">({(insight.confidenceScore * 100).toFixed(0)}%)</span>}
                                    </h5>
                                    <span className="text-xs text-gray-500">{formatDate(insight.dateGenerated)}</span>
                                </div>
                                <p className="text-gray-300 text-sm mb-2">{insight.summary}</p>
                                <details className="text-gray-400 text-sm cursor-pointer">
                                    <summary className="text-cyan-400 hover:text-cyan-300">View Details</summary>
                                    <p className="mt-2 whitespace-pre-line">{insight.details}</p>
                                </details>
                                <div className="mt-2 flex justify-end">
                                     <Button onClick={() => handleViewDetails(insight)} className="text-xs px-2 py-1 bg-gray-700 hover:bg-gray-600 text-white rounded">More Info</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </SectionCard>

            <SectionCard
                title="Risk Assessment Generation"
                actions={
                    <Button onClick={handleGenerateRiskReport} disabled={isGeneratingRisk} className="px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-md text-xs font-medium disabled:opacity-50">
                        {isGeneratingRisk ? 'Generating...' : 'Generate Risk Report'}
                    </Button>
                }
            >
                <div className="min-h-[6rem] text-sm text-gray-300 whitespace-pre-line bg-gray-900/50 p-3 rounded border border-gray-700">
                    {isGeneratingRisk ? 'AI is performing a new risk assessment...' : (riskReport || 'Click the button above to request a deep dive risk assessment from the AI.')}
                </div>
                 <div className="mt-3 p-2 bg-gray-900/50 rounded border border-gray-700">
                    <p className="text-xs text-gray-400">AI Risk Level will be updated in history if generated successfully.</p>
                </div>
            </SectionCard>

            <SectionCard
                title="Marketing Content Generation"
                actions={
                    <Button onClick={handleGenerateMarketingCopy} disabled={isGeneratingMarketingCopy || !productForCopy || !audienceForCopy} className="px-3 py-1 bg-lime-600 hover:bg-lime-700 text-white rounded-md text-xs font-medium disabled:opacity-50">
                        {isGeneratingMarketingCopy ? 'Generating...' : 'Generate Copy'}
                    </Button>
                }
            >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <FormInput label="Product Name" id="productForCopy" value={productForCopy} onChange={e => setProductForCopy(e.target.value)} required />
                    <FormInput label="Target Audience" id="audienceForCopy" value={audienceForCopy} onChange={e => setAudienceForCopy(e.target.value)} required />
                    <FormInput label="Tone" id="toneForCopy" value={toneForCopy} onChange={e => setToneForCopy(e.target.value)} />
                </div>
                <FormTextArea label="Generated Marketing Copy" id="generatedMarketingCopy" value={marketingCopy || 'Enter product and audience, then click generate.'} onChange={() => {}} rows={6} readOnly={true} className="bg-gray-900/50 border-gray-700" />
            </SectionCard>

            <SectionCard
                title="Training Pathway Recommendations"
                actions={
                    <Button onClick={handleGetAIRecommendations} disabled={isGeneratingRisk} className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-md text-xs font-medium disabled:opacity-50">
                        {isGeneratingRisk ? 'Analyzing...' : 'Get Training Suggestions'}
                    </Button>
                }
            >
                <div className="min-h-[6rem] text-sm text-gray-300 whitespace-pre-line bg-gray-900/50 p-3 rounded border border-gray-700">
                    {isGeneratingRisk ? 'AI is analyzing partner performance and training gaps...' : 
                        (aiInsights.find(i => i.type === 'Recommendation')?.details || 'Click "Get Training Suggestions" to receive AI-driven recommendations based on completed modules and current performance.')}
                </div>
            </SectionCard>
        </div>
    );
};

// Mock implementation for the use of AI Service and UI elements (like Input, Button, Card) which are assumed to be imported from shared paths in the original file.
// Since this file is being generated in isolation, we must assume the necessary utilities and components exist where imported.

// Mock AI Service methods for compilation if not imported correctly:
// const aiService = { generateRiskAssessment: async (name: string) => `Risk report for ${name}: Low risk, compliance score 95.`, recommendTraining: async (name: string) => `New Module: Advanced Feature Deployment. Focus: Integration.` };
// const generateUUID = () => Math.random().toString(36).substring(2, 15);
// const formatDate = (isoString: string) => isoString ? new Date(isoString).toLocaleDateString() : 'N/A';
