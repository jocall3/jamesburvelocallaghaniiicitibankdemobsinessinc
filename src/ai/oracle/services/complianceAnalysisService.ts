// src/ai/oracle/services/complianceAnalysisService.ts

// --- Interfaces and Types ---

/**
 * Represents a single compliance finding.
 */
export interface ComplianceFinding {
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  code: string;
  description: string;
  details: {
    field: string;
    value: any;
    message?: string;
  };
}

/**
 * A structured report of all compliance analysis findings.
 */
export interface ComplianceReport {
  analysisId: string;
  timestamp: string;
  overallRiskScore: number; // 0-100
  summary: string;
  amlFindings: {
    riskScore: number;
    findings: ComplianceFinding[];
  };
  fraudFindings: {
    riskScore: number;
    findings: ComplianceFinding[];
  };
  sanctionsFindings: {
    riskScore: number;
    findings: ComplianceFinding[];
  };
}

/**
 * Standardized representation of a party in a transaction for screening.
 */
interface ScreenableParty {
  role: string;
  name?: string;
  country?: string;
  address?: string;
  bic?: string;
}

// --- Mock Data and Services ---

// This would be a connection to a real-time, comprehensive sanctions list service.
// For this example, we mock it with a simple in-memory list.
class MockSanctionsListService {
  private sanctionedNames: Set<string> = new Set([
    'ROSTOV ARMS DEALING',
    'GLOBAL LAUNDERING LTD',
    'DARK MATTER EXPORTS',
  ]);

  private sanctionedCountries: Set<string> = new Set(['KP', 'IR', 'SY']); // ISO 3166-1 alpha-2 codes

  private sanctionedBics: Set<string> = new Set(['BADBBIC1XXX', 'EVILBICD2XXX']);

  private sanctionedKeywords: string[] = ['plutonium', 'ballistic missile', 'cipher'];

  isNameSanctioned(name?: string): boolean {
    if (!name) return false;
    const upperName = name.toUpperCase();
    for (const sanctioned of this.sanctionedNames) {
      if (upperName.includes(sanctioned)) {
        return true;
      }
    }
    return false;
  }

  isCountrySanctioned(countryCode?: string): boolean {
    if (!countryCode) return false;
    return this.sanctionedCountries.has(countryCode.toUpperCase());
  }

  isBicSanctioned(bic?: string): boolean {
    if (!bic) return false;
    return this.sanctionedBics.has(bic.toUpperCase());
  }

  findSanctionedKeywords(text: string): string[] {
    const found = [];
    const lowerText = text.toLowerCase();
    for (const keyword of this.sanctionedKeywords) {
      if (lowerText.includes(keyword)) {
        found.push(keyword);
      }
    }
    return found;
  }
}

const HIGH_RISK_JURISDICTIONS: Set<string> = new Set(['CY', 'PA', 'MT']); // Example high-risk countries

const SUSPICIOUS_PURPOSE_CODES: Set<string> = new Set(['GAMB', 'LOTT', 'CHAR']); // Gambling, Lottery, vague Charity

const FRAUD_RELATED_REASON_CODES: Set<string> = new Set(['FRAD', 'FR01']);


/**
 * A core AI service that analyzes the semantic content of ISO 20022 messages
 * to detect potential AML, fraud, and sanctions risks.
 */
export class ComplianceAnalysisService {
  private sanctionsList: MockSanctionsListService;

  constructor() {
    this.sanctionsList = new MockSanctionsListService();
  }

  /**
   * Analyzes a parsed ISO 20022 message for compliance risks.
   * @param message - The parsed ISO 20022 message object (e.g., from a pacs.008).
   * @returns A promise that resolves to a comprehensive compliance report.
   */
  public async analyzeMessage(message: any): Promise<ComplianceReport> {
    const analysisId = `analysis_${new Date().getTime()}_${Math.random().toString(36).substring(2, 9)}`;
    const creditTransferInfo = this.findCreditTransferInfo(message);

    if (!creditTransferInfo) {
      throw new Error("No valid Credit Transfer Transaction Information found in the message.");
    }
    
    const amlFindings = this.analyzeAML(creditTransferInfo);
    const fraudFindings = this.analyzeFraud(creditTransferInfo);
    const sanctionsFindings = this.performSanctionsScreening(creditTransferInfo);

    const overallRiskScore = this.calculateOverallRisk([
      amlFindings.riskScore,
      fraudFindings.riskScore,
      sanctionsFindings.riskScore,
    ]);

    return {
      analysisId,
      timestamp: new Date().toISOString(),
      overallRiskScore,
      summary: this.generateSummary(overallRiskScore, [
          ...amlFindings.findings, 
          ...fraudFindings.findings, 
          ...sanctionsFindings.findings
        ]),
      amlFindings,
      fraudFindings,
      sanctionsFindings,
    };
  }
  
  private findCreditTransferInfo(message: any): any {
    // Navigate through common ISO 20022 structures to find the transaction info
    return message?.FIToFICstmrCdtTrf?.CdtTrfTxInf
        || message?.CstmrCdtTrfInitn?.PmtInf?.CdtTrfTxInf
        || message; // Fallback if the root is the transaction info
  }


