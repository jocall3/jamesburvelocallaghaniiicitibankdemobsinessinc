import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';

// --- TYPE DEFINITIONS ---
type BiometricType = 'retinal' | 'voiceprint' | 'neural';

interface BiometricProfile {
  id: string;
  type: BiometricType;
  name: string;
  registeredAt: string;
  strength: 'strong' | 'moderate' | 'weak';
}

type MfaConditionType = 'transaction_amount' | 'location' | 'device_type';
type MfaOperator = 'greater_than' | 'equals' | 'not_equals';

interface MfaPolicy {
  id: string;
  name: string;
  condition: {
    type: MfaConditionType;
    operator: MfaOperator;
    value: string | number;
  };
  requiredBiometric: BiometricType;
  isActive: boolean;
}

interface AuditLogEntry {
  id: string;
  timestamp: string;
  status: 'success' | 'failure';
  biometricType: BiometricType | 'password';
  ipAddress: string;
  location: {
    city: string;
    country: string;
    lat: number;
    lon: number;
  };
  deviceInfo: string;
  reason?: string;
}

// --- MOCK DATA & API SIMULATION ---
const mockApi = {
  fetchBiometricProfiles: async (): Promise<BiometricProfile[]> => {
    console.log("API: Fetching biometric profiles...");
    return new Promise(resolve => setTimeout(() => resolve([
      { id: 'bio_1', type: 'voiceprint', name: 'Primary Voice ID', registeredAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(), strength: 'strong' },
      { id: 'bio_2', type: 'retinal', name: 'Left Eye Scan', registeredAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 90).toISOString(), strength: 'strong' },
    ]), 800));
  },
  registerBiometric: async (type: BiometricType, name: string): Promise<BiometricProfile> => {
    console.log(`API: Registering new ${type} biometric...`);
    return new Promise(resolve => setTimeout(() => resolve({
      id: `bio_${Date.now()}`,
      type,
      name,
      registeredAt: new Date().toISOString(),
      strength: 'strong',
    }), 2500));
  },
  deleteBiometric: async (id: string): Promise<{ success: boolean }> => {
    console.log(`API: Deleting biometric ${id}...`);
    return new Promise(resolve => setTimeout(() => resolve({ success: true }), 600));
  },
  fetchMfaPolicies: async (): Promise<MfaPolicy[]> => {
    console.log("API: Fetching MFA policies...");
    return new Promise(resolve => setTimeout(() => resolve([
      { id: 'pol_1', name: 'High-Value Transactions', condition: { type: 'transaction_amount', operator: 'greater_than', value: 1000000 }, requiredBiometric: 'voiceprint', isActive: true },
      { id: 'pol_2', name: 'Foreign Login', condition: { type: 'location', operator: 'not_equals', value: 'USA' }, requiredBiometric: 'retinal', isActive: true },
      { id: 'pol_3', name: 'Mobile Access', condition: { type: 'device_type', operator: 'equals', value: 'Mobile' }, requiredBiometric: 'voiceprint', isActive: false },
    ]), 700));
  },
  saveMfaPolicy: async (policy: Omit<MfaPolicy, 'id'>): Promise<MfaPolicy> => {
    console.log("API: Saving MFA policy...");
    const newPolicy = { ...policy, id: `pol_${Date.now()}` };
    return new Promise(resolve => setTimeout(() => resolve(newPolicy), 1200));
  },
  updateMfaPolicy: async (policy: MfaPolicy): Promise<MfaPolicy> => {
    console.log(`API: Updating MFA policy ${policy.id}...`);
    return new Promise(resolve => setTimeout(() => resolve(policy), 500));
  },
  deleteMfaPolicy: async (id: string): Promise<{ success: boolean }> => {
    console.log(`API: Deleting MFA policy ${id}...`);
    return new Promise(resolve => setTimeout(() => resolve({ success: true }), 600));
  },
};

