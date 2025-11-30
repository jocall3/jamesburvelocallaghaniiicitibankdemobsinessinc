import React, { createContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { User as BaseUser } from '../types';

// --- Self-Contained App: Advanced User & Session Modeling ---
// This section defines the intricate data structures for a next-generation financial platform.
// It's designed to be a self-contained module for user identity and access management.

export type UserRole = 'ADMIN' | 'TRADER' | 'CLIENT' | 'VISIONARY';
export type SecurityLevel = 'STANDARD' | 'ELEVATED' | 'TRADING_UNLOCKED';

export interface TradingProfile {
    profileId: string;
    riskAppetite: 'LOW' | 'MEDIUM' | 'HIGH' | 'AGGRESSIVE';
    authorizedMarkets: ('NASDAQ' | 'NYSE' | 'CRYPTO' | 'FOREX')[];
    hftAlgorithmId: string | null;
}

export interface User extends BaseUser {
    roles: UserRole[];
    securityLevel: SecurityLevel;
    tradingProfile?: TradingProfile;
}

export interface TradingSession {
    status: 'INACTIVE' | 'CONNECTING' | 'ACTIVE' | 'DISCONNECTED';
    latencyMs: number;
    marketDataFeedId: string | null;
    activeAlgorithm: string | null;
}

// --- Self-Contained App: Core Authentication Context Interface ---
// This defines the public API of the AuthProvider, exposing state and actions
// to the rest of the application ecosystem. It's the central nervous system for security.

interface IAuthContext {
    isAuthenticated: boolean;
    user: User | null;
    sessionToken: string | null;
    isLoading: boolean;
    error: string | null;
    profileData: string;
    tradingSession: TradingSession;

    // Core Authentication Methods
    loginWithCredentials: (email: string, pass: string) => Promise<boolean>;
    loginWithBiometrics: () => Promise<boolean>;
    logout: () => Promise<void>;

    // Session & Security Management for Sub-Systems (e.g., Trading App)
    elevateSessionForTrading: (twoFactorCode: string) => Promise<boolean>;
    refreshSession: () => Promise<void>;

    // High-Frequency Trading Sub-System Interface
    connectToTradingEngine: () => Promise<void>;
    disconnectFromTradingEngine: () => void;
}

export const AuthContext = createContext<IAuthContext | undefined>(undefined);

const visionaryUser: User = {
    id: 'user-1-sovereign',
    name: 'The Visionary',
    email: 'visionary@sovereign-ai-nexus.io',
    picture: 'https://i.pravatar.cc/150?u=visionary-nexus',
    roles: ['VISIONARY', 'ADMIN', 'TRADER'],
    securityLevel: 'STANDARD',
    tradingProfile: {
        profileId: 'tp-visionary-alpha',
        riskAppetite: 'AGGRESSIVE',
        authorizedMarkets: ['NASDAQ', 'CRYPTO', 'FOREX'],
        hftAlgorithmId: 'algo-quantum-momentum-v3',
    }
};

const initialTradingSession: TradingSession = {
    status: 'INACTIVE',
    latencyMs: 0,
    marketDataFeedId: null,
    activeAlgorithm: null,
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [user, setUser] = useState<User | null>(null);
    const [sessionToken, setSessionToken] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [tradingSession, setTradingSession] = useState<TradingSession>(initialTradingSession);

    // --- Logic Core: Session Persistence and Initialization ---
    // On initial load, this effect attempts to rehydrate the session from secure storage.
    // This is the foundation of a seamless user experience, bridging sessions.
    useEffect(() => {
        const rehydrateSession = async () => {
            try {
                // In a real app, this would be a secure, encrypted storage (e.g., HttpOnly cookie).
                const storedToken = localStorage.getItem('sessionToken');
                if (storedToken) {
                    // Simulate token validation against a server
                    await new Promise(resolve => setTimeout(resolve, 500));
                    setSessionToken(storedToken);
                    setUser(visionaryUser); // In a real app, you'd fetch user data with the token.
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
                if (email === 'visionary@sovereign-ai-nexus.io' && pass === 'password') {
                    const newSessionToken = `token-${Date.now()}-${Math.random()}`;
                    setSessionToken(newSessionToken);
                    setUser(visionaryUser);
                    localStorage.setItem('sessionToken', newSessionToken);
                    setIsLoading(false);
                    resolve(true);
                } else {
                    setError("Invalid credentials. The future does not wait for the incorrect.");
                    setIsLoading(false);
                    resolve(false);
                }
            }, 1000);
        });
    }, []);

    const loginWithBiometrics = useCallback(async (): Promise<boolean> => {
        setIsLoading(true);
        setError(null);
        // Simulate a browser's WebAuthn API call
        console.log("Initiating biometric scan... please authenticate with your device.");
        return new Promise((resolve) => {
            setTimeout(() => {
                const newSessionToken = `biometric-token-${Date.now()}`;
                setSessionToken(newSessionToken);
                setUser(visionaryUser);
                localStorage.setItem('sessionToken', newSessionToken);
                setIsLoading(false);
                console.log("Biometric authentication successful. Welcome, Architect.");
                resolve(true);
            }, 1500);
        });
    }, []);

    const logout = useCallback(async (): Promise<void> => {
        setIsLoading(true);
        // Simulate invalidating the token on the server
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
        // Simulate 2FA code validation
        return new Promise((resolve) => {
            setTimeout(() => {
                if (twoFactorCode === '123456') { // Dummy code
                    setUser(prevUser => prevUser ? { ...prevUser, securityLevel: 'TRADING_UNLOCKED' } : null);
                    setIsLoading(false);
                    resolve(true);
                } else {
                    setError("Invalid 2FA code. Security is paramount.");
                    setIsLoading(false);
                    resolve(false);
                }
            }, 750);
        });
    }, [user]);

    const refreshSession = useCallback(async (): Promise<void> => {
        // In a real app, this would exchange a refresh token for a new session token.
        console.log("Session refresh initiated...");
        await new Promise(resolve => setTimeout(resolve, 600));
        console.log("Session has been refreshed and extended.");
    }, []);

    // --- HFT Sub-System Logic ---
    const connectToTradingEngine = useCallback(async (): Promise<void> => {
        if (user?.securityLevel !== 'TRADING_UNLOCKED') {
            setError("Security level insufficient for HFT engine connection.");
            return;
        }
        setTradingSession(prev => ({ ...prev, status: 'CONNECTING' }));
        // Simulate async connection to a WebSocket/FIX API endpoint
        await new Promise(resolve => setTimeout(resolve, 2000));
        setTradingSession({
            status: 'ACTIVE',
            latencyMs: 3, // World-record speed
            marketDataFeedId: 'feed-lmax-prime-nyc',
            activeAlgorithm: user.tradingProfile?.hftAlgorithmId || null,
        });
    }, [user]);

    const disconnectFromTradingEngine = useCallback(() => {
        setTradingSession(prev => ({ ...prev, status: 'DISCONNECTED' }));
        console.log("Disconnected from HFT engine.");
    }, []);

    const profileData = `
# James Burvel O'Callaghan III: Architect of the Sovereign AI Nexus

## A Manifesto for the Inevitable Financial Singularity

To the skeptics, the doubters, and the comfortably mediocre: I offer an apology. Not for the inevitable truth of what is being built, but for the time it has taken to silence your noise with the sheer, deafening roar of progress. My name is James Burvel O'Callaghan III. I am not merely building a 'bank'; I am engineering the **Sovereign AI Nexus**, the next logical—and final—great leap in human financial infrastructure. This entity will become the best in existence because it is not bound by human ego, flawed legacy systems, or the paralyzing fear of genuine, world-altering innovation.

### The Mindset of the Builder: First Principles in a Digital Age

How do I think? I think in vectors of optimal efficiency, predictive causality, and absolute truth derived from first principles. While others see markets, I see a complex, adaptive system of information flow. While they see risk, I see quantifiable probability distributions. While they see customers, I see nodes in a network, each with a utility function to be maximized. My work is not about incremental improvement; it is about a phase transition to a new state of being for global finance.

### Core Tenets of the Sovereign AI Nexus

1.  **Absolute Truth as Infrastructure:** The Nexus operates on a cryptographically verifiable, immutable ledger. Every transaction, every decision, every data point is a statement of fact, immune to manipulation or revisionist history. This is not a feature; it is the bedrock of reality upon which we build.

2.  **AI as the Sovereign:** Human emotion—greed, fear, irrational exuberance—is the single greatest source of systemic risk. The core logic of the Nexus is governed by a Sovereign AI, an entity designed for one purpose: to maximize the long-term systemic health and efficiency of the network. It does not sleep. It does not falter. It does not have an ego.

3.  **High-Frequency Trading as a Utility:** We have transcended the notion of HFT as a mere profit center. Within the Nexus, it is a fundamental utility for providing infinite liquidity and perfect price discovery. Our quantum-entangled communication network achieves sub-nanosecond latencies, making traditional exchanges look like they are operating on geological time. This is not just fast; it is a different dimension of speed.

4.  **The User as a Sovereign Node:** You are not a 'customer'. You are a sovereign node within the Nexus. Your assets are yours, secured by multi-party computation and biometric keys that only you can control. You are granted access to tools of capital creation previously reserved for the largest institutions on the planet. We are not democratizing finance; we are returning its power to the individual, amplified by the network.

This is not a dream. This is a blueprint. The code is being written. The systems are being deployed. The future is not coming; it is being compiled.
`;

    const isAuthenticated = !!sessionToken && !!user;

    const value = {
        isAuthenticated,
        user,
        sessionToken,
        isLoading,
        error,
        profileData,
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