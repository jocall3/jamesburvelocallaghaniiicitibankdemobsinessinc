```typescript
import type {
    AuditLogEntry,
    PerformanceMetric,
    QuantumCircuitJob,
    SecurityPolicy,
} from '../../contexts/AIContext';

/**
 * Formats a number as a currency string with advanced options.
 *
 * @param amount - The numerical amount to format.
 * @param currency - The ISO 4217 currency code (e.g., 'USD', 'EUR').
 * @param locale - The BCP 47 language tag (e.g., 'en-US', 'de-DE').
 * @param options - Additional options for Intl.NumberFormat, such as notation.
 * @returns A formatted currency string.
 */
export const formatCurrency = (
    amount: number,
    currency: string = 'USD',
    locale: string = 'en-US',
    options: Intl.NumberFormatOptions = {},
): string => {
    try {
        const formatter = new Intl.NumberFormat(locale, {
            style: 'currency',
            currency,
            maximumFractionDigits: 2,
            ...options,
        });
        return formatter.format(amount);
    } catch (error) {
        console.error('Currency formatting error:', error);
        return `${amount.toFixed(2)} ${currency}`;
    }
};

/**
 * Formats large numbers into a human-readable string with metric prefixes (k, M, B, T).
 *
 * @param num - The number to format. Can be a number or a BigInt.
 * @param decimals - The number of decimal places to include.
 * @returns A compact, human-readable string representation of the number.
 */
export const formatLargeNumber = (num: number | bigint, decimals: number = 2): string => {
    if (num === null || num === undefined) return 'N/A';
    const number = Number(num);
    if (number === 0) return '0';

    const k = 1000;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['', 'k', 'M', 'B', 'T', 'P', 'E', 'Z', 'Y'];

    const i = Math.floor(Math.log(Math.abs(number)) / Math.log(k));

    if (i >= sizes.length) {
        return number.toExponential(dm);
    }

    return parseFloat((number / Math.pow(k, i)).toFixed(dm)).toString() + sizes[i];
};

/**
 * Formats the results of a quantum circuit job into a readable string,
 * including probabilities and a simple bar chart visualization.
 *
 * @param results - An object where keys are quantum states (e.g., '010') and values are the measurement counts.
 * @param totalShots - The total number of times the circuit was run (shots).
 * @param maxBarLength - The maximum character length for the visualization bars.
 * @returns A formatted string detailing the quantum measurement results.
 */
export const formatQuantumState = (
    results: QuantumCircuitJob['results'],
    totalShots: number,
    maxBarLength: number = 30,
): string => {
    if (!results || Object.keys(results).length === 0 || totalShots <= 0) {
        return 'No quantum results to display.';
    }

    const sortedResults = Object.entries(results).sort(([, a], [, b]) => b - a);
    let output = `Quantum State Results (Total Shots: ${totalShots.toLocaleString()}):\n`;
    output += '---------------------------------------------------\n';
    output += 'State      | Counts        | Probability | Visualization\n';
    output += '---------------------------------------------------\n';

    const maxCount = Math.max(...Object.values(results));

    for (const [state, count] of sortedResults) {
        const probability = count / totalShots;
        const barLength = Math.round((count / maxCount) * maxBarLength);
        const bar = '█'.repeat(barLength);

        const stateStr = state.padEnd(10);
        const countStr = count.toLocaleString().padStart(13);
        const probStr = `${(probability * 100).toFixed(2)}%`.padStart(11);

        output += `${stateStr} | ${countStr} | ${probStr} | ${bar}\n`;
    }
    output += '---------------------------------------------------\n';

    return output;
};

/**
 * Formats a date into a readable string (e.g., "Jan 1, 2024, 5:30 PM").
 *
 * @param date - The date to format, can be a Date object, string, or number.
 * @param locale - The BCP 47 language tag.
 * @returns A formatted date-time string.
 */
export const formatDateTime = (
    date: Date | string | number | null | undefined,
    locale: string = 'en-US',
): string => {
    if (!date) return 'N/A';
    try {
        return new Intl.DateTimeFormat(locale, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        }).format(new Date(date));
    } catch {
        return new Date(date).toLocaleString();
    }
};

/**
 * Formats a date into a relative time string (e.g., "2 hours ago", "in 3 days").
 *
 * @param date - The date to format, can be a Date object, string, or number.
 * @param locale - The BCP 47 language tag.
 * @returns A string representing the relative time from now.
 */
export const formatRelativeTime = (
    date: Date | string | number | null | undefined,
    locale: string = 'en-US',
): string => {
    if (!date) return 'N/A';

    const now = new Date();
    const then = new Date(date);
    const diffInSeconds = (then.getTime() - now.getTime()) / 1000;
    const absDiff = Math.abs(diffInSeconds);

    const units = [
        { name: 'year', seconds: 31536000 },
        { name: 'month', seconds: 2592000 },
        { name: 'week', seconds: 604800 },
        { name: 'day', seconds: 86400 },
        { name: 'hour', seconds: 3600 },
        { name: 'minute', seconds: 60 },
        { name: 'second', seconds: 1 },
    ];

    try {
        const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
        for (const unit of units) {
            if (absDiff >= unit.seconds) {
                return rtf.format(Math.round(diffInSeconds / unit.seconds), unit.name as Intl.RelativeTimeFormatUnit);
            }
        }
        return rtf.format(Math.round(diffInSeconds), 'second');
    } catch {
        return then.toLocaleString();
    }
};

/**
 * Formats a duration in milliseconds into a human-readable string (e.g., "1d 2h 30m 15s").
 *
 * @param ms - The duration in milliseconds.
 * @returns A formatted duration string.
 */
export const formatDuration = (ms: number): string => {
    if (ms < 0) ms = -ms;
    if (ms < 1000) return `${ms}ms`;

    const time = {
        d: Math.floor(ms / 86400000),
        h: Math.floor(ms / 3600000) % 24,
        m: Math.floor(ms / 60000) % 60,
        s: Math.floor(ms / 1000) % 60,
    };

    return Object.entries(time)
        .filter(val => val[1] !== 0)
        .map(([key, val]) => `${val}${key}`)
        .join(' ');
};

/**
 * Formats a number of bytes into a human-readable string (e.g., "1.25 MB").
 *
 * @param bytes - The number of bytes.
 * @param decimals - The number of decimal places for the result.
 * @returns A formatted data size string.
 */
export const formatBytes = (bytes: number, decimals: number = 2): string => {
    if (bytes === 0) return '0 Bytes';
    if (!bytes || bytes < 0) return 'N/A';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

/**
 * Formats a JavaScript object into a pretty-printed JSON string.
 *
 * @param obj - The object to format.
 * @returns A string containing the pretty-printed JSON.
 */
export const formatObjectAsCode = (obj: object | null | undefined): string => {
    if (!obj) return 'null';
    try {
        return JSON.stringify(obj, null, 2);
    } catch (error) {
        console.error('Error formatting object:', error);
        return '[Unformattable Object]';
    }
};

/**
 * Formats a latency value in milliseconds into a smart unit (ms or s).
 *
 * @param ms - The latency in milliseconds.
 * @returns A formatted latency string.
 */
export const formatLatency = (ms: number): string => {
    if (typeof ms !== 'number' || isNaN(ms)) return 'N/A';
    if (ms < 1000) {
        return `${ms.toFixed(0)}ms`;
    }
    return `${(ms / 1000).toFixed(2)}s`;
};

/**
 * Formats a throughput value in bits per second (bps) into a human-readable string (e.g., "1.5 Mbps").
 *
 * @param bps - The throughput in bits per second.
 * @param decimals - The number of decimal places for the result.
 * @returns A formatted throughput string.
 */
export const formatThroughput = (bps: number, decimals: number = 2): string => {
    if (bps === 0) return '0 bps';
    if (!bps || bps < 0) return 'N/A';

    const k = 1000;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['bps', 'kbps', 'Mbps', 'Gbps', 'Tbps'];

    const i = Math.floor(Math.log(bps) / Math.log(k));

    return parseFloat((bps / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

/**
 * Formats an AuditLogEntry object into a human-readable sentence.
 *
 * @param log - The audit log entry to format.
 * @returns A descriptive sentence summarizing the log entry.
 */
export const formatAuditLogEntry = (log: AuditLogEntry): string => {
    const actor = `${log.actorType} '${log.actorId}'`;
    const outcome = log.outcome === 'Success' ? 'successfully' :
        log.outcome === 'Failure' ? 'failed to' :
        log.outcome === 'Blocked' ? 'was blocked from' : '';

    const action = log.action.replace(/([A-Z])/g, ' $1').toLowerCase();
    const target = log.target ? ` on target '${log.target}'` : '';
    const time = `at ${formatDateTime(log.timestamp)}`;

    return `${actor} ${outcome} perform action '${action}'${target} ${time}.`;
};

/**
 * Formats a SecurityPolicy rule into a human-readable sentence.
 *
 * @param rule - The security policy rule object.
 * @returns A descriptive sentence summarizing the rule.
 */
export const formatSecurityPolicyRule = (rule: SecurityPolicy['rules'][0]): string => {
    const action = `The '${rule.action}' action`;
    const target = `is applied to '${rule.target}'`;
    const condition = rule.condition ? ` when the condition '${rule.condition}' is met` : '';

    return `${action} ${target}${condition}.`;
};

/**
 * Formats a performance metric into a readable string with its unit.
 *
 * @param metric - The performance metric object.
 * @returns A formatted string like "LLM_Latency: 150ms".
 */
export const formatPerformanceMetric = (metric: PerformanceMetric): string => {
    let valueStr = '';
    switch (metric.unit.toLowerCase()) {
        case 'ms':
            valueStr = formatLatency(metric.value);
            break;
        case 'bytes':
            valueStr = formatBytes(metric.value);
            break;
        case 'bps':
            valueStr = formatThroughput(metric.value);
            break;
        default:
            valueStr = `${formatLargeNumber(metric.value)} ${metric.unit}`;
    }
    return `${metric.metricName} on '${metric.entityId}': ${valueStr}`;
};

/**
 * Truncates a string to a specified length and adds an ellipsis.
 *
 * @param text The string to truncate.
 * @param maxLength The maximum length of the string.
 * @returns The truncated string.
 */
export const truncateText = (text: string, maxLength: number = 100): string => {
    if (!text || text.length <= maxLength) {
        return text;
    }
    return text.substring(0, maxLength) + '…';
};
```