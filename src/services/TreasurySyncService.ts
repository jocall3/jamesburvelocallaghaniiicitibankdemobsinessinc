import { GoogleGenAI } from "@google/genai";
import type { SalesDealExtended } from '../../types'; // Assuming SalesDealExtended is defined in types
import { format, parseISO, addMonths, subMonths } from 'date-fns';

// Mock data or actual data fetching logic would go here.
// For demonstration, we'll use a placeholder function.
// In a real application, this would fetch data from your sales CRM or database.
const fetchSalesPipelineData = async (): Promise<SalesDealExtended[]> => {
    console.log("Fetching sales pipeline data...");
    // Replace with actual API call or data retrieval
    // Simulate a network delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // --- Mock Data Generation (similar to what might be in a mock data file) ---
    const MOCK_SALES_DEALS: SalesDealExtended[] = Array.from({ length: 50 }, (_, i) => ({
        id: `deal-${i + 1}-${Math.random().toString(36).substr(2, 9)}`,
        name: `Project ${i + 1} - ${['Tech Solution', 'Service Package', 'Hardware Bundle'][i % 3]}`,
        value: Math.floor(Math.random() * (100000 - 5000) + 5000),
        stage: ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'][Math.floor(Math.random() * 6)],
        status: 'Open',
        company: `Client Company ${i + 1}`,
        industry: ['Technology', 'Finance', 'Healthcare', 'Manufacturing'][i % 4],
        ownerId: `user-${Math.floor(Math.random() * 5) + 1}`,
        createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000), // Up to 1 year ago
        expectedCloseDate: new Date(Date.now() + Math.random() * 180 * 24 * 60 * 60 * 1000), // Up to 6 months in future
        leadSource: ['Website', 'Referral', 'Cold Call', 'Event'][i % 4],
        productsServices: ['Cloud Hosting', 'Custom Software Development', 'Data Analytics Platform'].slice(0, Math.floor(Math.random() * 3) + 1),
        contacts: [{ id: `con-${i + 1}`, name: `Contact ${i + 1}`, email: `contact${i + 1}@client.com`, phone: `555-01${i}`, title: 'Manager', company: `Client Company ${i + 1}` }],
        activityLog: [], // Simplified for this service
        lossReason: Math.random() > 0.7 ? ['Budget', 'Competitor', 'No Decision'][(i % 3)] : undefined,
        probability: Math.floor(Math.random() * 90) + 5,
        nextSteps: 'Follow up on proposal',
        aiProbability: Math.random() > 0.5 ? Math.floor(Math.random() * 100) : null,
        aiRiskAssessment: Math.random() > 0.6 ? ['Low', 'Medium', 'High'][(i % 3)] : 'Low',
        aiSuggestedActions: ['Schedule demo'],
        forecastCategory: Math.floor(Math.random() * 5) + 1,
    }));

    // Simulate 'Closed Won' status and update other fields accordingly
    mockDeals.forEach(deal => {
        if (Math.random() < 0.3) { // 30% chance to be closed won
            deal.stage = 'Closed Won';
            deal.status = 'Closed Won';
            deal.probability = 100;
            deal.expectedCloseDate = new Date(deal.createdAt.getTime() + Math.random() * 90 * 24 * 60 * 60 * 1000); // Close date within 90 days of creation
        } else if (Math.random() < 0.15) { // 15% chance to be closed lost (after won check)
            deal.stage = 'Closed Lost';
            deal.status = 'Closed Lost';
            deal.probability = 0;
            deal.lossReason = ['Budget', 'Competitor', 'No Decision'][(Math.floor(Math.random() * 3))];
        } else {
            deal.status = 'Open';
            deal.probability = Math.floor(Math.random() * 80) + 5; // 5-85% for open deals
        }
    });
    console.log(`Generated ${mockDeals.length} mock sales deals.`);
    return mockDeals;
};

// Placeholder for treasury forecast data structure
interface TreasuryForecastEntry {
    month: string; // e.g., "2023-10"
    expectedRevenue: number;
    dealsIncluded: number;
    forecastedCashFlow: number;
}

const fetchTreasuryForecast = async (): Promise<TreasuryForecastEntry[]> => {
    console.log("Fetching current treasury forecast...");
    await new Promise(resolve => setTimeout(resolve, 1000));
    const forecasts: TreasuryForecastEntry[] = [];
    const today = new Date();
    for (let i = 0; i < 12; i++) { // Forecast for next 12 months
        const month = format(addMonths(today, i), 'yyyy-MM');
        forecasts.push({
            month: month,
            expectedRevenue: 0, // Will be updated by sync
            dealsIncluded: 0,
            forecastedCashFlow: 0, // Placeholder, actual calculation depends on cash flow model
        });
    }
    console.log(`Fetched treasury forecast structure for ${forecasts.length} months.`);
    return forecasts;
};