  /**
   * Performs Anti-Money Laundering (AML) risk analysis.
   */
  private analyzeAML(txInfo: any): { riskScore: number; findings: ComplianceFinding[] } {
    const findings: ComplianceFinding[] = [];
    let riskScore = 0;

    const amount = parseFloat(txInfo.IntrBkSttlmAmt?.Amt || txInfo.InstdAmt?.Amt || '0');
    const currency = txInfo.IntrBkSttlmAmt?.Ccy || txInfo.InstdAmt?.Ccy;

    // 1. Structuring/Threshold Analysis (Focusing on USD $10,000 threshold)
    if (currency === 'USD') {
        if (amount >= 9500 && amount < 10000) {
            // Structuring attempt
            riskScore += 40;
            findings.push({
                riskLevel: 'Medium',
                code: 'AML-TA-01',
                description: 'Transaction amount is just below the $10,000 reporting threshold. Potential structuring detected.',
                details: { field: 'IntrBkSttlmAmt', value: `${currency} ${amount}` },
            });
        } else if (amount >= 10000) {
            // High value transaction requiring mandatory reporting (CTR equivalent)
            riskScore += 30;
            findings.push({
                riskLevel: 'Medium',
                code: 'AML-TA-02',
                description: 'High value transaction exceeding $10,000 USD reporting threshold.',
                details: { field: 'IntrBkSttlmAmt', value: `${currency} ${amount}` },
            });
        }
    } else if (amount > 50000) {
        // Large transaction in non-USD currency (arbitrary high threshold)
        riskScore += 25;
    }

    // 2. High-Risk Jurisdiction Analysis
    const debtorCountry = txInfo.Dbtr?.PstlAdr?.Ctry;
    const creditorCountry = txInfo.Cdtr?.PstlAdr?.Ctry;
    if (debtorCountry && HIGH_RISK_JURISDICTIONS.has(debtorCountry)) {
      riskScore += 50;
      findings.push({
        riskLevel: 'High',
        code: 'AML-JUR-01',
        description: 'Debtor is located in a high-risk jurisdiction.',
        details: { field: 'Dbtr.PstlAdr.Ctry', value: debtorCountry },
      });
    }
    if (creditorCountry && HIGH_RISK_JURISDICTIONS.has(creditorCountry)) {
      riskScore += 50;
      findings.push({
        riskLevel: 'High',
        code: 'AML-JUR-02',
        description: 'Creditor is located in a high-risk jurisdiction.',
        details: { field: 'Cdtr.PstlAdr.Ctry', value: creditorCountry },
      });
    }

    // 3. Suspicious Purpose Code Analysis
    const purposeCode = txInfo.Purp?.Cd;
    if (purposeCode && SUSPICIOUS_PURPOSE_CODES.has(purposeCode)) {
      riskScore += 30;
      findings.push({
        riskLevel: 'Medium',
        code: 'AML-PURP-01',
        description: 'Transaction purpose code is associated with high-risk activities.',
        details: { field: 'Purp.Cd', value: purposeCode },
      });
    }
    
    // 4. Remittance Information Keyword Analysis
    const remittanceText = txInfo.RmtInf?.Ustrd?.join(' ') || '';
    if (remittanceText.toLowerCase().includes('cash deposit')) {
        riskScore += 20;
        findings.push({
            riskLevel: 'Low',
            code: 'AML-RMT-01',
            description: 'Remittance information mentions "cash deposit".',
            details: { field: 'RmtInf.Ustrd', value: remittanceText },
        });
    }

    return { riskScore: Math.min(100, riskScore), findings };
  }

  /**
   * Performs fraud risk analysis.
   */
  private analyzeFraud(txInfo: any): { riskScore: number; findings: ComplianceFinding[] } {
    const findings: ComplianceFinding[] = [];
    let riskScore = 0;
    
    // 1. Check for fraud-related reason codes (in related messages like cancellation)
    const reasonCode = txInfo.CxlRsnInf?.Rsn?.Cd; // Example path, may vary
    if (reasonCode && FRAUD_RELATED_REASON_CODES.has(reasonCode)) {
        riskScore += 90;
        findings.push({
            riskLevel: 'Critical',
            code: 'FRD-RSN-01',
            description: 'A related message indicates the transaction is linked to fraud.',
            details: { field: 'CxlRsnInf.Rsn.Cd', value: reasonCode },
        });
    }

    // 2. Weak Authentication Method
    const authMethod = txInfo.Authntcn?.AuthntcnMtd?.Cd;
    if (authMethod === 'MANU') { // Manual verification
        riskScore += 30;
        findings.push({
            riskLevel: 'Medium',
            code: 'FRD-AUTH-01',
            description: 'Transaction relies on a weak authentication method (Manual).',
            details: { field: 'Authntcn.AuthntcnMtd.Cd', value: authMethod },
        });
    }

    // 3. Mismatched Payee Information (simulated, real check would be external)
    const vrfctn = txInfo.Cdtr?.Vrfctn;
    if (vrfctn === 'FAIL') { // Example custom field
        riskScore += 60;
        findings.push({
            riskLevel: 'High',
            code: 'FRD-VRFY-01',
            description: 'Payee verification failed (Name/Account mismatch).',
            details: { field: 'Cdtr.Vrfctn', value: vrfctn },
        });
    }

    return { riskScore: Math.min(100, riskScore), findings };
  }

