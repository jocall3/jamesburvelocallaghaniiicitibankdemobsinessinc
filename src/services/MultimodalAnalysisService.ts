```typescript
import { GoogleGenerativeAI, Part } from "@google/generative-ai";
import type { SalesDealExtended } from '../types'; // Assuming types are in a central place like src/types.ts

// --- Configuration ---
const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

let genAI: GoogleGenerativeAI | null = null;
let model: any = null; // Use 'any' to avoid type issues if API_KEY is missing

if (API_KEY) {
    genAI = new GoogleGenerativeAI(API_KEY);
    model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // A powerful, fast, and vision-capable model
} else {
    console.warn("Gemini API key is not set. Multimodal analysis will not be available.");
}


// --- Type Definitions for Service Responses ---

/**
 * @typedef {Object} CallAnalysis
 * @property {string} summary - A concise summary of the call.
 * @property {'Positive' | 'Neutral' | 'Negative'} sentiment - Overall sentiment of the customer during the call.
 * @property {string[]} actionItems - List of action items for the sales team.
 * @property {string[]} customerObjections - Key objections or concerns raised by the customer.
 * @property {string} nextSteps - Agreed-upon or suggested next steps.
 * @property {string[]} productsMentioned - Products or services discussed.
 * @property {number} talkToListenRatio - Estimated ratio of sales rep talking vs. listening.
 */
export interface CallAnalysis {
    summary: string;
    sentiment: 'Positive' | 'Neutral' | 'Negative';
    actionItems: string[];
    customerObjections: string[];
    nextSteps: string;
    productsMentioned: string[];
    talkToListenRatio: number;
}

/**
 * @typedef {Object} ImageAnalysis
 * @property {string} description - A detailed description of the image content.
 * @property {string} extractedText - Any text found within the image.
 * @property {string[]} keyElements - Identified key objects, concepts, or data points in the image.
 * @property {string} contextualSummary - A summary of the image's relevance to a sales context.
 */
export interface ImageAnalysis {
    description: string;
    extractedText: string;
    keyElements: string[];
    contextualSummary: string;
}

/**
 * @typedef {Object} QuoteComparison
 * @property {string} competitorName - The name of the competitor.
 * @property {number} totalPrice - The total price quoted by the competitor.
 * @property {string[]} lineItems - A list of line items from the quote.
 * @property {string[]} advantagesOfOurProduct - Key advantages of our product over the competitor's offering.
 * @property {string[]} potentialDisadvantages - Potential areas where the competitor's quote might seem better.
 * @property {string[]} suggestedTalkingPoints - Talking points for the sales rep to counter the quote.
 */
export interface QuoteComparison {
    competitorName: string;
    totalPrice: number;
    lineItems: string[];
    advantagesOfOurProduct: string[];
    potentialDisadvantages: string[];
    suggestedTalkingPoints: string[];
}

// --- Helper Functions ---

/**
 * Converts a File object to a GoogleGenerativeAI.Part object.
 * This is necessary for sending image data to the Gemini API.
 * @param {File} file - The file to convert.
 * @returns {Promise<Part>} A promise that resolves to a Part object.
 */
async function fileToGenerativePart(file: File): Promise<Part> {
    const base64EncodedDataPromise = new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result.split(',')[1]);
            } else {
                reject(new Error("Failed to read file as data URL."));
            }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
    });
    return {
        inlineData: {
            data: await base64EncodedDataPromise,
            mimeType: file.type,
        },
    };
}

/**
 * A robust JSON parser that handles markdown code blocks and other AI response quirks.
 * @param {string} text - The raw text response from the AI.
 * @returns {T | null} The parsed JSON object or null if parsing fails.
 */
function parseJsonResponse<T>(text: string): T | null {
    try {
        // Attempt to find a JSON block within markdown ```json ... ```
        const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
        if (jsonMatch && jsonMatch[1]) {
            return JSON.parse(jsonMatch[1]) as T;
        }
        // Fallback to parsing the whole string if no markdown block is found
        return JSON.parse(text) as T;
    } catch (error) {
        console.error("Failed to parse AI JSON response:", error);
        console.error("Raw AI response:", text);
        return null;
    }
}


// --- Multimodal Analysis Service ---

export const MultimodalAnalysisService = {

    /**
     * Checks if the service is available (i.e., if the API key is configured).
     * @returns {boolean} True if the service can be used.
     */
    isAvailable(): boolean {
        return !!API_KEY && !!model;
    },

    /**
     * Analyzes a call transcript to provide a structured summary and insights.
     * @param {string} transcript - The text transcript of a sales call.
     * @param {SalesDealExtended} dealContext - The context of the deal this call relates to.
     * @returns {Promise<CallAnalysis | null>} A promise resolving to the call analysis or null on failure.
     */
    async analyzeCallTranscript(transcript: string, dealContext: SalesDealExtended): Promise<CallAnalysis | null> {
        if (!this.isAvailable()) return null;

        const prompt = `
            Analyze the following sales call transcript for the deal named "${dealContext.name}" with "${dealContext.company}".
            The current deal stage is "${dealContext.stage}" and the value is $${dealContext.value}.
            
            Transcript:
            ---
            ${transcript}
            ---

            Provide a structured analysis in JSON format. The JSON object should have the following keys:
            - "summary": A concise summary of the call.
            - "sentiment": The customer's overall sentiment ('Positive', 'Neutral', 'Negative').
            - "actionItems": An array of strings, each being a clear action item for the sales team.
            - "customerObjections": An array of strings detailing any customer objections or concerns.
            - "nextSteps": A string describing the agreed-upon next steps.
            - "productsMentioned": An array of product names or services discussed.
            - "talkToListenRatio": A float representing the estimated ratio of sales rep talking vs. listening (e.g., 0.6 for 60% talking). Assume 'Rep:' is the sales rep.

            Respond ONLY with the JSON object.
        `;

        try {
            const result = await model.generateContent(prompt);
            const responseText = result.response.text();
            return parseJsonResponse<CallAnalysis>(responseText);
        } catch (error) {
            console.error("Error analyzing call transcript:", error);
            return null;
        }
    },

    /**
     * Analyzes an image with a specific text prompt to extract information.
     * @param {File} imageFile - The image to be analyzed.
     * @param {string} promptText - The prompt guiding the analysis.
     * @param {SalesDealExtended} dealContext - The context of the deal for better analysis.
     * @returns {Promise<ImageAnalysis | null>} A promise resolving to the image analysis or null on failure.
     */
    async analyzeImageWithPrompt(imageFile: File, promptText: string, dealContext: SalesDealExtended): Promise<ImageAnalysis | null> {
        if (!this.isAvailable()) return null;

        const imagePart = await fileToGenerativePart(imageFile);
        const fullPrompt = [
            `You are a sales assistant analyzing an image related to the deal "${dealContext.name}".`,
            `User's request: "${promptText}"`,
            `Analyze the attached image and respond in a structured JSON format with the following keys:
             - "description": A detailed description of what is in the image.
             - "extractedText": Any text found in the image, transcribed verbatim.
             - "keyElements": An array of strings identifying key objects, data points, or concepts.
             - "contextualSummary": A summary explaining the image's significance for the sales deal.`,
            imagePart,
        ];

        try {
            const result = await model.generateContent({ contents: [{ role: "user", parts: fullPrompt }] });
            const responseText = result.response.text();
            return parseJsonResponse<ImageAnalysis>(responseText);
        } catch (error) {
            console.error("Error analyzing image:", error);
            return null;
        }
    },

    /**
     * Specifically analyzes an image of a competitor's quote.
     * @param {File} quoteImage - The image file of the competitor's quote.
     * @param {SalesDealExtended} dealContext - The context of our deal.
     * @returns {Promise<QuoteComparison | null>} A promise resolving to a structured comparison of the quote or null on failure.
     */
    async analyzeCompetitorQuote(quoteImage: File, dealContext: SalesDealExtended): Promise<QuoteComparison | null> {
        if (!this.isAvailable()) return null;
        
        const imagePart = await fileToGenerativePart(quoteImage);
        const prompt = `
            Analyze the attached image, which is a competitor's quote for our deal "${dealContext.name}".
            Our deal involves these products/services: ${dealContext.productsServices.join(', ')}.
            
            Extract the following information and structure it as a JSON object:
            - "competitorName": The name of the competitor company.
            - "totalPrice": The final total price as a number.
            - "lineItems": An array of strings for each line item and its price.
            - "advantagesOfOurProduct": An array of strings listing key advantages our offering has over this quote.
            - "potentialDisadvantages": An array of strings listing areas where our offering might be perceived as weaker (e.g., higher price, missing feature).
            - "suggestedTalkingPoints": An array of strings with specific talking points for the sales rep to address this quote with the customer.

            Respond ONLY with the JSON object.
        `;

        try {
            const result = await model.generateContent({ contents: [{ role: "user", parts: [prompt, imagePart] }] });
            const responseText = result.response.text();
            return parseJsonResponse<QuoteComparison>(responseText);
        } catch (error) {
            console.error("Error analyzing competitor quote:", error);
            return null;
        }
    },

    /**
     * Generates a draft for a follow-up email based on an image (e.g., whiteboard notes) and deal context.
     * @param {File} contextImage - The image providing context for the email (e.g., whiteboard from a meeting).
     * @param {SalesDealExtended} dealContext - The context of the deal.
     * @param {string} recipientName - The name of the primary recipient.
     * @returns {Promise<{ subject: string; body: string } | null>} A promise resolving to the email subject and body or null on failure.
     */
    async generateEmailFromImageContext(contextImage: File, dealContext: SalesDealExtended, recipientName: string): Promise<{ subject: string; body: string } | null> {
        if (!this.isAvailable()) return null;
        
        const imagePart = await fileToGenerativePart(contextImage);
        const prompt = `
            You are a sales assistant. Draft a professional follow-up email to "${recipientName}" from "${dealContext.company}".
            The email should summarize the key points captured in the attached image of our meeting's whiteboard notes.
            
            The goal is to confirm understanding and outline the next steps for the deal: "${dealContext.name}".
            
            Structure your response as a JSON object with two keys: "subject" and "body".
            The email body should be well-formatted (e.g., using \\n for new lines).

            Respond ONLY with the JSON object.
        `;

        try {
            const result = await model.generateContent({ contents: [{ role: "user", parts: [prompt, imagePart] }] });
            const responseText = result.response.text();
            return parseJsonResponse<{ subject: string; body: string }>(responseText);
        } catch (error) {
            console.error("Error generating email from image context:", error);
            return null;
        }
    },

    /**
     * Generates a short, engaging description for a product based on an image.
     * @param {File} productImage - An image of the product.
     * @param {string} productName - The name of the product.
     * @param {string} targetAudience - The target audience for the description.
     * @returns {Promise<string | null>} A promise resolving to the product description text or null on failure.
     */
    async generateProductDescriptionFromImage(productImage: File, productName: string, targetAudience: string): Promise<string | null> {
        if (!this.isAvailable()) return null;
        
        const imagePart = await fileToGenerativePart(productImage);
        const prompt = `
            Based on the provided image, write a compelling and concise (2-3 sentences) product description for "${productName}".
            The description should be tailored for a "${targetAudience}" audience.
            Focus on the visual features and translate them into benefits.
            
            Respond only with the text of the description.
        `;

        try {
            const result = await model.generateContent({ contents: [{ role: "user", parts: [prompt, imagePart] }] });
            return result.response.text();
        } catch (error) {
            console.error("Error generating product description from image:", error);
            return null;
        }
    }
};

export default MultimodalAnalysisService;
```