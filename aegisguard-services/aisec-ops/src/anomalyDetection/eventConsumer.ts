import { KafkaConsumer, ConsumerStream, Message } from 'node-rdkafka';
import { EventEmitter } from 'events';
import { AuditLogEntry, CryptographicContext, CryptoOperationType } from '../core/types';
import { AnomalyDetectionEngine } from './anomalyDetectionEngine';
import { AegisGuardLogger } from '../../utils/logger';

// --- Configuration Constants ---
const KAFKA_TOPIC = process.env.KAFKA_CRYPTO_EVENTS_TOPIC || 'aegisguard.crypto.events';
const KAFKA_BROKERS = process.env.KAFKA_BROKERS || 'localhost:9092';
const KAFKA_GROUP_ID = 'aegisguard-aisec-consumer-group';

// --- Interfaces for Incoming Messages ---

/**
 * Interface representing the standardized payload expected from the crypto audit stream.
 */
interface CryptoEventMessage {
    auditRecord: AuditLogEntry;
    context: CryptographicContext;
    severity: 'INFO' | 'WARNING' | 'CRITICAL';
    timestamp: string;
}

/**
 * @class EventStreamConsumer
 * @description Manages the consumption of cryptographic events from the Kafka stream
 * and forwards them to the Anomaly Detection Engine for real-time analysis.
 *
 * This component is critical for the real-time, proactive security posture of
 * AegisGuard™ Pro, allowing immediate identification and response to suspicious activity.
 */
export class EventStreamConsumer extends EventEmitter {
    private consumer: KafkaConsumer;
    private stream: ConsumerStream;
    private engine: AnomalyDetectionEngine;
    private logger: AegisGuardLogger;
    private isReady: boolean = false;

    constructor(engine: AnomalyDetectionEngine, logger: AegisGuardLogger) {
        super();
        this.engine = engine;
        this.logger = logger;

        this.consumer = new KafkaConsumer({
            'group.id': KAFKA_GROUP_ID,
            'metadata.broker.list': KAFKA_BROKERS,
            'enable.auto.commit': false, // Manual control over commit for processing guarantees
            'isolation.level': 'read_committed', // Ensure high-integrity reads
            'session.timeout.ms': 6000,
        }, {});

        this.stream = ConsumerStream.create(this.consumer, {
            topics: [KAFKA_TOPIC],
            waitInterval: 1000,
            batchSize: 100, // Consume up to 100 messages at once
        });
    }

    /**
     * Initializes the Kafka consumer connection and stream processing.
     */
    public start(): void {
        this.logger.info(`Starting Kafka consumer for topic: ${KAFKA_TOPIC} on brokers: ${KAFKA_BROKERS}`, { service: 'EventStreamConsumer' });

        this.consumer.connect();

        this.consumer.on('ready', () => {
            this.isReady = true;
            this.logger.info('Kafka consumer successfully connected and ready to consume.', { service: 'EventStreamConsumer' });
            // Start consuming stream
            this.stream.consume();
            this.emit('ready');
        });

        this.consumer.on('event.error', (err) => {
            this.logger.error('Kafka consumer error occurred.', { error: err.message, service: 'EventStreamConsumer' });
            this.emit('error', err);
        });

        this.consumer.on('disconnected', (metrics) => {
            this.isReady = false;
            this.logger.warn('Kafka consumer disconnected.', { metrics, service: 'EventStreamConsumer' });
            this.emit('disconnected');
        });

        this.consumer.on('data', (data: Message) => {
            this.handleIncomingMessage(data);
        });
        
        // This is the core handler for the stream consumption
        this.stream.on('data', (messages: Message[]) => {
             this.processMessageBatch(messages)
                .then(() => {
                    // Manually commit the offsets after successful processing of the batch
                    this.consumer.commit(messages.slice(-1)[0]);
                })
                .catch(err => {
                    this.logger.error('Failed to process batch of messages. Offsets not committed.', { error: err.message, count: messages.length, service: 'EventStreamConsumer' });
                    // In a production scenario, severe handling (e.g., dead letter queue, retry logic) would be here.
                    // For now, we continue consuming to prevent blocking.
                });
        });

        this.stream.on('error', (err) => {
            this.logger.error('Kafka ConsumerStream error.', { error: err.message, service: 'EventStreamConsumer' });
        });
    }

    /**
     * Stops the Kafka consumer connection.
     */
    public stop(): Promise<void> {
        return new Promise((resolve) => {
            if (this.isReady) {
                this.stream.close(() => {
                    this.consumer.disconnect((err, data) => {
                        if (err) {
                            this.logger.error('Error disconnecting Kafka consumer.', { error: err.message });
                        } else {
                            this.logger.info('Kafka consumer disconnected successfully.', { data });
                        }
                        resolve();
                    });
                });
            } else {
                resolve();
            }
        });
    }
    
    /**
     * Processes a batch of incoming Kafka messages.
     * @param messages The array of Kafka Message objects.
     */
    private async processMessageBatch(messages: Message[]): Promise<void> {
        this.logger.debug(`Received batch of ${messages.length} messages.`, { service: 'EventStreamConsumer' });
        
        const processingPromises = messages.map(msg => this.handleIncomingMessage(msg));
        
        // Wait for all messages in the batch to be handled before committing
        // Note: Promise.allSettled is safer here to ensure one failure doesn't block the commit of other successful messages,
        // but for simplicity in this security core, if we can't process one, we often want to pause/alert.
        // Assuming handleIncomingMessage logs errors but doesn't throw them catastrophically.
        await Promise.all(processingPromises);
    }

    /**
     * Handles a single incoming Kafka message, deserializes it, and sends it to the engine.
     * @param message The raw Kafka message object.
     */
    private async handleIncomingMessage(message: Message): Promise<void> {
        if (!message.value) {
            this.logger.warn('Received Kafka message with null value.', { offset: message.offset, partition: message.partition });
            return;
        }

        try {
            const payloadString = message.value.toString();
            const payload: CryptoEventMessage = JSON.parse(payloadString);

            // Basic validation
            if (!payload.auditRecord || !payload.auditRecord.eventType) {
                this.logger.warn('Invalid payload structure in crypto event message.', { payload: payloadString });
                return;
            }

            const { auditRecord, context } = payload;

            // Forward the event for anomaly detection
            await this.engine.processEvent(auditRecord, context);

        } catch (error) {
            this.logger.error('Error processing or deserializing Kafka message.', {
                error: (error as Error).message,
                offset: message.offset,
                partition: message.partition,
            });
        }
    }
}

// Example usage and boilerplate for dependency injection in the final system
// (To be handled by a container, this is placeholder structure)
/*
async function initializeConsumer() {
    const logger = new AegisGuardLogger('AI_SEC_OPS');
    const detectionEngine = new AnomalyDetectionEngine(logger);
    const consumer = new EventStreamConsumer(detectionEngine, logger);

    consumer.on('ready', () => {
        logger.info('AI SecOps Event Consumer initialized and running.');
    });

    consumer.on('error', (err) => {
        logger.error('Critical consumer failure.', { err });
        // Handle critical failure, e.g., restart service
    });

    consumer.start();

    // Graceful shutdown example
    process.on('SIGINT', async () => {
        logger.info('Shutting down consumer...');
        await consumer.stop();
        logger.info('Consumer shutdown complete.');
        process.exit(0);
    });
}

initializeConsumer();
*/
