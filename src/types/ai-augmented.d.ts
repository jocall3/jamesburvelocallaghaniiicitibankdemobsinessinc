```typescript
// src/types/ai-augmented.d.ts

/**
 * @file This declaration file contains augmented TypeScript definitions that merge the original project's
 * marketing automation types with the new comprehensive AI capabilities. It provides full type safety
 * for an AI-enhanced application, ensuring that AI-generated properties and predictions are correctly typed
 * alongside the core marketing data.
 */

// --- Import base types from the original marketing and new AI contexts ---
// These paths are illustrative and should match the project's structure.
import type {
    MarketingCampaignDetail,
    AudienceSegment,
    MarketingWorkflow,
    WorkflowNode,
    ContactProfile,
    EmailTemplate,
    SocialPost,
    ABTest,
    MarketingAutomationContextType
} from '../context/MarketingAutomationContext';

import type {
    IAIContext
} from '../context/AIContext';


// We will declare a module to house these augmented types.
// This allows for clean imports: `import type { ... } from 'ai-augmented-types';`
declare module 'ai-augmented-types' {

    // region: Generic AI Augmentation Payloads
    // These interfaces define common structures for AI-generated insights that can be attached to various data models.

    /**
     * Represents a prediction made by an AI model about a specific performance metric.
     */
    export interface AIPerformancePrediction {
        metric: string; // e.g., 'CTR', 'ConversionRate', 'Revenue', 'ChurnRisk'
        predictedValue: number;
        confidenceInterval: [number, number];
        modelVersion: string;
        predictionDate: Date;
        reasoning?: string; // NL explanation for the prediction
    }

    /**
     * Represents a piece of content (e.g., ad copy, email subject) suggested by an AI model.
     */
    export interface AIContentSuggestion {
        id: string;
        contentType: 'headline' | 'body' | 'email_subject' | 'social_post' | 'cta';
        content: string;
        tone: 'professional' | 'casual' | 'witty' | 'urgent' | 'empathetic';
        keywords: string[];
        predictedEngagementScore: number; // A score from 0 to 1
        modelVersion: string;
        generatedAt: Date;
    }

    /**
     * Represents a recommendation for the next best action to take for a contact or campaign.
     */
    export interface AINextBestAction {
        action: string; // e.g., 'send_promo_email', 'schedule_sales_call', 'add_to_nurture_workflow'
        reasoning: string; // NL explanation
        confidence: number; // A score from 0 to 1
        predictedOutcome: string; // e.g., "75% chance of conversion"
    }

    // endregion: Generic AI Augmentation Payloads

    // region: Augmented Marketing Data Models

    /**
     * An augmented version of a Marketing Campaign, enriched with AI-powered insights and suggestions.
     */
    export interface AugmentedMarketingCampaign extends MarketingCampaignDetail {
        ai?: {
            performancePredictions?: AIPerformancePrediction[];
            contentSuggestions?: AIContentSuggestion[];
            budgetOptimization?: {
                recommendedBudget: number;
                predictedRoiChange: number; // e.g., 0.15 for a 15% increase
                reasoning: string;
            };
            targetAudienceInsights?: string; // Natural language summary of audience fit
            anomalyDetection?: {
                isAnomalous: boolean;
                description?: string; // e.g., "CTR dropped significantly below baseline"
            };
        };
    }

    /**
     * An augmented version of an Audience Segment, with AI predictions for growth and characteristics.
     */
    export interface AugmentedAudienceSegment extends AudienceSegment {
        ai?: {
            predictedExpansionSize?: number; // Potential size with lookalike modeling
            lookalikeModelId?: string; // ID of the model used for lookalike predictions
            segmentHealthScore?: number; // 0-1, based on engagement/churn predictions
            keyCharacteristicsSummary?: string; // NL summary of the segment's defining traits
            predictedConversionRate?: number; // For a generic goal
        };
    }

    /**
     * Augmented Contact Profile with deep AI insights like LTV, churn risk, and personality traits.
     */
    export interface AugmentedContactProfile extends ContactProfile {
        ai?: {
            predictedLTV?: number; // Lifetime Value
            churnRiskScore?: number; // 0-1
            sentimentAnalysis?: {
                overallSentiment: 'positive' | 'negative' | 'neutral';
                trend: 'improving' | 'declining' | 'stable';
                history: { date: Date; textSnippet: string; sentiment: string }[];
            };
            nextBestAction?: AINextBestAction;
            personalityTraits?: Record<string, number>; // e.g., { openness: 0.8, conscientiousness: 0.6 }
            communicationPreferences?: {
                bestChannel: 'email' | 'sms' | 'push';
                bestTimeToSend: string; // e.g., "Tuesday 10:00 AM"
            };
        };
    }

    /**
     * Augmented Email Template with AI suggestions for subject lines and body copy.
     */
    export interface AugmentedEmailTemplate extends EmailTemplate {
        ai?: {
            subjectLineSuggestions?: AIContentSuggestion[];
            bodyCopySuggestions?: AIContentSuggestion[];
            predictedOpenRate?: number;
            spamScorePrediction?: number; // 0-1
        };
    }

    /**
     * Augmented Social Post with AI insights for better engagement.
     */
    export interface AugmentedSocialPost extends SocialPost {
        ai?: {
            contentSuggestions?: AIContentSuggestion[];
            bestTimeToPost?: string; // e.g., "Wednesday 2:00 PM"
            predictedEngagementRate?: number;
            hashtagSuggestions?: string[];
        };
    }

    /**
     * Augmented A/B Test with AI capabilities for test design and analysis.
     */
    export interface AugmentedABTest extends ABTest {
        ai?: {
            variantSuggestions?: AIContentSuggestion[];
            predictedWinner?: string; // ID of the variant AI predicts will win
            statisticalAnalysisSummary?: string; // NL summary of results
            testDurationRecommendation?: number; // in days
        };
    }

    // endregion: Augmented Marketing Data Models

    // region: Augmented Workflow Node Types
    // Extends the original workflow nodes to include AI-driven logic.

    export type AINodeType = 'ai_decision' | 'ai_content_personalization' | 'predictive_trigger' | 'sentiment_branch';

    export interface AIDecisionNodeProperties {
        goal: string; // e.g., "Maximize user engagement"
        inputVariables: string[]; // e.g., ["contact.ai.churnRiskScore", "contact.lastActivity.type"]
        decisionModelId: string; // Model to make the decision
        paths: {
            pathName: string; // e.g., "High-Value Path", "Nurture Path"
            condition: string; // e.g., "output.decision == 'high_value'"
            nextNodeId: string;
        }[];
    }

    export interface AIContentPersonalizationNodeProperties {
        templateId: string; // Base email/message template
        sectionsToPersonalize: string[]; // e.g., ["subject", "greeting", "body_paragraph_1"]
        personalizationModelId: string;
        contextVariables: string[]; // Data to feed the model
    }

    export interface AIPredictiveTriggerNodeProperties {
        predictionTarget: string; // e.g., "contact.ai.churnRiskScore"
        operator: 'greaterThan' | 'lessThan' | 'equals';
        threshold: number;
        predictionModelId: string; // Model that provides the score
    }

    export interface AISentimentBranchNodeProperties {
        source: 'last_email_reply' | 'latest_support_ticket';
        positivePathNodeId: string;
        negativePathNodeId: string;
        neutralPathNodeId: string;
    }

    export type AugmentedWorkflowNodeProperties = WorkflowNode['properties'] | AIDecisionNodeProperties | AIContentPersonalizationNodeProperties | AIPredictiveTriggerNodeProperties | AISentimentBranchNodeProperties;

    export interface AugmentedWorkflowNode extends Omit<WorkflowNode, 'type' | 'properties'> {
        type: WorkflowNode['type'] | AINodeType;
        properties: AugmentedWorkflowNodeProperties;
    }

    export interface AugmentedMarketingWorkflow extends Omit<MarketingWorkflow, 'nodes'> {
        nodes: AugmentedWorkflowNode[];
        ai?: {
            predictedCompletionRate?: number;
            optimizationSuggestions?: string[]; // e.g., ["Add a 2-day delay after the first email"]
        };
    }

    // endregion: Augmented Workflow Node Types


    // region: Fully Augmented Application Context Type

    /**
     * A modified version of the MarketingAutomationContextType that uses the augmented data models.
     */
    export interface AugmentedMarketingContext extends Omit<
        MarketingAutomationContextType,
        'campaigns' | 'segments' | 'workflows' | 'contacts' | 'emailTemplates' | 'socialPosts' | 'abTests'
    > {
        campaigns: AugmentedMarketingCampaign[];
        segments: AugmentedAudienceSegment[];
        workflows: AugmentedMarketingWorkflow[];
        contacts: AugmentedContactProfile[];
        emailTemplates: AugmentedEmailTemplate[];
        socialPosts: AugmentedSocialPost[];
        abTests: AugmentedABTest[];

        // Add new functions specific to augmented data
        getCampaignPredictions: (campaignId: string) => Promise<AIPerformancePrediction[] | null>;
        getContactNextBestAction: (contactId: string) => Promise<AINextBestAction | null>;
    }

    /**
     * The definitive, unified context type for the entire AI-augmented application.
     * It combines the augmented marketing data and operations with the full suite of AI capabilities.
     */
    export interface AppAIAugmentedContextType {
        marketing: AugmentedMarketingContext;
        ai: IAIContext;
    }

    // endregion: Fully Augmented Application Context Type
}
```