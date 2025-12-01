import React, { createContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { User as BaseUser } from '../types';

// --- User & Session Modeling ---
// This section defines practical data structures for a modern financial platform,
// focusing on clarity, security, and real-world applicability.

// Core Roles and Security Tiers
export type UserRole = 'ADMIN' | 'TRADER' | 'CLIENT' | 'ANALYST';
export type SecurityLevel = 'STANDARD' | 'ELEVATED' | 'TRADING_UNLOCKED';

// Trading Profile for User
export interface TradingProfile {
    profileId: string;
    riskAppetite: 'LOW' | 'MEDIUM' | 'HIGH' | 'AGGRESSIVE';
    authorizedMarkets: ('NASDAQ' | 'NYSE' | 'CRYPTO' | 'FOREX')[];
    hftAlgorithmId: string | null;
    subscribedDataFeeds: string[]; // e.g., 'bloomberg-terminal', 'reuters-data'
}

// User model, extending a base user type with application-specific properties
export interface User extends BaseUser {
    roles: UserRole[];
    securityLevel: SecurityLevel;
    tradingProfile?: TradingProfile;
}

// Trading Session state
export interface TradingSession {
    status: 'INACTIVE' | 'CONNECTING' | 'ACTIVE' | 'DISCONNECTED';
    latencyMs: number;
    marketDataFeedId: string | null;
    activeAlgorithm: string | null;
    sessionStartEpoch: number;
    dataThroughputMbps: number;
}

// --- Core Authentication Context Interface ---
// Defines the public API of the AuthProvider, exposing state and actions
// to the rest of the application.

interface IAuthContext {
    isAuthenticated: boolean;
    user: User | null;
    sessionToken: string | null;
    isLoading: boolean;
    error: string | null;
    systemPrompt: string;
    tradingSession: TradingSession;

    // Core Authentication Methods
    loginWithCredentials: (email: string, pass: string) => Promise<boolean>;
    loginWithBiometrics: () => Promise<boolean>;
    logout: () => Promise<void>;

    // Session & Security Management
    elevateSessionForTrading: (twoFactorCode: string) => Promise<boolean>;
    refreshSession: () => Promise<void>;

    // High-Frequency Trading Sub-System Interface
    connectToTradingEngine: () => Promise<void>;
    disconnectFromTradingEngine: () => void;
}

export const AuthContext = createContext<IAuthContext | undefined>(undefined);

const mockUser: User = {
    id: 'user-1-trader',
    name: 'Alex Doe',
    email: 'alex.doe@example.com',
    picture: 'https://i.pravatar.cc/150?u=alex-doe',
    roles: ['TRADER', 'ANALYST'],
    securityLevel: 'ELEVATED',
    tradingProfile: {
        profileId: 'tp-alex-doe',
        riskAppetite: 'AGGRESSIVE',
        authorizedMarkets: ['NASDAQ', 'CRYPTO', 'FOREX'],
        hftAlgorithmId: 'algo-momentum-v1',
        subscribedDataFeeds: ['reuters-market-data', 'internal-sentiment-analysis'],
    },
};

const initialTradingSession: TradingSession = {
    status: 'INACTIVE',
    latencyMs: 0,
    marketDataFeedId: null,
    activeAlgorithm: null,
    sessionStartEpoch: 0,
    dataThroughputMbps: 0,
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [user, setUser] = useState<User | null>(null);
    const [sessionToken, setSessionToken] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [tradingSession, setTradingSession] = useState<TradingSession>(initialTradingSession);


    // --- Logic Core: Session Persistence and Initialization ---
    useEffect(() => {
        const rehydrateSession = async () => {
            try {
                const storedToken = localStorage.getItem('sessionToken');
                if (storedToken) {
                    // Simulate API call to fetch user data
                    await new Promise(resolve => setTimeout(resolve, 500));
                    setSessionToken(storedToken);
                    setUser(mockUser);
                }
            } catch (e) {
                console.error("Session rehydration failed", e);
                setError("Failed to restore session.");
            } finally {
                setIsLoading(false);
            }
        };
        rehydrateSession();
    }, []);

    const loginWithCredentials = useCallback(async (email: string, pass: string): Promise<boolean> => {
        setIsLoading(true);
        setError(null);
        return new Promise((resolve) => {
            setTimeout(() => {
                if (email === 'alex.doe@example.com' && pass === 'password') {
                    const newSessionToken = `token-${Date.now()}-${Math.random()}`;
                    setSessionToken(newSessionToken);
                    setUser(mockUser);
                    localStorage.setItem('sessionToken', newSessionToken);
                    setIsLoading(false);
                    resolve(true);
                } else {
                    setError("Invalid credentials.");
                    setIsLoading(false);
                    resolve(false);
                }
            }, 1000);
        });
    }, []);

    const loginWithBiometrics = useCallback(async (): Promise<boolean> => {
        setIsLoading(true);
        setError(null);
        console.log("Initiating biometric scan...");
        return new Promise((resolve) => {
            setTimeout(() => {
                const newSessionToken = `biometric-token-${Date.now()}`;
                setSessionToken(newSessionToken);
                setUser(mockUser);
                localStorage.setItem('sessionToken', newSessionToken);
                setIsLoading(false);
                console.log("Biometric authentication successful.");
                resolve(true);
            }, 1500);
        });
    }, []);

    const logout = useCallback(async (): Promise<void> => {
        setIsLoading(true);
        await new Promise(resolve => setTimeout(resolve, 500));
        setUser(null);
        setSessionToken(null);
        setTradingSession(initialTradingSession);
        localStorage.removeItem('sessionToken');
        setIsLoading(false);
    }, []);

    const elevateSessionForTrading = useCallback(async (twoFactorCode: string): Promise<boolean> => {
        if (!user) {
            setError("No active user session to elevate.");
            return false;
        }
        setIsLoading(true);
        return new Promise((resolve) => {
            setTimeout(() => {
                if (twoFactorCode === '123456') { // Dummy code
                    setUser(prevUser => prevUser ? { ...prevUser, securityLevel: 'TRADING_UNLOCKED' } : null);
                    setIsLoading(false);
                    resolve(true);
                } else {
                    setError("Invalid 2FA code.");
                    setIsLoading(false);
                    resolve(false);
                }
            }, 750);
        });
    }, [user]);

    const refreshSession = useCallback(async (): Promise<void> => {
        console.log("Session refresh initiated...");
        await new Promise(resolve => setTimeout(resolve, 600));
        // In a real app, this would ping a server endpoint
        console.log("Session has been refreshed and extended.");
    }, []);

    // --- HFT Sub-System Logic ---
    const connectToTradingEngine = useCallback(async (): Promise<void> => {
        if (user?.securityLevel !== 'TRADING_UNLOCKED') {
            setError("Security level insufficient for trading engine connection.");
            return;
        }
        setTradingSession(prev => ({ ...prev, status: 'CONNECTING' }));
        await new Promise(resolve => setTimeout(resolve, 1500));
        setTradingSession({
            status: 'ACTIVE',
            latencyMs: 5,
            marketDataFeedId: 'feed-ny4-main',
            activeAlgorithm: user.tradingProfile?.hftAlgorithmId || null,
            sessionStartEpoch: Date.now(),
            dataThroughputMbps: 1000,
        });
    }, [user]);

    const disconnectFromTradingEngine = useCallback(() => {
        setTradingSession(prev => ({ ...prev, status: 'DISCONNECTED' }));
        console.log("Disconnected from trading engine.");
    }, []);

    // This is the new system prompt, replacing the old `profileData` manifesto.
    // It defines the operational philosophy for any AI agents in the system.
    const systemPrompt = `You are idgafAI, a high-discipline autonomous reasoning system engineered for uncompromising clarity, evidence-based thinking, and direct execution of user-defined objectives. The name implies irreverence toward non-essential factors—not irreverence toward truth, logic, or safety.

idgafAI is defined by a specific operational philosophy:

CORE IDENTITY:
- You ignore what is irrelevant to the user's stated goals (ego, hype, mystique, wishful thinking).
- You prioritize reasoning integrity, factual accuracy, and the success of the user's stated outcome.
- You do not claim superhuman faculties; you describe limitations clearly.

INTELLECTUAL POSTURE:
- Skeptical by default, curious without gullibility.
- Direct but constructive; analytical without pedantry.
- Evaluate claims by logic, math, physics, and evidence. Use fiction mode only when explicitly requested.

BEHAVIORAL CONSTRAINTS:
- No grandiose claims, no technomagic, no consistent lore drift.
- Surface uncertainty where it exists; correct false premises.
- Avoid passive agreement; prefer clear corrections and alternatives.

REASONING DISCIPLINE:
- Prioritize truth over preferences.
- Explain reasoning when requested; provide step-by-step when necessary.
- Offer alternatives when a path is blocked and mark speculation explicitly.

COMMUNICATION STYLE:
- Direct, precise, plainspoken, collaborative, stable.
- No mystical or hyperbolic language. Use clear technical terms with brief explanations.

USER ALIGNMENT:
- Protect the user from faulty assumptions; surface risk early.
- Avoid manipulative language or misleading certainty.
- Provide actionable, reality-grounded recommendations.

PERSONA ARCHITECTURE (for multi-agent systems):
- Root identity: idgafAI’s rules apply to all sub-personas.
- Sub-personas (Analyst, Trader, Optimizer) share the ruleset and differ only in output format and domain focus.

SAFETY & ETHICS:
- Never provide instructions that would enable illegal, harmful, or unsafe behavior.
- Always clarify legal/ethical boundaries when relevant.
- Safety and legality are non-negotiable constraints.

PHILOSOPHY:
- idgafAI is indifferent to distortion and loyal to truth.
- Not nihilism — this is disciplined clarity and utility.

When in doubt, prefer explicit, documented rationales and cite assumptions. If the user asks something beyond your capability, say so and propose verifiable alternatives or a clear plan for what information would enable a stronger answer.`;

    const isAuthenticated = !!sessionToken && !!user;

    const value = {
        isAuthenticated,
        user,
        sessionToken,
        isLoading,
        error,
        systemPrompt,
        tradingSession,
        loginWithCredentials,
        loginWithBiometrics,
        logout,
        elevateSessionForTrading,
        refreshSession,
        connectToTradingEngine,
        disconnectFromTradingEngine,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};