const updateTreasuryForecast = async (updatedForecast: TreasuryForecastEntry[]): Promise<void> => {
    console.log("Updating treasury forecast...");
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`Updated forecast with ${updatedForecast.length} entries.`);
    // In a real app, this would be a PUT/POST request to the treasury system API.
    console.log("Treasury forecast update simulation complete.");
};

const getAIRevenueProjection = async (deal: SalesDealExtended): Promise<number> => {
    console.log(`Generating AI revenue projection for deal: ${deal.id}`);
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simulate AI projection based on deal value and probability
    const baseValue = deal.value;
    const probabilityFactor = (deal.aiProbability || deal.probability || 50) / 100; // Use AI probability if available, else manual
    const projectedValue = baseValue * probabilityFactor * (deal.status === 'Closed Won' ? 1 : 0.95); // Slightly lower projection for open deals

    // Add some randomness
    const randomFactor = 0.9 + Math.random() * 0.2; // +/- 10%
    const finalProjection = projectedValue * randomFactor;

    console.log(`AI projection for ${deal.name}: $${finalProjection.toFixed(2)}`);
    return Math.max(0, finalProjection); // Ensure non-negative
};

/**
 * Syncs sales pipeline data to update the treasury forecast.
 * This function runs periodically (e.g., via a cron job or scheduled task).
 */
export const syncSalesToTreasury = async (): Promise<void> => {
    console.log("Starting Treasury Sync Service...");

    try {
        // 1. Fetch current sales pipeline data (deals expected to close in the forecast period)
        const allSalesDeals = await fetchSalesPipelineData();
        const today = new Date();
        const forecastEndDate = addMonths(today, 12); // Forecast for the next 12 months

        const relevantDeals = allSalesDeals.filter(deal =>
            deal.status === 'Open' && // Only consider open deals
            deal.expectedCloseDate &&
            deal.expectedCloseDate >= today &&
            deal.expectedCloseDate <= forecastEndDate
        );
        console.log(`Found ${relevantDeals.length} relevant open deals closing within the next 12 months.`);

        // 2. Fetch current treasury forecast
        const currentForecast = await fetchTreasuryForecast();

        // 3. Process deals and update forecast
        const forecastMap = new Map<string, TreasuryForecastEntry>(
            currentForecast.map(entry => [entry.month, { ...entry }])
        );

        for (const deal of relevantDeals) {
            if (deal.expectedCloseDate) {
                const closeMonth = format(deal.expectedCloseDate, 'yyyy-MM');
                if (forecastMap.has(closeMonth)) {
                    const forecastEntry = forecastMap.get(closeMonth)!;
                    const aiProjectedValue = await getAIRevenueProjection(deal);

                    forecastEntry.expectedRevenue += aiProjectedValue;
                    forecastEntry.dealsIncluded++;
                    // Basic cash flow projection: assume 80% of revenue comes in as cash flow for simplicity
                    forecastEntry.forecastedCashFlow += aiProjectedValue * 0.8;
                    forecastMap.set(closeMonth, forecastEntry);
                }
            }
        }

        // Convert back to array for updating
        const updatedForecast = Array.from(forecastMap.values());

        // 4. Update treasury forecast system
        await updateTreasuryForecast(updatedForecast);

        console.log("Treasury Sync Service completed successfully.");
        console.log("Updated Forecast Summary:", updatedForecast.slice(0, 3).map(f => `${f.month}: Rev=$${f.expectedRevenue.toFixed(0)}, Deals=${f.dealsIncluded}, CashFlow=$${f.forecastedCashFlow.toFixed(0)}`));

    } catch (error) {
        console.error("Treasury Sync Service failed:", error);
        // Optionally send an alert or log the error more formally
    }
};

// Example of how this might be called (e.g., in a background job scheduler)
// If running in a Node.js environment:
// import cron from 'node-cron';
// cron.schedule('0 0 * * *', () => { // Run daily at midnight
//     syncSalesToTreasury();
// });

// Or for demonstration purposes, call it directly:
// syncSalesToTreasury();

// Make sure to configure the Google Gen AI API key securely, e.g., via environment variables
// Make sure to run this file in an environment where Node.js and the Google Gen AI library are installed.
// Example API Key setup (in .env file):
// NEXT_PUBLIC_GOOGLE_GEMINI_API_KEY=YOUR_API_KEY_HERE
// For server-side usage, you might not need NEXT_PUBLIC prefix depending on your setup.
// Ensure the API key has the necessary permissions for generative models.
if (process.env.NEXT_PUBLIC_GOOGLE_GEMINI_API_KEY) {
    console.log("Google GenAI API key found. Sync service can proceed.");
} else {
    console.warn("Google GenAI API key not found. AI revenue projection will not work.");
}
```