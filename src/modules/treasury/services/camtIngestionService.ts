import { Injectable, Logger } from '@nestjs/common';
import * as xml2js from 'xml2js';
import { Parser } from 'xml2js';

// --- Placeholder/External Types for CAMT Messages ---

/** Represents the core body content of a camt.052 message. */
export interface Camt052Body {
  BkToCstmrAcctRpt: unknown;
}

/** Represents the core body content of a camt.053 message. */
export interface Camt053Body {
  BkToCstmrStmt: unknown;
}

/** Represents the core body content of a camt.054 message. */
export interface Camt054Body {
  BkToCstmrDbtCdtNtfctn: unknown;
}

export type SupportedCamtMessage = Camt052Body | Camt053Body | Camt054Body;

interface CamtMessageEnvelope {
  Document?: {
    BkToCstmrStmt?: unknown;
    BkToCstmrDbtCdtNtfctn?: unknown;
    BkToCstmrAcctRpt?: unknown;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface ValidationResult {
  isValid: boolean;
  errors?: unknown[];
}

/**
 * Interface for the required Validation Service dependency.
 * This service is responsible for validating the parsed XML against the ISO 20022 schema.
 */
export interface ValidationService {
    validatePayload(payload: unknown, messageType: string): ValidationResult;
}

// NOTE: In a complete project structure, the concrete implementation of ValidationService 
// (e.g., using a schema library) would be defined elsewhere and injected.
// We assume it is provided via dependency injection (DI) in this service file.


@Injectable()
export class CamtIngestionService {
  private readonly logger = new Logger(CamtIngestionService.name);
  private readonly parser: Parser;

  /**
   * Initializes the CamtIngestionService.
   * @param validationService The service responsible for schema validation (injected dependency).
   */
  constructor(private readonly validationService: ValidationService) {
    // Configure xml2js to handle ISO 20022 XML structure
    this.parser = new xml2js.Parser({ 
        explicitArray: false, 
        // Remove namespace prefixes (e.g., 'Document' instead of 'urn:iso:std:iso:20022:tech:xsd:camt.053.001.04:Document')
        tagNameProcessors: [xml2js.processors.stripPrefix] 
    });
  }

  /**
   * Ingests and processes an incoming CAMT message provided as a raw XML string.
   *
   * 1. Parses the XML string.
   * 2. Identifies the CAMT message type (052, 053, or 054).
   * 3. Extracts the payload and validates it against the appropriate ISO 20022 schema.
   *
   * @param xmlData The raw XML string of the CAMT message.
   * @returns The parsed and validated core CAMT message object.
   * @throws Error if parsing, type identification, or validation fails.
   */
  public async ingestCamtMessage(xmlData: string): Promise<SupportedCamtMessage> {
    this.logger.log('Starting CAMT message ingestion.');

    if (!xmlData || xmlData.trim() === '') {
        this.logger.error('Input XML data is empty.');
        throw new Error('Input data required.');
    }

    // 1. Parse XML
    const parsedXml = await this.parseXml(xmlData);

    // 2. Identify Message Type
    const messageType = this.identifyMessageType(parsedXml);
    this.logger.debug(`Identified message type: ${messageType}`);

    // 3. Extract and Validate
    const camtMessage = this.extractAndValidateMessage(parsedXml, messageType);

    // 4. (Integration point for further treasury processing/persistence)

    this.logger.log(`Successfully ingested and validated CAMT message: ${messageType}`);
    return camtMessage as SupportedCamtMessage;
  }

  /**
   * Parses the raw XML string into a JavaScript object structure.
   */
  private async parseXml(xmlData: string): Promise<CamtMessageEnvelope> {
    try {
      const parsed = await this.parser.parseStringPromise(xmlData);
      
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Parsed XML resulted in an invalid object structure.');
      }
      return parsed as CamtMessageEnvelope;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown parsing error';
      this.logger.error(`XML parsing failed: ${errorMessage}`, (error as Error).stack);
      throw new Error('Invalid XML format or parsing failure.');
    }
  }

  /**
   * Identifies the specific CAMT message type (052, 053, or 054) from the parsed XML Document.
   * Returns the canonical message identifier (e.g., camt.053.001.04).
   */
  private identifyMessageType(parsedXml: CamtMessageEnvelope): string {
    const doc = parsedXml.Document;
    
    if (!doc) {
      throw new Error('XML structure is missing the Document element.');
    }

    // Determine type based on the presence of the root payload element 
    // (names are stripped of namespaces by xml2js configuration)
    if (doc.BkToCstmrStmt) {
      return 'camt.053.001.04';
    }
    if (doc.BkToCstmrDbtCdtNtfctn) {
      return 'camt.054.001.04';
    }
    if (doc.BkToCstmrAcctRpt) {
      return 'camt.052.001.04';
    }

    throw new Error('Unsupported CAMT message type found. Expected 052, 053, or 054 payload.');
  }

  /**
   * Extracts the core message payload and validates it against the appropriate schema.
   */
  private extractAndValidateMessage(parsedXml: CamtMessageEnvelope, messageType: string): unknown {
    const doc = parsedXml.Document;
    let payload: unknown;
    
    // Extract payload based on type
    if (messageType.startsWith('camt.053')) {
      payload = doc?.BkToCstmrStmt;
    } else if (messageType.startsWith('camt.054')) {
      payload = doc?.BkToCstmrDbtCdtNtfctn;
    } else if (messageType.startsWith('camt.052')) {
      payload = doc?.BkToCstmrAcctRpt;
    } 

    if (!payload) {
        throw new Error(`Could not extract expected payload structure for ${messageType}.`);
    }

    const validationResult = this.validationService.validatePayload(payload, messageType);

    if (!validationResult.isValid) {
      const errorDetail = validationResult.errors ? JSON.stringify(validationResult.errors) : 'No specific errors provided.';
      this.logger.error(`Schema validation failed for ${messageType}. Errors: ${errorDetail}`);
      throw new Error(`Validation failure for CAMT message.`);
    }

    return payload;
  }
}
```