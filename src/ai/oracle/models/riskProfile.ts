```typescript
/**
 * @file src/ai/oracle/models/riskProfile.ts
 * @description Defines the data structure for a compliance risk profile,
 *              which is the output of the AI-driven compliance analysis.
 */

/**
 * Represents the severity level of a risk.
 */
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

/**
 * Represents a specific category of compliance risk.
 */
export type RiskCategory = 'AML' | 'SANCTIONS' | 'FRAUD' | 'REGULATORY' | 'OTHER';

/**
 * Contains details about a specific piece of evidence from the source data
 * that supports the identification of a risk factor.
 */
export interface RiskEvidence {
  /**
   * The path to the field in the source data that triggered the risk.
   * Can use dot notation for nested objects.
   * e.g., 'pacs.008.001.08.GrpHdr.MsgId', 'pacs.008.001.08.CdtTrfTxInf.Dbtr.Nm'
   */
  field: string;

  /**
   * The actual value of the field that was flagged.
   */
  value: any;

  /**
   * A brief explanation of why this specific piece of evidence is relevant.
   */
  justification: string;
}

/**
 * Represents a single identified compliance risk factor.
 */
export interface RiskFactor {
  /**
   * A unique code for the identified risk type.
   * e.g., 'SANCTIONS_MATCH_PARTY', 'AML_UNUSUAL_JURISDICTION', 'FRAUD_HIGH_VELOCITY'
   */
  code: string;

  /**
   * The general category of the risk.
   */
  category: RiskCategory;

  /**
   * The severity of this specific risk factor.
   */
  severity: RiskLevel;

  /**
   * A detailed, human-readable description of the risk factor and why it was flagged.
   */
  description: string;

  /**
   * An array of data points from the transaction that serve as evidence for this risk.
   */
  evidence: RiskEvidence[];

  /**
   * A suggested action or next step for a compliance officer to take.
   * e.g., 'Requires manual review', 'Block transaction', 'File SAR'
   */
  recommendedAction?: string;
}

/**
 * The complete compliance risk profile for a transaction or entity.
 * This is the primary output of the AI compliance oracle.
 */
export interface RiskProfile {
  /**
   * A unique identifier for this specific risk analysis instance.
   */
  analysisId: string;

  /**
   * The identifier of the transaction, message, or entity that was analyzed.
   * This should correspond to a unique identifier in the source system (e.g., MessageId from ISO 20022).
   */
  subjectId: string;

  /**
   * The timestamp when the analysis was completed, in ISO 8601 format.
   */
  analysisTimestamp: string;

  /**
   * An overall risk score calculated by the AI model, typically normalized (e.g., 0-100).
   * A higher score indicates a higher risk.
   */
  overallRiskScore: number;

  /**
   * The overall risk level, categorized based on the overallRiskScore.
   */
  overallRiskLevel: RiskLevel;

  /**
   * A high-level, human-readable summary of the compliance analysis findings.
   */
  summary: string;

  /**
   * A detailed list of all identified risk factors contributing to the overall risk profile.
   * This array will be empty if no risks are identified.
   */
  riskFactors: RiskFactor[];

  /**
   * Information about the AI model and version that performed the analysis,
   * for traceability and auditing purposes.
   */
  modelInfo: {
    /**
     * The name of the AI model.
     */
    name: string;
    /**
     * The version of the AI model.
     */
    version: string;
  };
}
```