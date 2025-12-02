```typescript
import { AiService } from '../AiService';
import { Directive, DirectiveType } from '../../types/Directive';

/**
 * Decomposes a high-level business goal into a sequence of machine-readable directives.
 * This class uses an AI language model to interpret the natural language goal and
 * structure it into a step-by-step plan that the system can execute.
 */
export class GoalDecomposer {
    private aiService: AiService;
    private readonly model: string;

    /**
     * Creates an instance of GoalDecomposer.
     * @param {AiService} aiService - An instance of the AI service wrapper for making LLM calls.
     * @param {string} [model="gemini-pro"] - The specific AI model to use for decomposition.
     */
    constructor(aiService: AiService, model: string = "gemini-pro") {
        this.aiService = aiService;
        this.model = model;
    }

    /**
     * Takes a natural language business goal and breaks it down into an array of Directives.
     * @param {string} goal - The high-level business goal (e.g., "Increase Q4 revenue by 15%").
     * @returns {Promise<Directive[]>} A promise that resolves to an array of actionable directives.
     *                                  Returns an empty array for empty goals or an error directive on failure.
     */
    public async decompose(goal: string): Promise<Directive[]> {
        if (!goal || goal.trim().length === 0) {
            console.warn("GoalDecomposer received an empty goal.");
            return [];
        }

        const prompt = this.constructPrompt(goal);
        try {
            const rawResponse = await this.aiService.generateContent(prompt, this.model);
            return this.parseResponse(rawResponse, goal);
        } catch (error) {
            console.error(`Failed to decompose goal "${goal}" due to AI service error:`, error);
            return [{
                type: DirectiveType.UNKNOWN,
                description: `Failed to decompose goal due to an AI service error. The AI model may be unavailable or the request failed.`,
                parameters: { error: (error as Error).message, originalGoal: goal }
            }];
        }
    }

    /**
     * Constructs the detailed prompt for the AI model.
     * The prompt instructs the model on its role, the desired output format (JSON),
     * the available directive types, and provides examples.
     * @private
     * @param {string} goal - The user's business goal.
     * @returns {string} The complete prompt to be sent to the AI model.
     */
    private constructPrompt(goal: string): string {
        const directiveTypes = Object.values(DirectiveType)
            .filter(t => t !== DirectiveType.UNKNOWN)
            .join(', ');

        return `
You are a sophisticated AI strategist for a business intelligence platform. Your function is to break down a high-level business goal into a sequence of specific, machine-executable directives.

The goal provided by the user is: "${goal}"

You MUST respond with ONLY a valid JSON array of directive objects. Do not include any introductory text, explanations, or markdown code fences like \`\`\`json. Your entire output must be parsable as a JSON array.

Each object in the array represents a single, logical step towards achieving the goal and must follow this structure:
{
  "type": "string",         // One of the valid DirectiveTypes listed below.
  "description": "string",  // A concise, human-readable summary of this step's purpose.
  "parameters": { ... }     // A JSON object containing the specific arguments for this directive.
}

VALID DIRECTIVE TYPES:
[${directiveTypes}]

PARAMETER EXAMPLES BY TYPE:
- ANALYZE_DATA: Used for quantitative analysis.
  - Parameters: { "dataSource": "Deals" | "Partners", "metrics": ["revenue", "winRate"], "dimensions": ["tier", "industry"], "timeframe": "last_quarter", "analysisType": "trend_analysis" | "segmentation" }
- IDENTIFY_ENTITIES: Used to find specific records that match criteria.
  - Parameters: { "entityType": "Partner" | "Deal", "criteria": { "field": "performanceMetrics.conversionRate", "operator": "<", "value": 0.1 }, "limit": 10 }
- GENERATE_CONTENT: Used for creating text content.
  - Parameters: { "contentType": "Email" | "ReportSummary" | "MarketingCopy", "topic": "Q4 Sales Kick-off", "targetAudience": "All Account Executives", "tone": "Inspirational" }
- SEND_COMMUNICATION: Used to dispatch generated content.
  - Parameters: { "channel": "Email", "recipients": "partner_group:platinum", "contentReference": "output_of_step_2" }
- GENERATE_RECOMMENDATIONS: Used for qualitative, AI-driven suggestions.
  - Parameters: { "forEntityId": "p-123", "context": "This partner's sales have stalled.", "recommendationCount": 3 }
- SCHEDULE_TASK: Used to create a task for a user or system.
  - Parameters: { "task": "Review performance of low-performing partners", "assignee": "Sales Manager", "dueDate": "eom" }
- MONITOR_METRIC: Used to track a key performance indicator over time.
  - Parameters: { "metric": "partnerSourcedRevenue", "target": { "operator": ">=", "value": 500000 }, "timeframe": "current_quarter", "alertCondition": "if_below_forecast" }
- SEND_ALERT: Used for immediate notifications.
  - Parameters: { "recipient": "SystemAdmin", "severity": "Warning", "message": "Partner data sync has failed." }

Decompose the goal: "${goal}" into a logical, step-by-step plan using the directives above. Ensure the parameters are detailed and directly relate to the goal.
        `;
    }

    /**
     * Parses the raw string response from the AI model into an array of Directive objects.
     * It includes validation to ensure the response adheres to the expected structure.
     * @private
     * @param {string} rawResponse - The raw text response from the AI model.
     * @param {string} originalGoal - The original goal, used for error logging.
     * @returns {Directive[]} An array of parsed and validated directives.
     */
    private parseResponse(rawResponse: string, originalGoal: string): Directive[] {
        try {
            const parsedJson = JSON.parse(rawResponse.trim());

            if (!Array.isArray(parsedJson)) {
                throw new Error("AI response was valid JSON but not an array.");
            }

            const directives: Directive[] = parsedJson.map((item: any, index: number) => {
                if (typeof item !== 'object' || item === null) {
                    throw new Error(`Item at index ${index} is not a valid object.`);
                }
                const { type, description, parameters } = item;

                if (typeof type !== 'string' || typeof description !== 'string' || typeof parameters !== 'object') {
                    throw new Error(`Directive at index ${index} is missing or has incorrectly typed fields (type, description, parameters).`);
                }

                if (!Object.values(DirectiveType).includes(type as DirectiveType)) {
                    console.warn(`AI returned an unknown directive type: '${type}'. Mapping to UNKNOWN.`);
                    return {
                        ...item,
                        type: DirectiveType.UNKNOWN,
                        description: `[Unknown Type: ${type}] ${description}`,
                    };
                }

                return { type, description, parameters } as Directive;
            });

            return directives;

        } catch (error) {
            console.error("Failed to parse AI response into directives:", error);
            console.error("Original Goal:", originalGoal);
            console.error("Raw Response:", rawResponse);
            return [{
                type: DirectiveType.UNKNOWN,
                description: "Failed to decompose goal. The AI returned a response that could not be parsed.",
                parameters: {
                    error: (error as Error).message,
                    originalGoal: originalGoal,
                    rawResponse: rawResponse,
                }
            }];
        }
    }
}
```