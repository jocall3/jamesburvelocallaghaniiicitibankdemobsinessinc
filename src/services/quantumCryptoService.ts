```typescript
import { setTimeout } from "timers/promises";

// region: Core Types and Interfaces

const generateId = (prefix: string) => `${prefix}-${Math.random().toString(36).substring(2, 9)}`;

/**
 * Generates a mock key (simulates a strong cryptographic key).
 * @param length Length in bytes (e.g., 32 for 256 bits).
 * @returns Key represented as a hex string.
 */
const generateMockKey = (length: number = 32): string => {
    let key = '';
    for (let i = 0; i < length * 2; i++) {
        key += Math.floor(Math.random() * 16).toString(16);
    }
    return key;
};

/**
 * @enum ChannelStatus
 * Represents the current security status of the quantum channel.
 */
export enum ChannelStatus {
    Negotiating = 'Negotiating',
    Secure = 'Secure',
    Compromised = 'Compromised',
    Destroyed = 'Destroyed',
    Error = 'Error',
}

/**
 * @interface QKDAttemptResult
 * Stores the results and metrics from a simulated Quantum Key Distribution attempt.
 */
export interface QKDAttemptResult {
    success: boolean;
    keyLengthBits: number;
    quantumEfficiency: number; // Percentage of successful key exchange
    quantumBitErrorRate: number; // QBER
    secureKey: string | null;
    timestamp: Date;
    details: string;
}

/**
 * @interface QuantumChannel
 * Represents an established end-to-end encrypted channel secured by QKD.
 */
export interface QuantumChannel {
    id: string;
    status: ChannelStatus;
    encryptionAlgorithm: 'AES-256-GCM';
    qkdHistory: QKDAttemptResult[];
    secureKey: string | null;
    keyRefreshIntervalMs: number;
    lastRefresh: Date;
    peerA: string; // Identifier for one endpoint
    peerB: string; // Identifier for the other endpoint
    securityLevel: 'Sovereign-Grade';
    dataIntegrityCheck: boolean;
}

/**
 * @interface EncryptedMessage
 * Structure for data encrypted and transmitted over the quantum-secured channel.
 */
export interface EncryptedMessage {
    channelId: string;
    ciphertext: string; // Base64 encoded mock ciphertext
    iv: string; // Initialization Vector (mocked)
    tag: string; // Authentication Tag (mocked)
    timestamp: Date;
}

// Mock In-Memory Key/Channel Storage
const channelStore = new Map<string, QuantumChannel>();

// endregion: Core Types and Interfaces

// region: Mock Encryption/Decryption Simulation

/**
 * Mock function to simulate AES-256-GCM encryption.
 * NOTE: This is NOT real encryption and is for simulation purposes only.
 */
const mockEncrypt = (key: string, plaintext: string): { ciphertext: string; iv: string; tag: string } => {
    // Highly simplified mock using XOR and Base64
    if (!key) throw new Error("Encryption key missing.");
    const iv = generateMockKey(16); // 128 bit IV
    const tag = generateMockKey(4); // Mock 32-bit tag
    
    // Simulate XOR operation based on a fixed offset (for predictable but non-real result)
    const offset = 42; 
    const ciphertext = btoa(plaintext.split('').map(char => String.fromCharCode(char.charCodeAt(0) ^ offset)).join(''));
    
    return { ciphertext, iv, tag };
};

/**
 * Mock function to simulate AES-256-GCM decryption.
 * NOTE: This is NOT real decryption and is for simulation purposes only.
 */
const mockDecrypt = (key: string, encrypted: { ciphertext: string; iv: string; tag: string }): string => {
    if (!key) throw new Error("Decryption key missing.");
    
    try {
        // Reverse the mock encryption
        const offset = 42;
        const decoded = atob(encrypted.ciphertext);
        const plaintext = decoded.split('').map(char => String.fromCharCode(char.charCodeAt(0) ^ offset)).join('');
        return plaintext;
    } catch (e) {
        throw new Error("Decryption failed (Corrupted key or data integrity failure).");
    }
};

// endregion: Mock Encryption/Decryption Simulation

/**
 * @class QuantumCryptoService
 * Manages secure communication channels using simulated Quantum Key Distribution (QKD) principles.
 */
export class QuantumCryptoService {

    /**
     * Simulates the core QKD process (e.g., BB84 protocol sifting and error correction).
     */
    private simulateQKDAttempt(peerA: string, peerB: string): QKDAttemptResult {
        // Simulate channel characteristics
        const distanceKm = Math.random() * 50 + 10;
        const channelLossDb = distanceKm * 0.2;

        const theoreticalKeyLength = 2048 * 8; // bits
        const initialSiftedKeyBits = theoreticalKeyLength * (0.8 - channelLossDb / 100);
        
        // Quantum Bit Error Rate (QBER) simulation
        let qber = 0.001 + (channelLossDb / 200);
        
        // Simulate active eavesdropping (Man-in-the-middle or Photon Number Splitting Attack)
        const isEavesdropped = Math.random() < 0.02; 
        if (isEavesdropped) {
            qber += 0.08; // High QBER indicates compromise
        }

        const secure = qber < 0.05; // QBER threshold for secure key extraction
        const finalKeyLengthBits = secure ? Math.floor(initialSiftedKeyBits * 0.8) : 0; 
        const secureKey = secure ? generateMockKey(32) : null; // 256-bit key

        return {
            success: secure,
            keyLengthBits: finalKeyLengthBits,
            quantumEfficiency: parseFloat((initialSiftedKeyBits / theoreticalKeyLength * 100).toFixed(2)),
            quantumBitErrorRate: parseFloat(qber.toFixed(4)),
            secureKey: secureKey,
            timestamp: new Date(),
            details: secure 
                ? `QKD successful over ${distanceKm.toFixed(1)} km. QBER: ${qber.toFixed(4)}. Secure key established.`
                : `QKD failed due to high QBER (${qber.toFixed(4)}). Compromise detected.`,
        };
    }

    /**
     * Initiates QKD and establishes a new secure, quantum-resistant channel.
     * @param peerA Identifier of the first endpoint.
     * @param peerB Identifier of the second endpoint.
     * @returns The established QuantumChannel object.
     */
    public async establishSecureChannel(peerA: string, peerB: string): Promise<QuantumChannel> {
        const channelId = generateId('QKC');
        console.log(`[QKD] Attempting to establish channel ${channelId} between ${peerA} and ${peerB}...`);
        
        // Simulate network latency for QKD negotiation
        await setTimeout(500);

        const qkdResult = this.simulateQKDAttempt(peerA, peerB);
        
        const initialChannel: QuantumChannel = {
            id: channelId,
            status: qkdResult.success ? ChannelStatus.Secure : ChannelStatus.Error,
            encryptionAlgorithm: 'AES-256-GCM',
            qkdHistory: [qkdResult],
            secureKey: qkdResult.secureKey,
            keyRefreshIntervalMs: 24 * 60 * 60 * 1000,
            lastRefresh: new Date(),
            peerA, peerB,
            securityLevel: 'Sovereign-Grade',
            dataIntegrityCheck: true,
        };
        channelStore.set(channelId, initialChannel);

        if (!qkdResult.success) {
            throw new Error(qkdResult.details || `Failed to establish quantum secure key for channel ${channelId}.`);
        }
        
        console.log(`[QKD Success] Channel ${channelId} established and is SECURE.`);
        return initialChannel;
    }

    /**
     * Simulates periodic key refreshment using a new QKD cycle.
     * A high QBER during refresh indicates a potential man-in-the-middle attack.
     * @param channelId 
     * @returns Updated QuantumChannel.
     */
    public async refreshSecureKey(channelId: string): Promise<QuantumChannel> {
        const channel = channelStore.get(channelId);
        if (!channel || channel.status !== ChannelStatus.Secure) {
            throw new Error(`Cannot refresh key: Channel ${channelId} is not secure or does not exist.`);
        }

        console.log(`[Key Refresh] Initiating quantum key refresh for channel ${channelId}...`);
        await setTimeout(300);
        
        const qkdResult = this.simulateQKDAttempt(channel.peerA, channel.peerB);

        channel.qkdHistory.push(qkdResult);

        if (!qkdResult.success || !qkdResult.secureKey) {
            // Failure during refresh is a critical event
            channel.status = ChannelStatus.Compromised;
            channelStore.set(channelId, channel);
            throw new Error(`CRITICAL: Key refresh failed for ${channelId}. Channel marked COMPROMISED.`);
        }

        channel.secureKey = qkdResult.secureKey;
        channel.lastRefresh = new Date();
        channelStore.set(channelId, channel);
        
        console.log(`[Key Refresh Success] Channel ${channelId} key updated. New QBER: ${qkdResult.quantumBitErrorRate}.`);
        return channel;
    }

    /**
     * Retrieves the status and detailed security metrics of an encrypted communication channel.
     * @param channelId 
     * @returns QuantumChannel details.
     */
    public getChannelStatus(channelId: string): QuantumChannel {
        const channel = channelStore.get(channelId);
        if (!channel) {
            throw new Error(`Channel ${channelId} not found.`);
        }
        return channel;
    }

    /**
     * Encrypts a message using the channel's current secure key (AES-256-GCM simulation).
     * @param channelId 
     * @param plaintext 
     * @returns EncryptedMessage object.
     */
    public encryptMessage(channelId: string, plaintext: string): EncryptedMessage {
        const channel = channelStore.get(channelId);
        if (!channel || channel.status !== ChannelStatus.Secure || !channel.secureKey) {
            throw new Error(`Channel ${channelId} is not secure. Encryption denied.`);
        }

        const { ciphertext, iv, tag } = mockEncrypt(channel.secureKey, plaintext);

        return {
            channelId,
            ciphertext,
            iv,
            tag,
            timestamp: new Date(),
        };
    }

    /**
     * Decrypts an encrypted message using the channel's secure key.
     * @param channelId 
     * @param encryptedMessage 
     * @returns Plaintext string.
     */
    public decryptMessage(channelId: string, encryptedMessage: EncryptedMessage): string {
        const channel = channelStore.get(channelId);
        if (!channel || channel.status !== ChannelStatus.Secure || !channel.secureKey) {
            throw new Error(`Channel ${channelId} is not secure. Decryption denied.`);
        }

        // Mock decryption implicitly assumes tag verification passed (Data Integrity Check)
        const plaintext = mockDecrypt(channel.secureKey, encryptedMessage);

        return plaintext;
    }

    /**
     * Destroys the secure channel, marks it as destroyed, and purges the key material.
     * @param channelId 
     * @returns boolean success.
     */
    public async destroyChannel(channelId: string): Promise<boolean> {
        const channel = channelStore.get(channelId);
        if (!channel) return false;

        // CRITICAL STEP: Simulate secure memory zeroization of the key
        if (channel.secureKey) {
            channel.secureKey = '0'.repeat(channel.secureKey.length); 
        }

        channel.status = ChannelStatus.Destroyed;
        channelStore.delete(channelId);
        
        console.log(`[Cleanup] Channel ${channelId} securely destroyed and key purged.`);
        return true;
    }
    
    /**
     * Retrieves all active, non-compromised channel IDs.
     */
    public listActiveChannels(): string[] {
        return Array.from(channelStore.values())
            .filter(c => c.status === ChannelStatus.Secure)
            .map(c => c.id);
    }

    /**
     * Initializes mock channels for demonstration purposes.
     */
    public async initializeMockChannels(): Promise<void> {
        if (channelStore.size === 0) {
            console.log("Initializing mock quantum channels...");
            
            await this.establishSecureChannel("Sovereign_Gateway_1", "Defense_HQ_Terminal");
            await this.establishSecureChannel("Sovereign_Gateway_1", "Satellite_Uplink_Alpha");
            
            try {
                 // Simulate a deliberate QKD failure due to noise or interception
                const failingChannel = await this.establishSecureChannel("Remote_Sensor_Array", "Untrusted_IoT_Device");
                // Manually fail the channel if mock establishment somehow succeeded
                if (failingChannel.status === ChannelStatus.Secure) {
                    failingChannel.status = ChannelStatus.Compromised;
                    channelStore.set(failingChannel.id, failingChannel);
                }
            } catch (e) {
                // Expected path for simulation failure
            }
        }
    }
}

// Export a singleton instance of the service for global use
export const quantumCryptoService = new QuantumCryptoService();

// Optional: Initialize mock data immediately
// quantumCryptoService.initializeMockChannels();
```