// Copyright James Burvel Oâ€™Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

/**
 * @file This file serves as the frontend interface for interacting with the backend AuditLoggerService.
 * It provides functions to fetch audit logs, filter them based on various criteria, and retrieve
 * specific audit event details. This service is crucial for providing visibility into system
 * activities, enforcing security policies, and facilitating forensic analysis within the AegisGuard™ Pro console.
 *
 * The service translates user interface requests into API calls to the backend, handling data
 * formatting and error management for a seamless user experience. It adheres to the same
 * cryptographic context and security principles as the backend services, ensuring that access
 * to audit data is also governed by robust security policies.
 */

import { AuditLogEntry, mockApi } from '../../mock/data'; // Assuming mockApi contains mock data fetching functions
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { CryptoOperationType } from '../cryptoEngine'; // Import CryptoOperationType for filtering
import { CryptographicContext } from '../cryptoEngine'; // Import context for API calls
import { BaseService } from './baseService'; // Assuming a base service class for common API interactions
import { FilterDropdown } from '../../components/common/FilterDropdown'; // Import common UI components

// --- Constants and Types ---

export interface AuditLogFilters {
    search?: string;
    entityType?: string;
    action?: string;
    severity?: string;
    startDate?: string; // ISO String
    endDate?: string; // ISO string
}

export interface AuditLogListResponse {
    data: AuditLogEntry[];
    total: number;
}

// --- Mock API Functions for Audit Logs ---
// These functions simulate API calls to the backend.
// In a real application, these would use libraries like Axios or Fetch to make HTTP requests.

const fetchAuditLogsApi = async (
    page: number,
    limit: number,
    filters: AuditLogFilters,
    sort: { key: string; direction: 'ascending' | 'descending' } | null
): Promise<AuditLogListResponse> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    let filtered = mockApi.MOCK_AUDIT_LOG;

    // Apply search filter
    if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        filtered = filtered.filter(log =>
            log.userId.toLowerCase().includes(searchTerm) ||
            log.action.toLowerCase().includes(searchTerm) ||
            log.details.toLowerCase().includes(searchTerm) ||
            log.entityId.toLowerCase().includes(searchTerm)
        );
    }

    // Apply entity type filter
    if (filters.entityType && filters.entityType !== 'All') {
        filtered = filtered.filter(log => log.entityType === filters.entityType);
    }

    // Apply action filter
    if (filters.action && filters.action !== 'All') {
        filtered = filtered.filter(log => log.action === filters.action);
    }

    // Apply severity filter (if available in logs, otherwise assume generic logging)
    if (filters.severity && filters.severity !== 'All') {
        filtered = filtered.filter(log => (log as any).severity === filters.severity); // Assuming severity is added to mock log entries
    }

    // Apply date range filters
    if (filters.startDate) {
        const startDate = new Date(filters.startDate);
        filtered = filtered.filter(log => new Date(log.timestamp) >= startDate);
    }
    if (filters.endDate) {
        const endDate = new Date(filters.endDate);
        // Add one day to end date to include the whole day
        endDate.setDate(endDate.getDate() + 1);
        filtered = filtered.filter(log => new Date(log.timestamp) < endDate);
    }

    // Apply sorting
    if (sort) {
        filtered.sort((a, b) => {
            const aValue = a[sort.key as keyof AuditLogEntry];
            const bValue = b[sort.key as keyof AuditLogEntry];

            if (aValue === null || aValue === undefined) return sort.direction === 'ascending' ? 1 : -1;
            if (bValue === null || bValue === undefined) return sort.direction === 'ascending' ? -1 : 1;

            if (typeof aValue === 'string' && typeof bValue === 'string') {
                return sort.direction === 'ascending' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
            }
            if (typeof aValue === 'number' && typeof bValue === 'number') {
                return sort.direction === 'ascending' ? aValue - bValue : bValue - aValue;
            }
            if (typeof aValue === 'boolean' && typeof bValue === 'boolean') {
                return sort.direction === 'ascending' ? (aValue === bValue ? 0 : aValue ? -1 : 1) : (aValue === bValue ? 0 : aValue ? 1 : -1);
            }
            if (aValue instanceof Date && bValue instanceof Date) {
                return sort.direction === 'ascending' ? aValue.getTime() - bValue.getTime() : bValue.getTime() - aValue.getTime();
            }
            if (typeof aValue === 'string' && typeof bValue === 'string' && !isNaN(new Date(aValue).getTime()) && !isNaN(new Date(bValue).getTime())) {
                const dateA = new Date(aValue);
                const dateB = new Date(bValue);
                return sort.direction === 'ascending' ? dateA.getTime() - dateB.getTime() : dateB.getTime() - dateA.getTime();
            }
            return 0;
        });
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedLogs = filtered.slice(startIndex, endIndex);

    return { data: paginatedLogs, total: filtered.length };
};

const getAuditLogDetailsApi = async (logId: string): Promise<AuditLogEntry> => {
    await mockApi.mockDelay(300); // Simulate API delay
    const log = mockApi.MOCK_AUDIT_LOG.find(l => l.id === logId);
    if (!log) {
        throw new Error('Audit log entry not found');
    }
    return log;
};

// --- TanStack Query Hooks ---

export const useAuditLogs = (
    page: number,
    limit: number,
    filters: AuditLogFilters,
    sortConfig: { key: string; direction: 'ascending' | 'descending' } | null
) => {
    return useQuery<AuditLogListResponse, Error>(
        ['auditLogs', page, limit, filters, sortConfig],
        () => fetchAuditLogsApi(page, limit, filters, sortConfig!),
        {
            keepPreviousData: true,
            staleTime: 5 * 60 * 1000, // Cache for 5 minutes
        }
    );
};