const generateRandomLogEntry = (): AuditLogEntry => {
    const cities = [
        { city: 'New York', country: 'USA', lat: 40.7128, lon: -74.0060 },
        { city: 'London', country: 'UK', lat: 51.5074, lon: -0.1278 },
        { city: 'Tokyo', country: 'Japan', lat: 35.6895, lon: 139.6917 },
        { city: 'Sydney', country: 'Australia', lat: -33.8688, lon: 151.2093 },
        { city: 'Moscow', country: 'Russia', lat: 55.7558, lon: 37.6173 },
    ];
    const devices = ['Chrome on macOS', 'Safari on iOS 17.1', 'Firefox on Windows 11', 'Unknown Client/1.0'];
    const biometricTypes: (BiometricType | 'password')[] = ['retinal', 'voiceprint', 'neural', 'password'];
    const statuses: ('success' | 'failure')[] = ['success', 'success', 'success', 'failure', 'success'];
    const failureReasons = ['Scan mismatch', 'Liveness check failed', 'Ambient noise too high', 'Pattern unstable'];

    const status = statuses[Math.floor(Math.random() * statuses.length)];
    return {
        id: `log_${Date.now()}_${Math.random()}`,
        timestamp: new Date().toISOString(),
        status,
        biometricType: biometricTypes[Math.floor(Math.random() * biometricTypes.length)],
        ipAddress: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        location: cities[Math.floor(Math.random() * cities.length)],
        deviceInfo: devices[Math.floor(Math.random() * devices.length)],
        reason: status === 'failure' ? failureReasons[Math.floor(Math.random() * failureReasons.length)] : undefined,
    };
};


// --- SVG ICONS ---
const Icon = ({ type, className }: { type: string; className?: string }) => {
    const icons: { [key: string]: JSX.Element } = {
        eye: <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />,
        microphone: <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m12 0v-1.5a6 6 0 00-6-6v0a6 6 0 00-6 6v1.5m6 7.5v3.75m-3.75 0h7.5" />,
        brain: <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.573L16.5 21.75l-.398-1.177a3.375 3.375 0 00-2.456-2.456L12.75 18l1.177-.398a3.375 3.375 0 002.456-2.456L16.5 14.25l.398 1.177a3.375 3.375 0 002.456 2.456L20.25 18l-1.177.398a3.375 3.375 0 00-2.456 2.456z" />,
        plus: <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />,
        trash: <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />,
        shield: <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.286zm0 13.036h.008v.008h-.008v-.008z" />,
        check: <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />,
        xmark: <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />,
        mapPin: <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />,
        cog: <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12a7.5 7.5 0 0015 0m-15 0a7.5 7.5 0 1115 0m-15 0H3m18 0h-1.5m-15.356 5.356l1.06-1.06m13.236-11.11l1.06-1.06M12 21V3m-3.145 15.855l-1.06 1.06M20.355 4.645l-1.06 1.06M3.645 4.645l1.06 1.06M12 12a2.25 2.25 0 00-2.25 2.25V15a2.25 2.25 0 004.5 0v-.75A2.25 2.25 0 0012 12z" />,
        chevronDown: <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />,
    };
    return (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
            {icons[type]}
        </svg>
    );
};

