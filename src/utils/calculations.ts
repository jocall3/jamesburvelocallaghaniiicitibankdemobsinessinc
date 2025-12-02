```typescript
/**
 * @file A set of utility functions for performing complex financial calculations,
 * such as risk-adjusted returns or portfolio variance.
 * All return values are assumed to be in decimal form (e.g., 5% is 0.05).
 */

// --- Basic Statistical Functions ---

/**
 * Calculates the arithmetic mean (average) of an array of numbers.
 * @param data An array of numbers.
 * @returns The mean of the numbers, or 0 if the array is empty.
 */
export const mean = (data: number[]): number => {
    if (data.length === 0) {
        return 0;
    }
    const sum = data.reduce((acc, value) => acc + value, 0);
    return sum / data.length;
};

/**
 * Calculates the sample variance of an array of numbers.
 * Variance measures how far a set of numbers are spread out from their average value.
 * @param data An array of numbers.
 * @returns The sample variance, or 0 if the array has fewer than 2 elements.
 */
export const variance = (data: number[]): number => {
    if (data.length < 2) {
        return 0;
    }
    const dataMean = mean(data);
    const squaredDifferences = data.map(value => Math.pow(value - dataMean, 2));
    const sumOfSquaredDiff = squaredDifferences.reduce((acc, value) => acc + value, 0);
    // Using n-1 for sample variance
    return sumOfSquaredDiff / (data.length - 1);
};

/**
 * Calculates the sample standard deviation of an array of numbers.
 * Standard deviation is a measure of the amount of variation or dispersion of a set of values.
 * A low standard deviation indicates that the values tend to be close to the mean.
 * @param data An array of numbers.
 * @returns The sample standard deviation.
 */
export const standardDeviation = (data: number[]): number => {
    return Math.sqrt(variance(data));
};


// --- Covariance and Correlation ---

/**
 * Calculates the covariance between two arrays of numbers (e.g., two asset return series).
 * Covariance is a measure of the joint variability of two random variables.
 * @param data1 The first array of numbers.
 * @param data2 The second array of numbers.
 * @returns The covariance between the two datasets.
 * @throws Error if the input arrays have different lengths or are too short.
 */
export const covariance = (data1: number[], data2: number[]): number => {
    if (data1.length !== data2.length) {
        throw new Error("Input arrays for covariance must have the same length.");
    }
    if (data1.length < 2) {
        throw new Error("Input arrays for covariance must have at least 2 elements.");
    }

    const mean1 = mean(data1);
    const mean2 = mean(data2);
    let covar = 0;

    for (let i = 0; i < data1.length; i++) {
        covar += (data1[i] - mean1) * (data2[i] - mean2);
    }

    return covar / (data1.length - 1); // Sample covariance
};

/**
 * Calculates the correlation coefficient between two arrays of numbers.
 * Correlation measures the strength and direction of a linear relationship between two variables.
 * The value ranges from -1 (perfect negative correlation) to +1 (perfect positive correlation).
 * @param data1 The first array of numbers.
 * @param data2 The second array of numbers.
 * @returns The correlation coefficient.
 */
export const correlation = (data1: number[], data2: number[]): number => {
    const cov = covariance(data1, data2);
    const stdDev1 = standardDeviation(data1);
    const stdDev2 = standardDeviation(data2);

    if (stdDev1 === 0 || stdDev2 === 0) {
        return 0; // Avoid division by zero if one of the series has no variance
    }

    return cov / (stdDev1 * stdDev2);
};


// --- Portfolio-Specific Calculations ---

/**
 * Calculates the expected return of a portfolio.
 * This is the weighted average of the expected returns of the individual assets.
 * @param weights An array of asset weights in the portfolio (should sum to 1).
 * @param returns An array of expected returns for each asset.
 * @returns The expected return of the portfolio.
 * @throws Error if the weights and returns arrays have different lengths.
 */
export const portfolioExpectedReturn = (weights: number[], returns: number[]): number => {
    if (weights.length !== returns.length) {
        throw new Error("Weights and returns arrays must have the same length.");
    }
    return weights.reduce((acc, weight, i) => acc + weight * returns[i], 0);
};

/**
 * Calculates the variance of a portfolio with multiple assets.
 * Formula: Var(p) = Σ(i=1 to n) Σ(j=1 to n) [wi * wj * Cov(i, j)]
 * @param weights An array of asset weights in the portfolio.
 * @param returnsMatrix A 2D array where each inner array is the return series for an asset.
 *                      Example: [[asset1_ret1, asset1_ret2, ...], [asset2_ret1, asset2_ret2, ...]]
 * @returns The total variance of the portfolio.
 * @throws Error if the number of weights does not match the number of assets in the returns matrix.
 */
export const portfolioVariance = (weights: number[], returnsMatrix: number[][]): number => {
    const numAssets = weights.length;
    if (numAssets !== returnsMatrix.length) {
        throw new Error("Number of weights must match the number of assets in the returns matrix.");
    }
    if (numAssets === 0) {
        return 0;
    }

    let pVariance = 0;
    for (let i = 0; i < numAssets; i++) {
        for (let j = 0; j < numAssets; j++) {
            pVariance += weights[i] * weights[j] * covariance(returnsMatrix[i], returnsMatrix[j]);
        }
    }
    return pVariance;
};

/**
 * Calculates the standard deviation (volatility) of a portfolio.
 * This is the square root of the portfolio variance.
 * @param weights An array of asset weights.
 * @param returnsMatrix A 2D array of asset return series.
 * @returns The standard deviation of the portfolio.
 */
export const portfolioStandardDeviation = (weights: number[], returnsMatrix: number[][]): number => {
    const pVariance = portfolioVariance(weights, returnsMatrix);
    // Variance can be slightly negative due to floating point inaccuracies, clamp to 0.
    return Math.sqrt(Math.max(0, pVariance));
};


// --- Risk-Adjusted Return Metrics ---

/**
 * Calculates the Sharpe Ratio of a portfolio.
 * The ratio measures the excess return (or risk premium) per unit of deviation in an investment asset.
 * A higher Sharpe Ratio is generally considered better.
 * @param portfolioReturn The average return of the portfolio.
 * @param riskFreeRate The risk-free rate of return.
 * @param portfolioStdDev The standard deviation of the portfolio's returns.
 * @returns The Sharpe Ratio. Returns 0 if standard deviation is 0.
 */
export const sharpeRatio = (portfolioReturn: number, riskFreeRate: number, portfolioStdDev: number): number => {
    if (portfolioStdDev === 0) {
        return portfolioReturn > riskFreeRate ? Infinity : (portfolioReturn < riskFreeRate ? -Infinity : 0);
    }
    return (portfolioReturn - riskFreeRate) / portfolioStdDev;
};

/**
 * Calculates the downside deviation (or semi-deviation) of a series of returns.
 * This is used for the Sortino Ratio and only considers returns that fall below a target.
 * @param returns An array of returns.
 * @param targetReturn The target return, often the risk-free rate or 0. Defaults to 0.
 * @returns The downside deviation.
 */
export const downsideDeviation = (returns: number[], targetReturn: number = 0): number => {
    const downsideReturns = returns.filter(r => r < targetReturn);
    if (downsideReturns.length < 2) {
        return 0;
    }
    const squaredDifferences = downsideReturns.map(r => Math.pow(r - targetReturn, 2));
    const sumOfSquares = squaredDifferences.reduce((acc, val) => acc + val, 0);
    // The divisor is the total number of returns (N), not just the downside ones (n).
    return Math.sqrt(sumOfSquares / returns.length);
};

/**
 * Calculates the Sortino Ratio of a portfolio.
 * Similar to the Sharpe Ratio, but it only penalizes for downside volatility.
 * @param portfolioReturn The average return of the portfolio.
 * @param riskFreeRate The risk-free rate, used as the target return.
 * @param returns An array of the portfolio's periodic returns.
 * @returns The Sortino Ratio.
 */
export const sortinoRatio = (portfolioReturn: number, riskFreeRate: number, returns: number[]): number => {
    const dd = downsideDeviation(returns, riskFreeRate);
    if (dd === 0) {
        return portfolioReturn > riskFreeRate ? Infinity : (portfolioReturn < riskFreeRate ? -Infinity : 0);
    }
    return (portfolioReturn - riskFreeRate) / dd;
};

/**
 * Calculates the beta of an asset or portfolio relative to a market benchmark.
 * Beta is a measure of systematic, non-diversifiable risk.
 * A beta of 1 indicates the asset moves with the market. >1 is more volatile, <1 is less volatile.
 * @param assetReturns An array of the asset's or portfolio's returns.
 * @param marketReturns An array of the market benchmark's returns.
 * @returns The beta of the asset/portfolio.
 * @throws Error if asset and market returns arrays have different lengths.
 */
export const beta = (assetReturns: number[], marketReturns: number[]): number => {
    if (assetReturns.length !== marketReturns.length) {
        throw new Error("Asset and market returns arrays must have the same length for beta calculation.");
    }
    const covar = covariance(assetReturns, marketReturns);
    const marketVar = variance(marketReturns);

    if (marketVar === 0) {
        return 0; // If market has no variance, beta is undefined, return 0 as a neutral value.
    }
    return covar / marketVar;
};

/**
 * Calculates the Treynor Ratio of a portfolio.
 * Measures the returns earned in excess of the risk-free rate per each unit of market risk (beta).
 * @param portfolioReturn The average return of the portfolio.
 * @param riskFreeRate The risk-free rate of return.
 * @param portfolioBeta The beta of the portfolio.
 * @returns The Treynor Ratio.
 */
export const treynorRatio = (portfolioReturn: number, riskFreeRate: number, portfolioBeta: number): number => {
    if (portfolioBeta === 0) {
        return portfolioReturn > riskFreeRate ? Infinity : (portfolioReturn < riskFreeRate ? -Infinity : 0);
    }
    return (portfolioReturn - riskFreeRate) / portfolioBeta;
};

/**
 * Calculates Jensen's Alpha for a portfolio.
 * Alpha represents the excess return of the portfolio relative to the return suggested by the
 * Capital Asset Pricing Model (CAPM). A positive alpha suggests the portfolio has "beat the market".
 * @param portfolioReturn The average return of the portfolio.
 * @param riskFreeRate The risk-free rate of return.
 * @param marketReturn The average return of the market benchmark.
 * @param portfolioBeta The beta of the portfolio.
 * @returns Jensen's Alpha.
 */
export const jensensAlpha = (portfolioReturn: number, riskFreeRate: number, marketReturn: number, portfolioBeta: number): number => {
    const expectedReturn = riskFreeRate + portfolioBeta * (marketReturn - riskFreeRate);
    return portfolioReturn - expectedReturn;
};
```