export const useAuditLogDetails = (logId: string | null) => {
    return useQuery<AuditLogEntry, Error>(
        ['auditLogDetails', logId],
        () => getAuditLogDetailsApi(logId!),
        {
            enabled: !!logId, // Only run query if logId is provided
            staleTime: Infinity, // Details are static once fetched
        }
    );
};

// --- AuditLoggerService Class ---
// This service encapsulates the logic for interacting with the audit log API.
// It mirrors the structure of backend services for consistency.

export class AuditLoggerService extends BaseService {
    private static instance: AuditLoggerService;

    private constructor() {
        super('/api/audit'); // Base API path for audit logs
    }

    public static getInstance(): AuditLoggerService {
        if (!AuditLoggerService.instance) {
            AuditLoggerService.instance = new AuditLoggerService();
        }
        return AuditLoggerService.instance;
    }

    /**
     * Fetches a paginated list of audit logs with optional filtering and sorting.
     * @param page - The current page number.
     * @param limit - The number of items per page.
     * @param filters - An object containing filtering criteria.
     * @param sortConfig - An object specifying the sort key and direction.
     * @param context - The cryptographic context for the request.
     * @returns A promise resolving to a list of audit logs and total count.
     */
    public async getAuditLogs(
        page: number,
        limit: number,
        filters: AuditLogFilters,
        sortConfig: { key: string; direction: 'ascending' | 'descending' } | null,
        context: CryptographicContext // Added context for potential API authorization
    ): Promise<AuditLogListResponse> {
        // In a real scenario, context would be used to sign the request or add headers.
        // For mocks, we pass it along for potential future use.
        this.logRequest('getAuditLogs', { page, limit, filters, sortConfig, context });
        // Use the TanStack Query hook's data directly for this mock implementation
        // In a real client service, you'd fetch data using the service's http client.
        // For now, we simulate by returning the result of the mock API function.
        return fetchAuditLogsApi(page, limit, filters, sortConfig!);
    }

    /**
     * Fetches the details of a specific audit log entry.
     * @param logId - The unique identifier of the audit log entry.
     * @param context - The cryptographic context for the request.
     * @returns A promise resolving to the detailed audit log entry.
     */
    public async getAuditLogDetails(logId: string, context: CryptographicContext): Promise<AuditLogEntry> {
        this.logRequest('getAuditLogDetails', { logId, context });
        return getAuditLogDetailsApi(logId);
    }

    /**
     * Fetches available filter options (e.g., entity types, actions) from the backend.
     * This helps populate dropdowns dynamically.
     * @param context - The cryptographic context for the request.
     * @returns A promise resolving to objects containing filter options.
     */
    public async getFilterOptions(context: CryptographicContext): Promise<{ entityTypes: string[], actions: CryptoOperationType[] }> {
        this.logRequest('getFilterOptions', { context });
        // Simulate fetching filter options
        await mockApi.mockDelay(200);
        const entityTypes = ['All', ...new Set(mockApi.MOCK_AUDIT_LOG.map(log => log.entityType))];
        const actions = ['All', ...new Set(mockApi.MOCK_AUDIT_LOG.map(log => log.action))];

        const response = {
            entityTypes: Array.from(new Set(entityTypes)), // Unique types
            actions: Array.from(new Set(actions)) as CryptoOperationType[], // Unique actions
        };
        return response;
    }

    /**
     * Fetches severity levels if they are part of the audit log structure.
     * @param context - The cryptographic context for the request.
     * @returns A promise resolving to an array of severity levels.
     */
    public async getSeverityOptions(context: CryptographicContext): Promise<{ severities: string[] }> {
        this.logRequest('getSeverityOptions', { context });
        await mockApi.mockDelay(100);
        const severities = ['All', 'DEBUG', 'INFO', 'WARNING', 'CRITICAL']; // Common logging levels
        return { severities };
    }

    /**
     * Submit an audit event to the backend. This function is primarily for internal use by AegisGuard™ services
     * to log critical operations. It's exposed here for completeness and potential external logging integrations.
     * @param eventType - The type of crypto operation.
     * @param eventDetails - Specific details about the event.
     * @param context - The cryptographic context.
     * @param severity - The severity of the logged event.
     * @returns A promise resolving when the event is logged.
     */
    public async logCryptoAuditEvent(
        eventType: CryptoOperationType,
        eventDetails: any,
        context: CryptographicContext,
        severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'DEBUG' = 'INFO'
    ): Promise<void> {
        // This function would typically be called internally by other services.
        // For demonstration, we'll simulate the logging process.
        this.logRequest('logCryptoAuditEvent', { eventType, eventDetails, severity }, context);
        await mockApi.mockDelay(100); // Simulate backend logging operation
        // In a real app, this would trigger the AuditLoggerService backend function.
        // We'll push to mock logs for immediate visibility if needed.
        const newLog: AuditLogEntry = {
            id: `audit-log-${Date.now()}`,
            timestamp: new Date().toISOString(),
            userId: context.userId || 'system',
            action: eventType,
            entityType: 'System', // Default entity type for service logs
            entityId: eventDetails.entityId || 'N/A',
            details: eventDetails.message || `Logged: ${eventType}`,
            severity: severity, // Map severity if necessary
            affectedFields: eventDetails.affectedFields,
            oldValue: eventDetails.oldValue,
            newValue: eventDetails.newValue,
        };
        mockApi.MOCK_AUDIT_LOG.unshift(newLog); // Add to the beginning of mock logs
        console.log(`[AUDIT LOG SERVICE] ${eventType}: ${eventDetails.message || ''}`);
    }
}

// Export a singleton instance of the service
export const auditLoggerService = AuditLoggerService.getInstance();
```