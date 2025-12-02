```typescript
import { addDays, differenceInDays, parseISO } from 'date-fns';

// --- Type Definitions (from project context) ---
// These types are assumed to be imported from a central types file,
// but are defined here for completeness of this single file.

/**
 * Represents an entry in a deal's activity log.
 */
export type ActivityLogEntry = {
    id: string;
    type: 'call' | 'email' | 'meeting' | 'note' | 'task' | 'stage_change';
    description: string;
    timestamp: Date;
    createdBy: string;
};

/**
 * Represents a single sales deal with extended properties for detailed analysis and simulation.
 */
export type SalesDealExtended = {
    id: string;
    name: string;
    value: number;
    stage: 'Prospecting' | 'Qualification' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
    status: 'Open' | 'Closed Won' | 'Closed Lost';
    company: string;
    ownerId: string;
    createdAt: Date;
    expectedCloseDate: Date;
    activityLog: ActivityLogEntry[];
    [key: string]: any; // Allow other properties from the project context
};

/**
 * Represents a member of the sales team.
 */
export type SalesTeamMember = {
    id: string;
    name: string;
    role: string;
    // Capacity could be a useful metric for simulation
    dealCapacity?: number;
};

// --- Simulation-Specific Types ---

/**
 * Defines the probabilities of a deal moving from one stage to another.
 * The keys are the 'from' stages. The values are objects where keys are 'to' stages
 * and values are the probabilities (0 to 1). The sum of probabilities for a given
 * 'from' stage should ideally be <= 1.
 */
export type DealProgressionMatrix = {
    [fromStage in SalesDealExtended['stage']]?: {
        [toStage in SalesDealExtended['stage']]?: number;
    };
};

/**
 * Holds the core parameters that drive the simulation's "physics".
 * These can be derived from historical data or set manually.
 */
export interface SimulationParameters {
    newLeadsPerMonth: number;
    averageNewDealValue: number;
    dealValueStandardDeviation: number;
    stageProgressionMatrix: DealProgressionMatrix;
    averageTimeInStage: {
        [stage in SalesDealExtended['stage']]?: number; // in days
    };
    salesTeam: SalesTeamMember[];
}

/**
 * A Scenario is a function that modifies the simulation parameters to test a hypothesis.
 * @param baseParams The original simulation parameters.
 * @returns The modified parameters for the scenario.
 */
export type Scenario = (baseParams: SimulationParameters) => SimulationParameters;

/**
 * The final state of a deal at the end of a simulation run.
 */
type SimulatedDeal = SalesDealExtended & {
    simulationEndDate?: Date;
    simulationEndStatus: SalesDealExtended['status'];
};

/**
 * The output of a single simulation run.
 */
export interface SimulationResult {
    scenarioName: string;
    simulationDays: number;
    endState: {
        deals: SimulatedDeal[];
        teamMembers: SalesTeamMember[];
    };
    metrics: {
        totalRevenue: number;
        dealsWon: number;
        dealsLost: number;
        newDealsCreated: number;
        finalOpenPipelineValue: number;
        averageSalesCycleDays: number;
        winRate: number; // percentage
    };
    metricsDelta: { // Comparison to initial state projection
        revenueChange: number;
        winRateChange: number;
    };
}

/**
 * The output of comparing multiple scenarios.
 */
export interface ScenarioComparisonResult {
    simulationDays: number;
    baseline: SimulationResult;
    scenarios: SimulationResult[];
}

/**
 * Core class for running predictive "what-if" scenarios on sales strategies.
 * It creates a "digital twin" of the sales pipeline and simulates future outcomes
 * based on configurable parameters and defined scenarios.
 */
export class DigitalTwinEnvironment {
    private readonly initialDeals: SalesDealExtended[];
    private readonly baselineParameters: SimulationParameters;

    /**
     * Initializes the Digital Twin Environment.
     * @param initialDeals The current list of all sales deals.
     * @param teamMembers The current list of sales team members.
     * @param manualParameters Optional parameters to override history-derived values.
     */
    constructor(
        initialDeals: SalesDealExtended[],
        teamMembers: SalesTeamMember[],
        manualParameters: Partial<SimulationParameters> = {}
    ) {
        if (!initialDeals || initialDeals.length === 0) {
            throw new Error("Cannot initialize DigitalTwinEnvironment with no initial deals.");
        }

        // Create a deep copy to prevent mutation of the original data and parse dates
        this.initialDeals = JSON.parse(JSON.stringify(initialDeals)).map((deal: any) => ({
            ...deal,
            createdAt: parseISO(deal.createdAt),
            expectedCloseDate: parseISO(deal.expectedCloseDate),
            activityLog: deal.activityLog.map((log: any) => ({
                ...log,
                timestamp: parseISO(log.timestamp)
            }))
        }));

        const derivedParameters = this.deriveParametersFromHistory(this.initialDeals, teamMembers);
        
        // Merge derived parameters with any manual overrides for a final baseline
        this.baselineParameters = {
            ...derivedParameters,
            ...manualParameters,
            averageTimeInStage: {
                ...derivedParameters.averageTimeInStage,
                ...manualParameters.averageTimeInStage,
            },
            stageProgressionMatrix: {
                ...derivedParameters.stageProgressionMatrix,
                ...manualParameters.stageProgressionMatrix,
            },
        };
    }

    /**
     * Analyzes historical deal data to create a baseline set of simulation parameters.
     * @param deals The historical deal data.
     * @param teamMembers The list of team members.
     * @returns A complete set of SimulationParameters.
     */
    private deriveParametersFromHistory(deals: SalesDealExtended[], teamMembers: SalesTeamMember[]): SimulationParameters {
        // NOTE: This is a simplified derivation. A real-world implementation would be
        // more statistically rigorous, handling outliers and sparse data.

        // 1. New Leads Per Month
        const firstDealDate = deals.reduce((earliest, deal) => 
            deal.createdAt < earliest ? deal.createdAt : earliest, new Date());
        const historyDays = differenceInDays(new Date(), firstDealDate);
        const historyMonths = Math.max(1, historyDays / 30.44); // Average days in a month
        const newLeadsPerMonth = deals.length / historyMonths;

        // 2. Average Deal Value & Standard Deviation
        const dealValues = deals.map(d => d.value);
        const averageNewDealValue = dealValues.reduce((sum, val) => sum + val, 0) / dealValues.length;
        const variance = dealValues.reduce((sum, val) => sum + Math.pow(val - averageNewDealValue, 2), 0) / dealValues.length;
        const dealValueStandardDeviation = Math.sqrt(variance);

        // 3. Stage Progression & Time in Stage (Complex part)
        // For this file, we'll use placeholder data. A full implementation would
        // parse activity logs to calculate these metrics accurately.
        const stageProgressionMatrix: DealProgressionMatrix = {
            'Prospecting': { 'Qualification': 0.7, 'Closed Lost': 0.3 },
            'Qualification': { 'Proposal': 0.6, 'Closed Lost': 0.4 },
            'Proposal': { 'Negotiation': 0.5, 'Closed Lost': 0.5 },
            'Negotiation': { 'Closed Won': 0.8, 'Closed Lost': 0.2 },
        };
        const averageTimeInStage = {
            'Prospecting': 20,
            'Qualification': 30,
            'Proposal': 25,
            'Negotiation': 15,
        };

        return {
            newLeadsPerMonth,
            averageNewDealValue,
            dealValueStandardDeviation,
            stageProgressionMatrix,
            averageTimeInStage,
            salesTeam: teamMembers,
        };
    }

    /**
     * Runs a single simulation based on a given scenario.
     * @param scenarioName A descriptive name for the scenario.
     * @param scenario A function that modifies the baseline parameters.
     * @param simulationDays The number of days into the future to simulate.
     * @returns A SimulationResult object with final metrics and state.
     */
    public runSimulation(scenarioName: string, scenario: Scenario, simulationDays: number): SimulationResult {
        // 1. Apply scenario to get the parameters for this run
        const simParams = scenario(JSON.parse(JSON.stringify(this.baselineParameters)));
        
        // 2. Initialize simulation state with a deep copy of deals
        let currentDeals: SalesDealExtended[] = JSON.parse(JSON.stringify(this.initialDeals)).map((deal: any) => ({
            ...deal,
            createdAt: parseISO(deal.createdAt),
            expectedCloseDate: parseISO(deal.expectedCloseDate),
            activityLog: deal.activityLog.map((log: any) => ({ ...log, timestamp: parseISO(log.timestamp) }))
        }));
        
        const simulationStartDate = new Date();
        let newDealsCreated = 0;

        // 3. Run the daily simulation loop
        for (let day = 1; day <= simulationDays; day++) {
            const currentDate = addDays(simulationStartDate, day);

            // A. Generate new leads for the day
            const dailyLeadProbability = simParams.newLeadsPerMonth / 30;
            if (Math.random() < dailyLeadProbability) {
                newDealsCreated++;
                const newDealValue = Math.max(0, simParams.averageNewDealValue + (Math.random() - 0.5) * 2 * simParams.dealValueStandardDeviation);
                const assignedOwner = simParams.salesTeam[Math.floor(Math.random() * simParams.salesTeam.length)];
                
                const newDeal: SalesDealExtended = {
                    id: `sim-deal-${Date.now()}-${Math.random()}`,
                    name: `Simulated Deal ${newDealsCreated}`,
                    value: newDealValue,
                    stage: 'Prospecting',
                    status: 'Open',
                    company: `SimCo ${newDealsCreated}`,
                    ownerId: assignedOwner.id,
                    createdAt: currentDate,
                    expectedCloseDate: addDays(currentDate, 90), // Default expected close
                    activityLog: [{
                        id: `sim-log-${Date.now()}`,
                        type: 'stage_change',
                        description: 'Deal created',
                        timestamp: currentDate,
                        createdBy: 'System'
                    }]
                };
                currentDeals.push(newDeal);
            }

            // B. Process progression for existing open deals
            currentDeals.forEach(deal => {
                if (deal.status !== 'Open') return;

                const lastStageChange = [...deal.activityLog].reverse().find(log => log.type === 'stage_change');
                const daysInStage = lastStageChange ? differenceInDays(currentDate, lastStageChange.timestamp) : 0;
                const avgTime = simParams.averageTimeInStage[deal.stage] || 30;
                
                // Simple probabilistic model: chance of transition increases as it nears the average time
                const dailyTransitionProb = 1 / Math.max(1, avgTime - daysInStage);

                if (Math.random() < dailyTransitionProb) {
                    const progressionOptions = simParams.stageProgressionMatrix[deal.stage];
                    if (!progressionOptions) return;

                    let randomRoll = Math.random();
                    let cumulativeProb = 0;

                    for (const [nextStage, prob] of Object.entries(progressionOptions)) {
                        cumulativeProb += prob;
                        if (randomRoll < cumulativeProb) {
                            // Transition the deal!
                            deal.stage = nextStage as SalesDealExtended['stage'];
                            deal.activityLog.push({
                                id: `sim-log-${Date.now()}-${Math.random()}`,
                                type: 'stage_change',
                                description: `Moved to ${nextStage}`,
                                timestamp: currentDate,
                                createdBy: 'System'
                            });

                            if (deal.stage === 'Closed Won' || deal.stage === 'Closed Lost') {
                                deal.status = deal.stage;
                            }
                            break; // Exit after one transition
                        }
                    }
                }
            });
        }
        
        // 4. Calculate final metrics
        const initialWonRevenue = this.initialDeals.filter(d=>d.status === 'Closed Won').reduce((sum,d)=>sum+d.value,0);
        const finalDealsWon = currentDeals.filter(d => d.status === 'Closed Won');
        const totalRevenue = finalDealsWon.reduce((sum, d) => sum + d.value, 0);
        const dealsLost = currentDeals.filter(d => d.status === 'Closed Lost').length;
        const finalOpenPipelineValue = currentDeals
            .filter(d => d.status === 'Open')
            .reduce((sum, d) => sum + d.value, 0);

        const salesCycleDurations = finalDealsWon.map(d => {
            const wonActivity = d.activityLog.find(log => log.description.includes('Won'));
            return wonActivity ? differenceInDays(wonActivity.timestamp, d.createdAt) : 0;
        }).filter(d => d > 0);
        
        const averageSalesCycleDays = salesCycleDurations.length > 0
            ? salesCycleDurations.reduce((sum, d) => sum + d, 0) / salesCycleDurations.length
            : 0;
        
        const totalClosedDeals = finalDealsWon.length + dealsLost;
        const winRate = totalClosedDeals > 0 ? (finalDealsWon.length / totalClosedDeals) * 100 : 0;
        
        // 5. Package and return results
        return {
            scenarioName,
            simulationDays,
            endState: {
                deals: currentDeals as SimulatedDeal[],
                teamMembers: simParams.salesTeam
            },
            metrics: {
                totalRevenue,
                dealsWon: finalDealsWon.length,
                dealsLost,
                newDealsCreated,
                finalOpenPipelineValue,
                averageSalesCycleDays,
                winRate
            },
            metricsDelta: {
                revenueChange: totalRevenue - initialWonRevenue,
                winRateChange: 0, // Meaningful delta requires a baseline projection
            }
        };
    }

    /**
     * A helper to run multiple scenarios and compare them against a baseline.
     * @param scenarios An array of named scenarios to run.
     * @param simulationDays The number of days to simulate for all scenarios.
     * @returns A comparison object with baseline and scenario results.
     */
    public compareScenarios(
        scenarios: { name: string, scenario: Scenario }[],
        simulationDays: number
    ): ScenarioComparisonResult {

        // The baseline scenario is "do nothing"
        const baselineScenario: Scenario = (params) => params;
        const baseline = this.runSimulation("Baseline (No Change)", baselineScenario, simulationDays);

        const scenarioResults = scenarios.map(s => this.runSimulation(s.name, s.scenario, simulationDays));

        return {
            simulationDays,
            baseline,
            scenarios: scenarioResults
        };
    }
}

// --- Example Pre-defined Scenarios ---

/**
 * Scenario: Hire two new junior sales reps.
 * This increases the sales team size but might slightly lower the average win rate initially.
 */
export const hireNewRepsScenario: Scenario = (params) => {
    const newParams = JSON.parse(JSON.stringify(params));
    
    // Add two new reps
    newParams.salesTeam.push(
        { id: 'sim-rep-1', name: 'Sim Rep A', role: 'Account Executive', dealCapacity: 20 },
        { id: 'sim-rep-2', name: 'Sim Rep B', role: 'Account Executive', dealCapacity: 20 }
    );
    
    // Assumption: New hires slightly reduce negotiation effectiveness for a period.
    // Decrease the win probability from Negotiation by 5% and re-distribute to loss.
    const negotiation = newParams.stageProgressionMatrix['Negotiation'];
    if (negotiation?.['Closed Won']) {
        const reduction = negotiation['Closed Won'] * 0.05;
        negotiation['Closed Won'] -= reduction;
        negotiation['Closed Lost'] = (negotiation['Closed Lost'] || 0) + reduction;
    }

    return newParams;
};

/**
 * Scenario: Invest in a new sales tool that speeds up proposal generation.
 * This reduces the average time spent in the 'Proposal' stage.
 */
export const newSalesToolScenario: Scenario = (params) => {
    const newParams = JSON.parse(JSON.stringify(params));
    
    // Reduce average time in Proposal stage by 40%
    if (newParams.averageTimeInStage['Proposal']) {
        newParams.averageTimeInStage['Proposal'] *= 0.6;
    }
    
    return newParams;
};


/**
 * Scenario: Increase marketing spend, resulting in more, slightly smaller leads.
 */
export const increaseMarketingSpendScenario: Scenario = (params) => {
    const newParams = JSON.parse(JSON.stringify(params));
    
    // Increase lead generation by 30%
    newParams.newLeadsPerMonth *= 1.3;
    
    // Assumption: Higher volume leads are slightly less qualified, reducing average value by 10%
    newParams.averageNewDealValue *= 0.9;
    
    return newParams;
};
```