// --- STYLING ---
const styles: { [key: string]: React.CSSProperties } = {
    container: {
        backgroundColor: '#111827',
        color: '#E5E7EB',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
        padding: '2rem',
        minHeight: '100vh',
    },
    header: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid #374151',
        paddingBottom: '1.5rem',
        marginBottom: '1.5rem',
    },
    headerTitle: {
        fontSize: '2.25rem',
        fontWeight: 'bold',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        color: '#F9FAFB',
    },
    statusIndicator: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        backgroundColor: '#1F2937',
        padding: '0.5rem 1rem',
        borderRadius: '9999px',
        fontSize: '0.875rem',
    },
    statusDot: {
        width: '0.75rem',
        height: '0.75rem',
        borderRadius: '50%',
    },
    tabContainer: {
        display: 'flex',
        gap: '0.5rem',
        borderBottom: '1px solid #374151',
        marginBottom: '2rem',
    },
    tabButton: {
        padding: '0.75rem 1.5rem',
        border: 'none',
        backgroundColor: 'transparent',
        color: '#9CA3AF',
        cursor: 'pointer',
        fontSize: '1rem',
        fontWeight: '500',
        borderBottom: '2px solid transparent',
        transition: 'all 0.2s ease-in-out',
    },
    tabButtonActive: {
        color: '#3B82F6',
        borderBottom: '2px solid #3B82F6',
    },
    section: {
        backgroundColor: '#1F2937',
        borderRadius: '0.75rem',
        padding: '2rem',
        marginBottom: '2rem',
        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)',
    },
    sectionTitle: {
        fontSize: '1.5rem',
        fontWeight: '600',
        marginBottom: '1.5rem',
        color: '#F9FAFB',
    },
    card: {
        backgroundColor: '#374151',
        borderRadius: '0.5rem',
        padding: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '1rem',
        transition: 'background-color 0.2s',
    },
    cardHover: {
        backgroundColor: '#4B5563',
    },
    cardContent: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
    },
    iconWrapper: {
        backgroundColor: '#4B5563',
        padding: '0.75rem',
        borderRadius: '50%',
    },
    button: {
        padding: '0.625rem 1.25rem',
        borderRadius: '0.375rem',
        border: 'none',
        cursor: 'pointer',
        fontWeight: '600',
        fontSize: '0.875rem',
        transition: 'background-color 0.2s',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
    },
    primaryButton: {
        backgroundColor: '#3B82F6',
        color: 'white',
    },
    secondaryButton: {
        backgroundColor: '#4B5563',
        color: '#F9FAFB',
    },
    dangerButton: {
        backgroundColor: '#EF4444',
        color: 'white',
    },
    modalOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(17, 24, 39, 0.8)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    modalContent: {
        backgroundColor: '#1F2937',
        padding: '2rem',
        borderRadius: '0.75rem',
        width: '100%',
        maxWidth: '42rem',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
    },
    modalHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.5rem',
    },
    modalTitle: {
        fontSize: '1.25rem',
        fontWeight: '600',
        color: '#F9FAFB',
    },
    closeButton: {
        background: 'none',
        border: 'none',
        color: '#9CA3AF',
        cursor: 'pointer',
    },
    input: {
        width: '100%',
        backgroundColor: '#374151',
        border: '1px solid #4B5563',
        color: '#F9FAFB',
        borderRadius: '0.375rem',
        padding: '0.75rem 1rem',
        fontSize: '1rem',
        marginBottom: '1rem',
        boxSizing: 'border-box',
    },
    label: {
        display: 'block',
        marginBottom: '0.5rem',
        fontWeight: '500',
        color: '#D1D5DB',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
    },
    th: {
        textAlign: 'left',
        padding: '0.75rem 1rem',
        borderBottom: '1px solid #4B5563',
        color: '#9CA3AF',
        fontWeight: '500',
        fontSize: '0.75rem',
        textTransform: 'uppercase',
    },
    td: {
        padding: '1rem',
        borderBottom: '1px solid #374151',
        color: '#D1D5DB',
        fontSize: '0.875rem',
    },
    spinner: {
        border: '4px solid #4B5563',
        borderTop: '4px solid #3B82F6',
        borderRadius: '50%',
        width: '40px',
        height: '40px',
        animation: 'spin 1s linear infinite',
    },
    '@keyframes spin': {
        '0%': { transform: 'rotate(0deg)' },
        '100%': { transform: 'rotate(360deg)' },
    },
};

// --- HELPER COMPONENTS ---

const Spinner = () => <div style={styles.spinner}></div>;

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
    if (!isOpen) return null;
    return (
        <div style={styles.modalOverlay} onClick={onClose}>
            <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
                <div style={styles.modalHeader}>
                    <h3 style={styles.modalTitle}>{title}</h3>
                    <button onClick={onClose} style={styles.closeButton}>
                        <Icon type="xmark" className="w-6 h-6" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
};

const Tooltip = ({ text, children }: { text: string, children: React.ReactNode }) => {
    const [visible, setVisible] = useState(false);
    return (
        <div style={{ position: 'relative', display: 'inline-block' }} onMouseEnter={() => setVisible(true)} onMouseLeave={() => setVisible(false)}>
            {children}
            {visible && (
                <div style={{
                    position: 'absolute',
                    bottom: '125%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: '#111827',
                    color: 'white',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '0.375rem',
                    fontSize: '0.75rem',
                    whiteSpace: 'nowrap',
                    zIndex: 10,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                }}>
                    {text}
                </div>
            )}
        </div>
    );
};

// --- BIOMETRIC REGISTRATION SIMULATORS ---