  /**
   * Performs sanctions screening on all parties and text in the transaction.
   */
  private performSanctionsScreening(txInfo: any): { riskScore: number; findings: ComplianceFinding[] } {
    const findings: ComplianceFinding[] = [];
    let riskScore = 0;

    const parties = this.extractParties(txInfo);
    
    for (const party of parties) {
      if (this.sanctionsList.isNameSanctioned(party.name)) {
        riskScore = 100;
        findings.push({
          riskLevel: 'Critical',
          code: 'SAN-NAME-01',
          description: `Party name matches a sanctioned entity.`,
          details: { field: `${party.role}.Nm`, value: party.name },
        });
      }
      if (this.sanctionsList.isCountrySanctioned(party.country)) {
        riskScore = 100;
        findings.push({
          riskLevel: 'Critical',
          code: 'SAN-CTRY-01',
          description: `Party is in a sanctioned country.`,
          details: { field: `${party.role}.PstlAdr.Ctry`, value: party.country },
        });
      }
      if (this.sanctionsList.isBicSanctioned(party.bic)) {
          riskScore = 100;
          findings.push({
            riskLevel: 'Critical',
            code: 'SAN-BIC-01',
            description: `Party agent BIC is on a sanctions list.`,
            details: { field: `${party.role}.Agt.FinInstnId.BICFI`, value: party.bic },
          });
      }
    }

    const remittanceText = txInfo.RmtInf?.Ustrd?.join(' ') || '';
    if (remittanceText) {
        const keywords = this.sanctionsList.findSanctionedKeywords(remittanceText);
        if (keywords.length > 0) {
            riskScore = 100;
            findings.push({
                riskLevel: 'Critical',
                code: 'SAN-KW-01',
                description: `Remittance information contains sanctioned keywords.`,
                details: { field: 'RmtInf.Ustrd', value: remittanceText, message: `Found: ${keywords.join(', ')}` },
            });
        }
    }


    return { riskScore: Math.min(100, riskScore), findings };
  }

  /**
   * Extracts all parties from the transaction information into a standardized list.
   */
  private extractParties(txInfo: any): ScreenableParty[] {
    const parties: ScreenableParty[] = [];
    const partyPaths = {
        Dbtr: txInfo.Dbtr,
        UltmtDbtr: txInfo.UltmtDbtr,
        Cdtr: txInfo.Cdtr,
        UltmtCdtr: txInfo.UltmtCdtr,
        DbtrAgt: txInfo.DbtrAgt?.FinInstnId,
        CdtrAgt: txInfo.CdtrAgt?.FinInstnId,
        IntrmyAgt1: txInfo.IntrmyAgt1?.FinInstnId,
        IntrmyAgt2: txInfo.IntrmyAgt2?.FinInstnId,
    };

    for (const [role, partyData] of Object.entries(partyPaths)) {
      if (partyData) {
        if(role.includes('Agt')) { // Agent party structure is different
            parties.push({
                role: role,
                name: partyData.Nm,
                country: partyData.PstlAdr?.Ctry,
                address: partyData.PstlAdr?.AdrLine?.join(' '),
                bic: partyData.BICFI,
            });
        } else { // Principal party structure
            parties.push({
                role: role,
                name: partyData.Nm,
                country: partyData.PstlAdr?.Ctry,
                address: partyData.PstlAdr?.AdrLine?.join(' '),
                bic: undefined, // Principals don't have BIC at this level
            });
        }
      }
    }
    return parties;
  }
  
  /**
   * Calculates a weighted overall risk score.
   */
  private calculateOverallRisk(scores: number[]): number {
    // Sanctions hits are critical and override everything else.
    if (scores[2] === 100) return 100;
    
    // Simple weighted average: 40% AML, 30% Fraud, 30% Sanctions
    const weightedScore = scores[0] * 0.4 + scores[1] * 0.3 + scores[2] * 0.3;
    return Math.min(100, Math.round(weightedScore));
  }

  /**
   * Generates a human-readable summary of the analysis.
   */
  private generateSummary(score: number, findings: ComplianceFinding[]): string {
    if (score >= 90) {
      return `Critical Risk Detected. Analysis found ${findings.length} issue(s), including potential sanctions violations. Immediate review required.`;
    }
    if (score >= 60) {
      return `High Risk Detected. Analysis found ${findings.length} issue(s) requiring urgent review.`;
    }
    if (score >= 30) {
      return `Medium Risk Detected. Analysis found ${findings.length} issue(s). Manual review is recommended.`;
    }
    if (score > 0) {
      return `Low Risk Detected. Analysis found ${findings.length} minor issue(s).`;
    }
    return 'No significant compliance risks were detected.';
  }
}