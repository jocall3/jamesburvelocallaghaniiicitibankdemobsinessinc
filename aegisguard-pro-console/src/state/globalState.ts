// Copyright James Burvel Oâ€™Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

/**
 * @file This file establishes the global UI state management for the AegisGuard™ Pro console.
 * It utilizes Zustand, a lightweight state management solution, to handle application-wide
 * state such as user authentication, session information, and UI preferences like theme selection.
 * This centralized state ensures a consistent and responsive user experience across all modules
 * of the AegisGuard™ Pro data protection platform.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// --- Type Definitions for Global State ---

/**
 * @enum {string} UserRole - Defines the roles a user can have within the AegisGuard™ Pro console.
 * Roles determine access to features and cryptographic operations, forming a core part of our
 * Role-Based Access Control (RBAC) and zero-trust enforcement model.
 */
export enum UserRole {
    CryptoAdmin = 'CRYPTO_ADMIN', // Manages key lifecycle, policies, and system configuration.
    SecurityOperator = 'SECURITY_OPERATOR', // Monitors activity, responds to alerts, manages incidents.
    ComplianceAuditor = 'COMPLIANCE_AUDITOR', // Read-only access to audit logs and compliance reports.
    DataOwner = 'DATA_OWNER', // Manages access policies for specific data sets.
    ApplicationUser = 'APPLICATION_USER', // Standard user with limited access to perform specific crypto operations.
    ReadOnly = 'READ_ONLY', // General read-only access for dashboards and monitoring.
}

/**
 * @interface ConsoleUser - Represents the authenticated user profile within the console.
 * This data is typically fetched upon successful login and is used to personalize the UI
 * and enforce permissions on the client-side.
 */
export interface ConsoleUser {
    id: string; // Unique user identifier (UUID)
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    tenantId: string; // Identifier for multi-tenancy isolation
    permissions: string[]; // Granular permissions, e.g., 'key:rotate', 'audit:view', 'policy:edit'
    lastLogin: string; // ISO 8601 timestamp
    avatarUrl?: string; // Optional URL for user's profile picture
}

/**
 * @type {'dark' | 'light'} Theme - Defines the available UI themes for the console.
 */
export type Theme = 'dark' | 'light';

/**
 * @interface GlobalState - Defines the complete shape of the global application state.
 */
interface GlobalState {
    user: ConsoleUser | null;
    isAuthenticated: boolean;
    isLoading: boolean; // For initial auth check or session loading
    theme: Theme;
    lastActivity: number; // Timestamp of the last user activity for session timeout
}

/**
 * @interface GlobalActions - Defines the actions that can be performed to modify the global state.
 */
interface GlobalActions {
    login: (user: ConsoleUser) => void;
    logout: () => void;
    setTheme: (theme: Theme) => void;
    setLoading: (loading: boolean) => void;
    checkAuthStatus: () => Promise<void>; // Simulates checking session validity
    updateLastActivity: () => void;
}

// --- Zustand Store Implementation ---

/**
 * @const useGlobalStore - The hook to access and manage the global state.
 * It is built with Zustand and includes persistence for the UI theme.
 * User session data is intentionally not persisted in localStorage for security;
 * it should be re-fetched on page load via a secure mechanism (e.g., HTTP-only cookie).
 */
export const useGlobalStore = create<GlobalState & GlobalActions>()(
    persist(
        (set, get) => ({
            // --- Initial State ---
            user: null,
            isAuthenticated: false,
            isLoading: true, // Start in a loading state until the initial auth check is done
            theme: 'dark', // Default to dark theme for a professional, secure console aesthetic
            lastActivity: Date.now(),

            // --- Actions ---

            /**
             * Updates the state upon a successful user login.
             * @param {ConsoleUser} user - The authenticated user's profile data.
             */
            login: (user: ConsoleUser) => {
                set({
                    user,
                    isAuthenticated: true,
                    isLoading: false,
                    lastActivity: Date.now(),
                });
            },

            /**
             * Clears user session data from the state, effectively logging them out.
             */
            logout: () => {
                set({
                    user: null,
                    isAuthenticated: false,
                    isLoading: false,
                });
                // In a real application, this would also trigger an API call to invalidate the session/token on the server.
            },

            /**
             * Sets the UI theme for the entire application.
             * @param {Theme} theme - The theme to apply ('dark' or 'light').
             */
            setTheme: (theme: Theme) => {
                set({ theme });
                // Also update the document body for global CSS targeting
                document.documentElement.classList.remove('dark', 'light');
                document.documentElement.classList.add(theme);
            },

            /**
             * Manages the global loading state, useful for splash screens or loading indicators.
             * @param {boolean} loading - The new loading state.
             */
            setLoading: (loading: boolean) => {
                set({ isLoading: loading });
            },

            /**
             * Simulates an asynchronous check for an existing valid session on application start.
             * In a real-world scenario, this would involve making an API call with a secure cookie
             * to a '/api/auth/me' endpoint to verify the session and fetch user data.
             */
            checkAuthStatus: async () => {
                // Do not check if already authenticated
                if (get().isAuthenticated) {
                    set({ isLoading: false });
                    return;
                }

                set({ isLoading: true });
                try {
                    // Simulate API call delay
                    await new Promise(resolve => setTimeout(resolve, 1000));

                    // --- MOCK LOGIC ---
                    // In a real app, you'd check for a session token (e.g., from an HTTP-only cookie).
                    // For this demo, we'll simulate a logged-in user for easier development.
                    const mockUser: ConsoleUser = {
                        id: 'usr_c8a7b6d5e4f3',
                        username: 'crypto_admin_01',
                        email: 'admin.ops@citibankdemo.com',
                        firstName: 'Alex',
                        lastName: 'Chen',
                        role: UserRole.CryptoAdmin,
                        tenantId: 'tid_aegis_prime',
                        permissions: ['key:create', 'key:rotate', 'key:delete', 'policy:view', 'policy:edit', 'audit:view', 'user:manage'],
                        lastLogin: new Date(Date.now() - 3600 * 1000).toISOString(),
                        avatarUrl: 'https://i.pravatar.cc/150?u=crypto_admin_01',
                    };
                    get().login(mockUser);
                    // --- END MOCK LOGIC ---

                } catch (error) {
                    console.error("Authentication check failed:", error);
                    get().logout(); // Ensure clean state on failure
                } finally {
                    set({ isLoading: false });
                }
            },

            /**
             * Updates the last activity timestamp. This can be used by other parts of the application
             * to implement an idle session timeout feature.
             */
            updateLastActivity: () => {
                set({ lastActivity: Date.now() });
            },
        }),
        {
            // --- Persistence Configuration ---
            name: 'aegisguard-pro-console-storage', // Name for the localStorage item
            storage: createJSONStorage(() => localStorage), // Use localStorage for persistence
            partialize: (state) => ({
                theme: state.theme, // Only persist the 'theme' part of the state
            }),
            // This lifecycle hook runs after the state has been rehydrated from storage.
            onRehydrateStorage: () => (state) => {
                if (state) {
                    // Apply the persisted theme to the document on load
                    state.setTheme(state.theme);
                }
            },
        }
    )
);