const RetinalScannerAnimation = ({ onComplete }: { onComplete: () => void }) => {
    const [progress, setProgress] = useState(0);
    useEffect(() => {
        if (progress < 100) {
            const timer = setTimeout(() => setProgress(p => p + 2), 50);
            return () => clearTimeout(timer);
        } else {
            onComplete();
        }
    }, [progress, onComplete]);

    return (
        <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <p style={{ marginBottom: '1.5rem', color: '#9CA3AF' }}>Position your eye within the scanner. Hold steady.</p>
            <div style={{ position: 'relative', width: 200, height: 200, margin: '0 auto' }}>
                <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
                    <circle cx="50" cy="50" r="45" fill="none" stroke="#4B5563" strokeWidth="2" />
                    <circle cx="50" cy="50" r="25" fill="#3B82F6" />
                    <circle cx="50" cy="50" r="10" fill="#111827" />
                    <path d={`M 50,5 A 45,45 0 ${progress > 50 ? 1 : 0},1 ${50 + 45 * Math.sin(progress * 3.6 * Math.PI / 180)},${50 - 45 * Math.cos(progress * 3.6 * Math.PI / 180)}`}
                        fill="none" stroke="#3B82F6" strokeWidth="4" />
                </svg>
            </div>
            <p style={{ marginTop: '1.5rem', fontSize: '1.25rem', fontWeight: '600' }}>Scanning... {progress}%</p>
        </div>
    );
};

const VoiceprintVisualizer = ({ onComplete }: { onComplete: () => void }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [progress, setProgress] = useState(0);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!isRecording) return;
        
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.beginPath();
            ctx.moveTo(0, canvas.height / 2);
            for (let x = 0; x < canvas.width; x++) {
                const y = canvas.height / 2 + Math.sin(x * 0.1 + Date.now() * 0.01) * 30 * (Math.random() * 0.4 + 0.6);
                ctx.lineTo(x, y);
            }
            ctx.strokeStyle = '#3B82F6';
            ctx.lineWidth = 2;
            ctx.stroke();
            animationFrameId = requestAnimationFrame(draw);
        };
        draw();

        const progressTimer = setInterval(() => {
            setProgress(p => {
                if (p >= 100) {
                    clearInterval(progressTimer);
                    setIsRecording(false);
                    onComplete();
                    return 100;
                }
                return p + 4;
            });
        }, 200);

        return () => {
            cancelAnimationFrame(animationFrameId);
            clearInterval(progressTimer);
        };
    }, [isRecording, onComplete]);

    return (
        <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <p style={{ marginBottom: '1.5rem', color: '#9CA3AF' }}>
                {isRecording ? 'Say: "The quick brown fox jumps over the lazy dog"' : 'Press record and read the phrase aloud.'}
            </p>
            <canvas ref={canvasRef} width="500" height="100" style={{ backgroundColor: '#374151', borderRadius: '0.25rem', marginBottom: '1.5rem' }}></canvas>
            <div style={{ width: '100%', backgroundColor: '#4B5563', borderRadius: '9999px', height: '8px', marginBottom: '1rem' }}>
                <div style={{ width: `${progress}%`, backgroundColor: '#3B82F6', height: '100%', borderRadius: '9999px', transition: 'width 0.2s' }}></div>
            </div>
            {!isRecording && progress < 100 && (
                <button style={{ ...styles.button, ...styles.primaryButton }} onClick={() => setIsRecording(true)}>
                    <Icon type="microphone" className="w-5 h-5" />
                    Start Recording
                </button>
            )}
            {isRecording && <p>Recording... {progress}%</p>}
            {progress === 100 && <p style={{color: '#10B981'}}>Voiceprint captured successfully!</p>}
        </div>
    );
};

