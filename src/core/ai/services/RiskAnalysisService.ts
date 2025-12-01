```typescript
import {
    PaymentOrder,
    Counterparty,
    ExternalAccount,
    InternalAccount,
    Address
} from '../models/ModernTreasuryModels';

// --- MOCK DATA PROVIDERS ---
// In a real application, these would be separate services, potentially calling external APIs.

/**
 * Mock provider for checking against sanctions lists.
 */
class SanctionsListProvider {
    private sanctionedCountries: Set<string>;

    constructor() {
        // Example list of high-risk or sanctioned countries (ISO 3166-1 alpha-2)
        this.sanctionedCountries = new Set(['IR', 'KP', 'SY', 'CU', 'VE']);
    }

    public isCountrySanctioned(countryCode: string | null | undefined): boolean {
        if (!countryCode) {
            return false;
        }
        return this.sanctionedCountries.has(countryCode.toUpperCase());
    }
}

/**
 * Mock provider for market data like currency volatility.
 */
class MarketDataProvider {
    private currencyVolatilityIndex: Map<string, number>; // Score 0-100

    constructor() {
        // Example volatility scores for currencies
        this.currencyVolatilityIndex = new Map([
            ['USD', 5],
            ['EUR', 8],
            ['GBP', 12],
            ['JPY', 10],
            ['CAD', 7],
            ['AUD', 11],
            ['CHF', 6],
            ['BTC', 85], // Cryptocurrencies are highly volatile
            ['VEF', 95], // Highly unstable currencies
            ['TRY', 70],
        ]);
    }

    /**
     * Gets a volatility score for a given currency.
     * @param currency The ISO currency code.
     * @returns A volatility score from 0 to 100. Defaults to a medium score if unknown.
     */
    public getCurrencyVolatility(currency: string | null | undefined): number {
        if (!currency) {
            return 30; // Default medium-low risk for unknown currency
        }
        return this.currencyVolatilityIndex.get(currency.toUpperCase()) || 30;
    }
}


// --- SERVICE INTERFACES ---

export interface RiskFactor {
    type: 'Geopolitical' | 'Market' | 'Counterparty' | 'Transaction';
    score: number; // A score from 0 (low risk) to 100 (high risk)
    level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    reason: string;
}

export interface RiskReport {
    overallScore: number;
    overallLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    factors: RiskFactor[];
    recommendedAction: 'APPROVE' | 'REVIEW' | 'REJECT';
    analysisTimestamp: string;
}


// --- RISK ANALYSIS SERVICE ---

/**
 * Analyzes geopolitical and market risk factors for financial transactions.
 * This service uses AI-driven heuristics and data providers to assess risk.
 */
export class RiskAnalysisService {
    private readonly sanctionsProvider: SanctionsListProvider;
    private readonly marketDataProvider: MarketDataProvider;

    // Risk scoring thresholds
    private static readonly AMOUNT_MEDIUM_RISK = 1000000; // e.g., $10,000.00
    private static readonly AMOUNT_HIGH_RISK = 10000000; // e.g., $100,000.00
    private static readonly SUSPICIOUS_KEYWORDS = ['sanction', 'iran', 'cuba', 'secret', 'undisclosed', 'offshore'];

    constructor() {
        this.sanctionsProvider = new SanctionsListProvider();
        this.marketDataProvider = new MarketDataProvider();
    }

    /**
     * Performs a comprehensive risk analysis on a given Payment Order.
     * @param paymentOrder The PaymentOrder object to analyze.
     * @param receivingAccount The external account of the counterparty.
     * @returns A promise that resolves to a detailed RiskReport.
     */
    public async analyzePaymentOrderRisk(
        paymentOrder: PaymentOrder,
        receivingAccount: ExternalAccount,
    ): Promise<RiskReport> {
        const factors: RiskFactor[] = [];

        factors.push(this.analyzeGeopoliticalRisk(receivingAccount?.party_address));
        factors.push(this.analyzeMarketRisk(paymentOrder));
        factors.push(this.analyzeCounterpartyRisk(receivingAccount));
        factors.push(this.analyzeTransactionDetails(paymentOrder));

        const overallScore = this.calculateOverallScore(factors);
        const overallLevel = this.determineRiskLevel(overallScore);
        const recommendedAction = this.recommendAction(overallLevel);

        return {
            overallScore,
            overallLevel,
            factors,
            recommendedAction,
            analysisTimestamp: new Date().toISOString(),
        };
    }

    private analyzeGeopoliticalRisk(partyAddress: Address | null): RiskFactor {
        const country = partyAddress?.country;

        if (this.sanctionsProvider.isCountrySanctioned(country)) {
            return this.createRiskFactor(
                'Geopolitical',
                95,
                `Transaction involves a sanctioned country: ${country}.`
            );
        }

        if (!country) {
            return this.createRiskFactor(
                'Geopolitical',
                30,
                'Counterparty country is unknown, increasing ambiguity.'
            );
        }

        return this.createRiskFactor(
            'Geopolitical',
            5,
            `Transaction destination (${country}) is not on a sanctions list.`
        );
    }

    private analyzeMarketRisk(paymentOrder: PaymentOrder): RiskFactor {
        let score = 0;
        const reasons: string[] = [];

        // Analyze amount
        if (paymentOrder.amount > RiskAnalysisService.AMOUNT_HIGH_RISK) {
            score += 40;
            reasons.push(`High transaction amount (>${RiskAnalysisService.AMOUNT_HIGH_RISK / 100} ${paymentOrder.currency}).`);
        } else if (paymentOrder.amount > RiskAnalysisService.AMOUNT_MEDIUM_RISK) {
            score += 20;
            reasons.push(`Medium transaction amount (>${RiskAnalysisService.AMOUNT_MEDIUM_RISK / 100} ${paymentOrder.currency}).`);
        }

        // Analyze currency volatility
        const volatility = this.marketDataProvider.getCurrencyVolatility(paymentOrder.currency);
        if (volatility > 75) {
            score += 50;
            reasons.push(`Transaction involves a highly volatile currency (${paymentOrder.currency}).`);
        } else if (volatility > 40) {
            score += 25;
            reasons.push(`Transaction involves a moderately volatile currency (${paymentOrder.currency}).`);
        }

        score = Math.min(score, 100); // Cap score at 100
        const finalReason = reasons.length > 0 ? reasons.join(' ') : 'Transaction amount and currency are within normal risk parameters.';

        return this.createRiskFactor('Market', score, finalReason);
    }

    private analyzeCounterpartyRisk(receivingAccount: ExternalAccount): RiskFactor {
        if (!receivingAccount) {
            return this.createRiskFactor('Counterparty', 50, 'Receiving account information is missing.');
        }

        switch (receivingAccount.verification_status) {
            case 'verified':
                return this.createRiskFactor('Counterparty', 5, 'Counterparty account is verified.');
            case 'pending_verification':
                return this.createRiskFactor('Counterparty', 40, 'Counterparty account verification is pending.');
            case 'unverified':
            default:
                return this.createRiskFactor('Counterparty', 75, 'Counterparty account is unverified.');
        }
    }

    private analyzeTransactionDetails(paymentOrder: PaymentOrder): RiskFactor {
        const textToAnalyze = `${paymentOrder.description || ''} ${paymentOrder.purpose || ''} ${paymentOrder.remittance_information || ''}`.toLowerCase();

        for (const keyword of RiskAnalysisService.SUSPICIOUS_KEYWORDS) {
            if (textToAnalyze.includes(keyword)) {
                return this.createRiskFactor(
                    'Transaction',
                    85,
                    `Suspicious keyword "${keyword}" found in transaction details.`
                );
            }
        }
        return this.createRiskFactor(
            'Transaction',
            0,
            'No suspicious keywords found in transaction details.'
        );
    }

    private calculateOverallScore(factors: RiskFactor[]): number {
        if (factors.length === 0) {
            return 0;
        }
        // Use the highest individual factor score as the baseline, then average the rest
        const maxScore = Math.max(...factors.map(f => f.score));
        const avgScore = factors.reduce((sum, f) => sum + f.score, 0) / factors.length;

        // Weighted average: 70% max score, 30% average score
        const overallScore = Math.round(maxScore * 0.7 + avgScore * 0.3);

        return Math.min(overallScore, 100);
    }

    private determineRiskLevel(score: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
        if (score >= 90) return 'CRITICAL';
        if (score >= 70) return 'HIGH';
        if (score >= 40) return 'MEDIUM';
        return 'LOW';
    }
    
    private createRiskFactor(type: RiskFactor['type'], score: number, reason: string): RiskFactor {
        return {
            type,
            score,
            level: this.determineRiskLevel(score),
            reason
        };
    }

    private recommendAction(level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'): 'APPROVE' | 'REVIEW' | 'REJECT' {
        switch (level) {
            case 'LOW':
                return 'APPROVE';
            case 'MEDIUM':
                return 'REVIEW';
            case 'HIGH':
                return 'REVIEW';
            case 'CRITICAL':
                return 'REJECT';
        }
    }
}
```