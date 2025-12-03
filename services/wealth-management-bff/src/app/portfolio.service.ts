import { Injectable } from '@angular/core';
import { Observable, of, throwError, timer } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';

// --- DATA MODELS ---

/**
 * Represents a financial asset like a stock, bond, or ETF.
 */
export interface Asset {
  id: string; // Ticker symbol or unique identifier (e.g., 'AAPL', 'GOOGL')
  name: string; // Full name of the asset (e.g., 'Apple Inc.', 'Alphabet Inc.')
  type: 'STOCK' | 'BOND' | 'ETF' | 'MUTUAL_FUND' | 'CASH';
  currentPrice: number; // The latest market price of one unit of the asset.
  dayChange: number; // The change in price since the previous trading day's close.
  dayChangePercent: number; // The percentage change in price for the day.
}

/**
 * Represents a position in a specific asset within a portfolio.
 */
export interface Holding {
  asset: Asset;
  quantity: number; // Number of units of the asset owned.
  averageCostBasis: number; // The average price paid per unit.
  marketValue: number; // Total current value of the holding (quantity * currentPrice).
  totalGainLoss: number; // Total unrealized profit or loss.
  totalGainLossPercent: number; // Total unrealized profit or loss as a percentage.
  dayGainLoss: number; // The profit or loss for the current trading day.
}

/**
 * A high-level summary of the portfolio's performance and value.
 */
export interface PortfolioSummary {
  totalValue: number;
  dayChange: number;
  dayChangePercent: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
}

/**
 * Represents the breakdown of the portfolio by a specific category.
 */
export interface DiversificationMetric {
  category: string; // e.g., 'STOCK', 'BOND'
  value: number; // Market value for this category
  percentage: number; // Percentage of the total portfolio value
}

/**
 * Contains different views of the portfolio's diversification.
 */
export interface PortfolioDiversification {
  byAssetType: DiversificationMetric[];
}

/**
 * The complete portfolio structure, including summary, holdings, and diversification.
 */
export interface Portfolio {
  id: string;
  accountName: string;
  accountNumber: string;
  currency: 'USD' | 'EUR' | 'GBP';
  lastUpdated: string;
  summary: PortfolioSummary;
  holdings: Holding[];
  diversification: PortfolioDiversification;
}


@Injectable({
  providedIn: 'root',
})
export class PortfolioService {

  /**
   * Fetches the complete portfolio data for a given account ID.
   * This method simulates a network request and performs all necessary calculations.
   * @param accountId The unique identifier for the portfolio/account.
   * @returns An Observable that emits the fully calculated Portfolio object.
   */
  public getPortfolio(accountId: string): Observable<Portfolio> {
    return this._fetchRawData(accountId).pipe(
      map(rawPortfolio => this._transformAndCalculatePortfolio(rawPortfolio)),
      catchError(this._handleError)
    );
  }

  /**
   * Simulates fetching raw portfolio data from a downstream API.
   * In a real application, this would use HttpClient to make an HTTP request.
   * @param accountId The ID of the account to fetch.
   * @returns An Observable emitting raw, unprocessed portfolio data.
   */
  private _fetchRawData(accountId: string): Observable<any> {
    const rawData = MOCK_API_DATA[accountId];
    if (!rawData) {
      // Simulate a 404 Not Found error after a short delay.
      return timer(300).pipe(
        switchMap(() => throwError(() => new Error(`Portfolio with ID '${accountId}' not found.`)))
      );
    }
    // Simulate network latency with a 500ms delay.
    return of(rawData).pipe(
        switchMap(data => timer(500).pipe(map(() => data)))
    );
  }

  /**
   * Main transformation and calculation orchestrator.
   * @param rawPortfolio The raw data from the mock API.
   * @returns A fully processed Portfolio object.
   */
  private _transformAndCalculatePortfolio(rawPortfolio: any): Portfolio {
    const holdings = rawPortfolio.holdings.map(this._calculateHoldingMetrics);
    const summary = this._calculatePortfolioSummary(holdings);
    const diversification = this._calculateDiversification(holdings, summary.totalValue);

    return {
      id: rawPortfolio.id,
      accountName: rawPortfolio.accountName,
      accountNumber: rawPortfolio.accountNumber,
      currency: rawPortfolio.currency,
      lastUpdated: new Date().toISOString(),
      summary,
      holdings,
      diversification,
    };
  }

  /**
   * Calculates detailed metrics for a single holding.
   * @param rawHolding A holding object with basic asset info, quantity, and cost basis.
   * @returns A fully calculated Holding object.
   */
  private _calculateHoldingMetrics(rawHolding: any): Holding {
    const { asset, quantity, averageCostBasis } = rawHolding;
    const marketValue = asset.currentPrice * quantity;
    const totalCost = averageCostBasis * quantity;
    const totalGainLoss = marketValue - totalCost;
    const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;
    const dayGainLoss = asset.dayChange * quantity;

    return {
      asset,
      quantity,
      averageCostBasis,
      marketValue,
      totalGainLoss,
      totalGainLossPercent,
      dayGainLoss,
    };
  }