const NeuralPatternSync = ({ onComplete }: { onComplete: () => void }) => {
    const [status, setStatus] = useState<'calibrating' | 'syncing' | 'done'>('calibrating');
    const [progress, setProgress] = useState(0);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let t = 0;
        const draw = () => {
            t += 0.05;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.beginPath();
            ctx.moveTo(0, canvas.height / 2);
            for (let x = 0; x < canvas.width; x++) {
                const noise = (Math.random() - 0.5) * (status === 'calibrating' ? 20 : 5);
                const y = canvas.height / 2 + Math.sin(x * 0.05 + t) * 20 + Math.sin(x * 0.2 + t) * 10 + noise;
                ctx.lineTo(x, y);
            }
            ctx.strokeStyle = status === 'syncing' ? '#3B82F6' : '#9CA3AF';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            animationFrameId = requestAnimationFrame(draw);
        };
        draw();

        return () => cancelAnimationFrame(animationFrameId);
    }, [status]);

    useEffect(() => {
        if (status === 'calibrating') {
            const timer = setTimeout(() => {
                setStatus('syncing');
                setProgress(0);
            }, 3000);
            return () => clearTimeout(timer);
        }
        if (status === 'syncing') {
            const timer = setInterval(() => {
                setProgress(p => {
                    if (p >= 100) {
                        clearInterval(timer);
                        setStatus('done');
                        onComplete();
                        return 100;
                    }
                    return p + 2.5;
                });
            }, 100);
            return () => clearInterval(timer);
        }
    }, [status, onComplete]);

    const getStatusText = () => {
        switch (status) {
            case 'calibrating': return 'Calibrating neural interface... Please relax and focus on a single thought.';
            case 'syncing': return `Syncing neural pattern... ${Math.round(progress)}%`;
            case 'done': return 'Neural pattern successfully synchronized!';
        }
    };

    return (
        <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <p style={{ marginBottom: '1.5rem', color: '#9CA3AF' }}>{getStatusText()}</p>
            <canvas ref={canvasRef} width="500" height="100" style={{ backgroundColor: '#374151', borderRadius: '0.25rem', marginBottom: '1.5rem' }}></canvas>
            {status === 'syncing' && (
                <div style={{ width: '100%', backgroundColor: '#4B5563', borderRadius: '9999px', height: '8px' }}>
                    <div style={{ width: `${progress}%`, backgroundColor: '#3B82F6', height: '100%', borderRadius: '9999px', transition: 'width 0.1s linear' }}></div>
                </div>
            )}
        </div>
    );
};

// --- MAIN SECTIONS ---

