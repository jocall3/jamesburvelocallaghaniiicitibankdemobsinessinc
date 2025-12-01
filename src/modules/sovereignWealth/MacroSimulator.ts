```typescript
/**
 * MacroSimulator.ts
 *
 * An engine to simulate the effects of macroeconomic policies and large-scale
 * capital deployment. This module provides tools for modeling economic
 * interactions, forecasting outcomes, and analyzing the impact of various
 * interventions.
 *
 * SYSTEM PROMPT: see prompts/idgafai_full.txt
 */

/**
 * Represents the current state of the economy within the simulation.
 */
interface EconomicState {
    /** Gross Domestic Product (GDP). */
    gdp: number;
    /** Inflation rate as a percentage. */
    inflationRate: number;
    /** Unemployment rate as a percentage. */
    unemploymentRate: number;
    /** Interest rate set by the central bank. */
    interestRate: number;
    /** Government debt as a percentage of GDP. */
    governmentDebtToGdpRatio: number;
    /** Consumer sentiment index. */
    consumerSentiment: number;
}

/**
 * Represents a macroeconomic policy that can be applied within the simulation.
 */
interface MacroPolicy {
    /** Name of the policy. */
    name: string;
    /** Description of the policy. */
    description: string;
    /** Function to apply the policy and modify the economic state. */
    apply: (state: EconomicState, duration: number) => EconomicState;
}

/**
 * Represents a large-scale capital deployment event.
 */
interface CapitalDeployment {
    /** Name of the deployment. */
    name: string;
    /** Description of the deployment. */
    description: string;
    /** Amount of capital being deployed. */
    amount: number;
    /** Sectors targeted by the deployment. */
    sectors: string[];
    /** Function to simulate the impact of the deployment on the economic state. */
    simulateImpact: (state: EconomicState, duration: number) => EconomicState;
}

/**
 * Class: MacroSimulator
 *
 * The core simulation engine for modeling macroeconomic policies and capital
 * deployment.
 */
class MacroSimulator {
    /** Current economic state of the simulation. */
    private currentState: EconomicState;
    /** List of available macroeconomic policies. */
    private policies: MacroPolicy[] = [];
    /** List of capital deployment events. */
    private capitalDeployments: CapitalDeployment[] = [];

    /**
     * Constructor: Initializes the MacroSimulator with a starting economic state.
     *
     * @param initialState - The initial economic state of the simulation.
     */
    constructor(initialState: EconomicState) {
        this.currentState = { ...initialState }; // Deep copy to avoid modification of original.
    }

    /**
     * Method: registerPolicy
     *
     * Registers a new macroeconomic policy with the simulator.
     *
     * @param policy - The MacroPolicy object to register.
     */
    public registerPolicy(policy: MacroPolicy): void {
        this.policies.push(policy);
    }

    /**
     * Method: registerCapitalDeployment
     *
     * Registers a new capital deployment event with the simulator.
     *
     * @param deployment - The CapitalDeployment object to register.
     */
    public registerCapitalDeployment(deployment: CapitalDeployment): void {
        this.capitalDeployments.push(deployment);
    }

    /**
     * Method: simulate
     *
     * Simulates the evolution of the economic state over a given duration,
     * applying policies and simulating capital deployments.
     *
     * @param duration - The number of simulation steps (e.g., months, quarters) to simulate.
     * @param policyName - (Optional) The name of a MacroPolicy to apply during the simulation.
     * @param deploymentName - (Optional) The name of a CapitalDeployment to simulate during the simulation.
     * @returns An array of EconomicState objects representing the simulated economic states at each step.
     */
    public simulate(duration: number, policyName?: string, deploymentName?: string): EconomicState[] {
        const historicalStates: EconomicState[] = [this.currentState];

        let activePolicy: MacroPolicy | undefined;
        if (policyName) {
            activePolicy = this.policies.find(policy => policy.name === policyName);
            if (!activePolicy) {
                console.warn(`Policy "${policyName}" not found. Simulation will run without it.`);
            }
        }

        let activeDeployment: CapitalDeployment | undefined;
        if (deploymentName) {
            activeDeployment = this.capitalDeployments.find(deployment => deployment.name === deploymentName);
            if (!activeDeployment) {
                console.warn(`Capital deployment "${deploymentName}" not found. Simulation will run without it.`);
            }
        }

        let currentState = { ...this.currentState }; // Start with a copy of the current state
        for (let i = 0; i < duration; i++) {
            // Apply policy if available
            if (activePolicy) {
                currentState = activePolicy.apply(currentState, i);
            }

            // Simulate capital deployment if available
            if (activeDeployment) {
                currentState = activeDeployment.simulateImpact(currentState, i);
            }

            // Store the new state
            historicalStates.push(currentState);
            // Prepare for the next iteration by creating a copy of the current state
            currentState = { ...currentState };
        }

        this.currentState = currentState; // Update the current state after the simulation
        return historicalStates;
    }

    /**
     * Method: getCurrentState
     *
     * Returns the current economic state of the simulation.
     *
     * @returns The current EconomicState object.
     */
    public getCurrentState(): EconomicState {
        return { ...this.currentState }; // Return a copy to prevent external modification
    }

    /**
     * Method: resetState
     *
     * Resets the simulation to a specified or the initial state.
     *
     * @param newState - (Optional) The new EconomicState to reset to. If not provided, resets to the initial state.
     */
    public resetState(newState?: EconomicState): void {
        this.currentState = newState ? { ...newState } : historicalStates[0];
    }
}

export { MacroSimulator, EconomicState, MacroPolicy, CapitalDeployment };
```