  /**
   * Aggregates data from all holdings to create a portfolio-level summary.
   * @param holdings An array of fully calculated Holding objects.
   * @returns A PortfolioSummary object.
   */
  private _calculatePortfolioSummary(holdings: Holding[]): PortfolioSummary {
    const summary = holdings.reduce(
      (acc, holding) => {
        acc.totalValue += holding.marketValue;
        acc.dayChange += holding.dayGainLoss;
        acc.totalGainLoss += holding.totalGainLoss;
        return acc;
      },
      { totalValue: 0, dayChange: 0, totalGainLoss: 0 }
    );

    const totalCostBasis = summary.totalValue - summary.totalGainLoss;
    const previousDayValue = summary.totalValue - summary.dayChange;

    const dayChangePercent = previousDayValue > 0 ? (summary.dayChange / previousDayValue) * 100 : 0;
    const totalGainLossPercent = totalCostBasis > 0 ? (summary.totalGainLoss / totalCostBasis) * 100 : 0;

    return {
      ...summary,
      dayChangePercent,
      totalGainLossPercent,
    };
  }

  /**
   * Calculates the portfolio's diversification by asset type.
   * @param holdings An array of fully calculated Holding objects.
   * @param totalPortfolioValue The total market value of the portfolio.
   * @returns A PortfolioDiversification object.
   */
  private _calculateDiversification(holdings: Holding[], totalPortfolioValue: number): PortfolioDiversification {
    const byAssetTypeMap = new Map<string, number>();

    for (const holding of holdings) {
      const currentVal = byAssetTypeMap.get(holding.asset.type) || 0;
      byAssetTypeMap.set(holding.asset.type, currentVal + holding.marketValue);
    }

    const byAssetType: DiversificationMetric[] = [];
    for (const [type, value] of byAssetTypeMap.entries()) {
      byAssetType.push({
        category: type,
        value,
        percentage: totalPortfolioValue > 0 ? (value / totalPortfolioValue) * 100 : 0,
      });
    }

    return {
      byAssetType: byAssetType.sort((a, b) => b.value - a.value), // Sort descending by value
    };
  }

  /**
   * Centralized error handler for observables.
   * @param error The error object.
   * @returns A new observable that emits an error.
   */
  private _handleError(error: Error): Observable<never> {
    console.error('An error occurred in PortfolioService:', error.message);
    return throwError(() => new Error('Failed to load portfolio data. Please try again later.'));
  }
}

// --- MOCK DATA ---
// This data simulates what a downstream microservice or database would provide.
const MOCK_API_DATA: { [key: string]: any } = {
  'acc_12345_ret': {
    id: 'acc_12345_ret',
    accountName: 'Retirement Savings',
    accountNumber: '****-1234',
    currency: 'USD',
    holdings: [
      {
        asset: {
          id: 'AAPL',
          name: 'Apple Inc.',
          type: 'STOCK',
          currentPrice: 171.48,
          dayChange: 2.53,
          dayChangePercent: 1.50,
        },
        quantity: 50,
        averageCostBasis: 130.25,
      },
      {
        asset: {
          id: 'VTI',
          name: 'Vanguard Total Stock Market ETF',
          type: 'ETF',
          currentPrice: 242.10,
          dayChange: -0.88,
          dayChangePercent: -0.36,
        },
        quantity: 100,
        averageCostBasis: 210.50,
      },
      {
        asset: {
          id: 'BND',
          name: 'Vanguard Total Bond Market ETF',
          type: 'BOND',
          currentPrice: 73.55,
          dayChange: 0.15,
          dayChangePercent: 0.20,
        },
        quantity: 150,
        averageCostBasis: 75.00,
      },
      {
        asset: {
          id: 'CASH_USD',
          name: 'US Dollar',
          type: 'CASH',
          currentPrice: 1.00,
          dayChange: 0.00,
          dayChangePercent: 0.00,
        },
        quantity: 5230.75,
        averageCostBasis: 1.00,
      },
    ],
  },
  'acc_67890_inv': {
    id: 'acc_67890_inv',
    accountName: 'General Investment',
    accountNumber: '****-5678',
    currency: 'USD',
    holdings: [
      {
        asset: {
          id: 'MSFT',
          name: 'Microsoft Corporation',
          type: 'STOCK',
          currentPrice: 410.54,
          dayChange: 5.11,
          dayChangePercent: 1.26,
        },
        quantity: 30,
        averageCostBasis: 305.10,
      },
      {
        asset: {
          id: 'NVDA',
          name: 'NVIDIA Corporation',
          type: 'STOCK',
          currentPrice: 877.35,
          dayChange: -17.80,
          dayChangePercent: -1.99,
        },
        quantity: 15,
        averageCostBasis: 450.00,
      },
      {
        asset: {
          id: 'FSKAX',
          name: 'Fidelity Total Market Index Fund',
          type: 'MUTUAL_FUND',
          currentPrice: 125.40,
          dayChange: -0.50,
          dayChangePercent: -0.40,
        },
        quantity: 200,
        averageCostBasis: 110.00,
      },
    ],
  },
};