const BiometricProfileManager = ({ profiles, onAdd, onDelete }: { profiles: BiometricProfile[], onAdd: (type: BiometricType, name: string) => Promise<void>, onDelete: (id: string) => Promise<void> }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState<BiometricType | null>(null);
    const [profileName, setProfileName] = useState('');
    const [registrationStep, setRegistrationStep] = useState<'name' | 'scan'>('name');
    const [isRegistering, setIsRegistering] = useState(false);

    const biometricTypes: { type: BiometricType, name: string, icon: string, description: string }[] = [
        { type: 'retinal', name: 'Retinal Scan', icon: 'eye', description: 'High-security iris and retinal pattern recognition.' },
        { type: 'voiceprint', name: 'Voiceprint', icon: 'microphone', description: 'Authentication via unique vocal characteristics.' },
        { type: 'neural', name: 'Neural Pattern', icon: 'brain', description: 'Cutting-edge authentication using brainwave patterns.' },
    ];

    const handleOpenModal = (type: BiometricType) => {
        setModalType(type);
        setProfileName(`${type.charAt(0).toUpperCase() + type.slice(1)} Profile`);
        setRegistrationStep('name');
        setIsRegistering(false);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setModalType(null);
    };

    const handleRegistrationComplete = async () => {
        if (!modalType || !profileName) return;
        setIsRegistering(true);
        await onAdd(modalType, profileName);
        setIsRegistering(false);
        handleCloseModal();
    };

    const getBiometricIcon = (type: BiometricType) => {
        switch (type) {
            case 'retinal': return 'eye';
            case 'voiceprint': return 'microphone';
            case 'neural': return 'brain';
        }
    };

    return (
        <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Biometric Profiles</h2>
            <div style={{ marginBottom: '1.5rem' }}>
                {profiles.map(profile => (
                    <div key={profile.id} style={styles.card}>
                        <div style={styles.cardContent}>
                            <div style={styles.iconWrapper}>
                                <Icon type={getBiometricIcon(profile.type)} className="w-6 h-6 text-blue-400" />
                            </div>
                            <div>
                                <p style={{ fontWeight: '600', color: '#F9FAFB' }}>{profile.name}</p>
                                <p style={{ fontSize: '0.875rem', color: '#9CA3AF' }}>Registered on {new Date(profile.registeredAt).toLocaleDateString()}</p>
                            </div>
                        </div>
                        <button onClick={() => onDelete(profile.id)} style={{ ...styles.button, ...styles.dangerButton }}>
                            <Icon type="trash" className="w-5 h-5" />
                        </button>
                    </div>
                ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                {biometricTypes.map(bio => (
                    <div key={bio.type} style={{ ...styles.card, flexDirection: 'column', alignItems: 'flex-start', padding: '1.5rem' }}>
                        <div style={{...styles.cardContent, marginBottom: '1rem'}}>
                            <div style={styles.iconWrapper}><Icon type={bio.icon} className="w-6 h-6 text-blue-400" /></div>
                            <h3 style={{fontWeight: 600, fontSize: '1.125rem'}}>{bio.name}</h3>
                        </div>
                        <p style={{color: '#D1D5DB', flexGrow: 1, marginBottom: '1.5rem'}}>{bio.description}</p>
                        <button onClick={() => handleOpenModal(bio.type)} style={{ ...styles.button, ...styles.secondaryButton }}>
                            <Icon type="plus" className="w-5 h-5" />
                            Add New
                        </button>
                    </div>
                ))}
            </div>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={`Register New ${modalType} Profile`}>
                {isRegistering ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '2rem 0' }}>
                        <Spinner />
                        <p>Finalizing registration...</p>
                    </div>
                ) : registrationStep === 'name' ? (
                    <div>
                        <label htmlFor="profileName" style={styles.label}>Profile Name</label>
                        <input
                            id="profileName"
                            type="text"
                            value={profileName}
                            onChange={(e) => setProfileName(e.target.value)}
                            style={styles.input}
                        />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                            <button onClick={handleCloseModal} style={{ ...styles.button, ...styles.secondaryButton }}>Cancel</button>
                            <button onClick={() => setRegistrationStep('scan')} style={{ ...styles.button, ...styles.primaryButton }}>Continue</button>
                        </div>
                    </div>
                ) : (
                    <div>
                        {modalType === 'retinal' && <RetinalScannerAnimation onComplete={handleRegistrationComplete} />}
                        {modalType === 'voiceprint' && <VoiceprintVisualizer onComplete={handleRegistrationComplete} />}
                        {modalType === 'neural' && <NeuralPatternSync onComplete={handleRegistrationComplete} />}
                    </div>
                )}
            </Modal>
        </div>
    );
};

const MfaPolicyManager = ({ policies, onSave, onDelete, onUpdate }: { policies: MfaPolicy[], onSave: (policy: Omit<MfaPolicy, 'id'>) => Promise<void>, onDelete: (id: string) => Promise<void>, onUpdate: (policy: MfaPolicy) => Promise<void> }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newPolicy, setNewPolicy] = useState<Omit<MfaPolicy, 'id'>>({
        name: '',
        condition: { type: 'transaction_amount', operator: 'greater_than', value: 1000 },
        requiredBiometric: 'voiceprint',
        isActive: true,
    });

    const handleSave = async () => {
        await onSave(newPolicy);
        setIsModalOpen(false);
        setNewPolicy({
            name: '',
            condition: { type: 'transaction_amount', operator: 'greater_than', value: 1000 },
            requiredBiometric: 'voiceprint',
            isActive: true,
        });
    };
    
    const conditionToString = (condition: MfaPolicy['condition']) => {
        switch (condition.type) {
            case 'transaction_amount':
                return `If transaction is > $${Number(condition.value).toLocaleString()}`;
            case 'location':
                return `If location is not ${condition.value}`;
            case 'device_type':
                return `If device is ${condition.value}`;
            default:
                return 'Unknown condition';
        }
    };

    return (
        <div style={styles.section}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{...styles.sectionTitle, marginBottom: 0}}>Multi-Factor Policies</h2>
                <button onClick={() => setIsModalOpen(true)} style={{ ...styles.button, ...styles.primaryButton }}>
                    <Icon type="plus" className="w-5 h-5" />
                    Create Policy
                </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {policies.map(policy => (
                    <div key={policy.id} style={styles.card}>
                        <div style={{...styles.cardContent, flexGrow: 1}}>
                            <div style={{...styles.iconWrapper, backgroundColor: policy.isActive ? '#10B981' : '#6B7280'}}>
                                <Icon type="shield" className="w-6 h-6 text-white" />
                            </div>
                            <div style={{flexGrow: 1}}>
                                <p style={{ fontWeight: '600', color: '#F9FAFB' }}>{policy.name}</p>
                                <p style={{ fontSize: '0.875rem', color: '#9CA3AF' }}>
                                    {conditionToString(policy.condition)}, require <span style={{fontWeight: 500, color: '#D1D5DB'}}>{policy.requiredBiometric}</span>.
                                </p>
                            </div>
                        </div>
                        <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
                            <label style={{display: 'flex', alignItems: 'center', cursor: 'pointer'}}>
                                <input type="checkbox" checked={policy.isActive} onChange={(e) => onUpdate({...policy, isActive: e.target.checked})} style={{display: 'none'}} />
                                <div style={{width: 44, height: 24, backgroundColor: policy.isActive ? '#3B82F6' : '#4B5563', borderRadius: 9999, position: 'relative', transition: 'background-color 0.2s'}}>
                                    <div style={{position: 'absolute', top: 2, left: policy.isActive ? 22 : 2, width: 20, height: 20, backgroundColor: 'white', borderRadius: '50%', transition: 'left 0.2s'}}></div>
                                </div>
                            </label>
                            <button onClick={() => onDelete(policy.id)} style={{ ...styles.button, backgroundColor: 'transparent', color: '#9CA3AF' }}>
                                <Icon type="trash" className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New MFA Policy">
                <div>
                    <label style={styles.label}>Policy Name</label>
                    <input type="text" style={styles.input} placeholder="e.g., High-Value Transfers" value={newPolicy.name} onChange={e => setNewPolicy({...newPolicy, name: e.target.value})} />
                    
                    <label style={styles.label}>Condition</label>
                    <div style={{display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem', marginBottom: '1rem'}}>
                        <select style={styles.input} value={newPolicy.condition.type} onChange={e => setNewPolicy({...newPolicy, condition: {...newPolicy.condition, type: e.target.value as MfaConditionType}})}>
                            <option value="transaction_amount">Transaction Amount</option>
                            <option value="location">Location</option>
                            <option value="device_type">Device Type</option>
                        </select>
                        <input type="text" style={styles.input} placeholder="Value (e.g., 10000 or USA)" value={newPolicy.condition.value} onChange={e => setNewPolicy({...newPolicy, condition: {...newPolicy.condition, value: e.target.value}})} />
                    </div>

                    <label style={styles.label}>Required Biometric</label>
                    <select style={{...styles.input, marginBottom: '1.5rem'}} value={newPolicy.requiredBiometric} onChange={e => setNewPolicy({...newPolicy, requiredBiometric: e.target.value as BiometricType})}>
                        <option value="retinal">Retinal Scan</option>
                        <option value="voiceprint">Voiceprint</option>
                        <option value="neural">Neural Pattern</option>
                    </select>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                        <button onClick={() => setIsModalOpen(false)} style={{ ...styles.button, ...styles.secondaryButton }}>Cancel</button>
                        <button onClick={handleSave} style={{ ...styles.button, ...styles.primaryButton }}>Save Policy</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

const LiveAuditLog = ({ logs }: { logs: AuditLogEntry[] }) => {
    return (
        <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Live Audit Log</h2>
            <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>Status</th>
                            <th style={styles.th}>Timestamp</th>
                            <th style={styles.th}>Type</th>
                            <th style={styles.th}>Location</th>
                            <th style={styles.th}>Device</th>
                            <th style={styles.th}>Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map(log => (
                            <tr key={log.id}>
                                <td style={styles.td}>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: log.status === 'success' ? '#10B981' : '#EF4444', fontWeight: 500 }}>
                                        {log.status === 'success' ? <Icon type="check" className="w-4 h-4" /> : <Icon type="xmark" className="w-4 h-4" />}
                                        {log.status.charAt(0).toUpperCase() + log.status.slice(1)}
                                    </span>
                                </td>
                                <td style={styles.td}>{new Date(log.timestamp).toLocaleString()}</td>
                                <td style={styles.td}>{log.biometricType}</td>
                                <td style={styles.td}>
                                    <Tooltip text={`Lat: ${log.location.lat}, Lon: ${log.location.lon}`}>
                                        <span style={{display: 'flex', alignItems: 'center', gap: '0.25rem'}}>
                                            <Icon type="mapPin" className="w-4 h-4" />
                                            {log.location.city}, {log.location.country}
                                        </span>
                                    </Tooltip>
                                </td>
                                <td style={styles.td}>{log.deviceInfo}</td>
                                <td style={styles.td}>{log.reason || log.ipAddress}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};


// --- MAIN COMPONENT ---

export default function BiometricAuthenticationHub() {
    const [activeTab, setActiveTab] = useState<'profiles' | 'policies' | 'audit'>('profiles');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [profiles, setProfiles] = useState<BiometricProfile[]>([]);
    const [policies, setPolicies] = useState<MfaPolicy[]>([]);
    const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => Array.from({ length: 15 }, generateRandomLogEntry));

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [profilesData, policiesData] = await Promise.all([
                mockApi.fetchBiometricProfiles(),
                mockApi.fetchMfaPolicies(),
            ]);
            setProfiles(profilesData);
            setPolicies(policiesData);
        } catch (err) {
            setError("Failed to load security data. Please try again later.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        const interval = setInterval(() => {
            setAuditLogs(prevLogs => [generateRandomLogEntry(), ...prevLogs.slice(0, 99)]);
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    const handleAddProfile = async (type: BiometricType, name: string) => {
        const newProfile = await mockApi.registerBiometric(type, name);
        setProfiles(prev => [...prev, newProfile]);
    };

    const handleDeleteProfile = async (id: string) => {
        await mockApi.deleteBiometric(id);
        setProfiles(prev => prev.filter(p => p.id !== id));
    };

    const handleSavePolicy = async (policy: Omit<MfaPolicy, 'id'>) => {
        const newPolicy = await mockApi.saveMfaPolicy(policy);
        setPolicies(prev => [...prev, newPolicy]);
    };
    
    const handleUpdatePolicy = async (policy: MfaPolicy) => {
        setPolicies(prev => prev.map(p => p.id === policy.id ? policy : p));
        await mockApi.updateMfaPolicy(policy);
        // In a real app, you might want to refetch or handle API errors
    };

    const handleDeletePolicy = async (id: string) => {
        await mockApi.deleteMfaPolicy(id);
        setPolicies(prev => prev.filter(p => p.id !== id));
    };

    const renderContent = () => {
        if (isLoading) {
            return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><Spinner /></div>;
        }
        if (error) {
            return <div style={{ color: '#F87171', textAlign: 'center', padding: '2rem' }}>{error}</div>;
        }
        switch (activeTab) {
            case 'profiles':
                return <BiometricProfileManager profiles={profiles} onAdd={handleAddProfile} onDelete={handleDeleteProfile} />;
            case 'policies':
                return <MfaPolicyManager policies={policies} onSave={handleSavePolicy} onDelete={handleDeletePolicy} onUpdate={handleUpdatePolicy} />;
            case 'audit':
                return <LiveAuditLog logs={auditLogs} />;
            default:
                return null;
        }
    };

    return (
        <div style={styles.container}>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
            <header style={styles.header}>
                <h1 style={styles.headerTitle}>
                    <Icon type="shield" className="w-10 h-10 text-blue-500" />
                    Biometric Security Hub
                </h1>
                <div style={styles.statusIndicator}>
                    <div style={{ ...styles.statusDot, backgroundColor: '#10B981' }}></div>
                    <span>System Nominal</span>
                </div>
            </header>

            <nav style={styles.tabContainer}>
                <button
                    style={{ ...styles.tabButton, ...(activeTab === 'profiles' ? styles.tabButtonActive : {}) }}
                    onClick={() => setActiveTab('profiles')}
                >
                    Profiles
                </button>
                <button
                    style={{ ...styles.tabButton, ...(activeTab === 'policies' ? styles.tabButtonActive : {}) }}
                    onClick={() => setActiveTab('policies')}
                >
                    Policies
                </button>
                <button
                    style={{ ...styles.tabButton, ...(activeTab === 'audit' ? styles.tabButtonActive : {}) }}
                    onClick={() => setActiveTab('audit')}
                >
                    Audit Log
                </button>
            </nav>

            <main>
                {renderContent()}
            </main>
        </div>
    );
}