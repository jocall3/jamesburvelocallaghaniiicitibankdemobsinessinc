interface ComplianceRule {
  id: string;
  description: string;
  severity: 'Warning' | 'Error' | 'Critical';
  fieldPath: string; // e.g., 'PmtInf.CdtTrfTxInf[0].PmtId.EndToEndId' or 'Document.CstmrCdtTrfInitn.GrpHdr.MsgId'
  validationType: 'presence' | 'maxLength' | 'enum' | 'pattern';
  expectedValue?: string | number | string[]; // For enum, pattern. For pattern, this is the regex string.
  maxLength?: number; // For maxLength validation
  impact?: {
    type: 'FinancialPenalty' | 'OperationalDelay' | 'Rejection';
    amount?: number; // For FinancialPenalty
    currency?: string; // For FinancialPenalty
    delayHours?: number; // For OperationalDelay
  };
}

interface FinancialMessage {
  // A generic representation of a financial message, expected to be a JSON object.
  // In a real application, this would be strongly typed based on specific ISO 20022 message schemas.
  [key: string]: any;
}

interface RuleViolation {
  ruleId: string;
  severity: 'Warning' | 'Error' | 'Critical';
  messageIdentifier: string; // A unique identifier or part of the message content for easier traceability
  fieldPath: string;
  actualValue: any;
  expectedCondition: string; // Human-readable description of what was expected
  simulatedImpact?: {
    type: 'FinancialPenalty' | 'OperationalDelay' | 'Rejection';
    amount?: number;
    currency?: string;
    delayHours?: number;
  };
}

interface SimulationRequest {
  simulationId: string;
  complianceRules: ComplianceRule[];
  messageTraffic: FinancialMessage[];
  simulationParameters?: {
    startDate?: string; // YYYY-MM-DD
    endDate?: string;   // YYYY-MM-DD
    // Add other parameters as needed for filtering messages or scenario setup
  };
}

interface SimulationResult {
  simulationId: string;
  totalMessagesProcessed: number;
  totalViolations: number;
  totalFinancialImpactAmount?: number;
  totalFinancialImpactCurrency?: string; // Assumes all financial impacts are in one currency for simplicity
  totalOperationalDelayHours?: number;
  violations: RuleViolation[];
  summaryByRule?: { [ruleId: string]: { count: number; financialImpact?: number; operationalDelayHours?: number } };
  summaryBySeverity?: { [severity: string]: { count: number; financialImpact?: number; operationalDelayHours?: number } };
}

/**
 * Safely retrieves a nested value from an object using a dot-separated path.
 * Handles array indices within the path (e.g., 'items[0].name' or 'items.0.name').
 * @param obj The object to query.
 * @param path The dot-separated path to the desired value.
 * @returns The nested value, or undefined if the path does not exist.
 */
function getNestedValue(obj: any, path: string): any {
  if (!obj || typeof obj !== 'object' || !path) {
    return undefined;
  }
  const parts = path.split('.');
  let current = obj;
  for (const part of parts) {
    if (current === undefined || current === null) {
      return undefined;
    }
    // Handle array access like "arrayName[index]" or "arrayName.index"
    const arrayMatch = part.match(/^(.+)\[(\d+)\]$/);
    if (arrayMatch) {
      const arrayName = arrayMatch[1];
      const index = parseInt(arrayMatch[2], 10);
      if (typeof current === 'object' && current !== null && arrayName in current && Array.isArray(current[arrayName])) {
        current = current[arrayName][index];
      } else {
        return undefined;
      }
    } else if (typeof current === 'object' && current !== null && part in current) {
      current = current[part];
    } else {
      return undefined; // Path part does not exist
    }
  }
  return current;
}

/**
 * A service that enables architects to simulate the financial and operational impact
 * of new compliance rules on historical or generated message traffic.
 */
class SimulationService {
  /**
   * Simulates the impact of compliance rules on a given set of financial messages.
   * @param request The simulation request containing rules, message traffic, and parameters.
   * @returns The simulation result, including violations and aggregated impacts.
   */
  public simulate(request: SimulationRequest): SimulationResult {
    const violations: RuleViolation[] = [];
    let totalFinancialImpactAmount = 0;
    let totalOperationalDelayHours = 0;
    let impactCurrency: string | undefined = request.complianceRules[0]?.impact?.currency;

    for (const message of request.messageTraffic) {
      // Attempt to find a standard message identifier, otherwise generate a partial string
      const messageIdentifier = message.Document?.CstmrCdtTrfInitn?.GrpHdr?.MsgId ||
                                message.Document?.CmisPmtStsRpt?.GrpHdr?.MsgId ||
                                message.Document?.FIToFIPmtStsRpt?.GrpHdr?.MsgId ||
                                JSON.stringify(message).substring(0, 50) + '...';
      
      for (const rule of request.complianceRules) {
        const fieldValue = getNestedValue(message, rule.fieldPath);
        let violated = false;
        let expectedCondition = '';

        switch (rule.validationType) {
          case 'presence':
            if (fieldValue === undefined || fieldValue === null || (typeof fieldValue === 'string' && fieldValue.trim() === '')) {
              violated = true;
              expectedCondition = `${rule.fieldPath} must be present and not empty.`;
            }
            break;
          case 'maxLength':
            if (rule.maxLength !== undefined) {
              if (typeof fieldValue === 'string' && fieldValue.length > rule.maxLength) {
                violated = true;
                expectedCondition = `${rule.fieldPath} (length ${fieldValue.length}) must not exceed ${rule.maxLength} characters.`;
              } else if (fieldValue === undefined || fieldValue === null) {
                // If max length rule applies, field should also be present.
                // Or, depending on interpretation, max length only applies if present.
                // For now, assume it only applies if present and not undefined/null.
              }
            }
            break;
          case 'enum':
            if (rule.expectedValue && Array.isArray(rule.expectedValue)) {
              if (!rule.expectedValue.includes(fieldValue)) {
                violated = true;
                expectedCondition = `${rule.fieldPath} (value: ${fieldValue}) must be one of [${rule.expectedValue.join(', ')}].`;
              }
            }
            break;
          case 'pattern':
            if (typeof fieldValue === 'string' && rule.expectedValue && typeof rule.expectedValue === 'string') {
              try {
                const regex = new RegExp(rule.expectedValue);
                if (!regex.test(fieldValue)) {
                  violated = true;
                  expectedCondition = `${rule.fieldPath} (value: ${fieldValue}) must match pattern /${rule.expectedValue}/.`;
                }
              } catch (e) {
                console.error(`Invalid regex pattern in rule ${rule.id}: ${rule.expectedValue}`);
                // Treat as not violated if regex itself is invalid, or add a special violation type
              }
            } else if (fieldValue === undefined || fieldValue === null || (typeof fieldValue === 'string' && fieldValue.trim() === '')) {
                // If pattern applies, field should also be present and non-empty.
                // This could be a separate rule or combined based on context.
                // For simplicity, a missing/empty field doesn't match a pattern.
                violated = true; // Field is missing, thus fails pattern match
                expectedCondition = `${rule.fieldPath} must be present and match pattern /${rule.expectedValue}/.`;
            }
            break;
        }

        if (violated) {
          violations.push({
            ruleId: rule.id,
            severity: rule.severity,
            messageIdentifier: messageIdentifier,
            fieldPath: rule.fieldPath,
            actualValue: fieldValue,
            expectedCondition: expectedCondition,
            simulatedImpact: rule.impact,
          });

          if (rule.impact?.type === 'FinancialPenalty' && rule.impact.amount !== undefined) {
            totalFinancialImpactAmount += rule.impact.amount;
            if (!impactCurrency) {
              impactCurrency = rule.impact.currency;
            } else if (impactCurrency !== rule.impact.currency && rule.impact.currency) {
                // If multiple currencies are present, sum up in one if possible, or report separately.
                // For simplicity, we just use the first currency found and warn/ignore others.
                console.warn(`Multiple currencies found for financial impact in simulation ${request.simulationId}. Summing in ${impactCurrency}.`);
            }
          }
          if (rule.impact?.type === 'OperationalDelay' && rule.impact.delayHours !== undefined) {
            totalOperationalDelayHours += rule.impact.delayHours;
          }
        }
      }
    }

    // Aggregate summaries
    const summaryByRule: { [ruleId: string]: { count: number; financialImpact?: number; operationalDelayHours?: number } } = {};
    const summaryBySeverity: { [severity: string]: { count: number; financialImpact?: number; operationalDelayHours?: number } } = {};

    for (const violation of violations) {
      // By Rule
      if (!summaryByRule[violation.ruleId]) {
        summaryByRule[violation.ruleId] = { count: 0, financialImpact: 0, operationalDelayHours: 0 };
      }
      summaryByRule[violation.ruleId].count++;
      if (violation.simulatedImpact?.type === 'FinancialPenalty' && violation.simulatedImpact.amount !== undefined) {
        summaryByRule[violation.ruleId].financialImpact! += violation.simulatedImpact.amount;
      }
      if (violation.simulatedImpact?.type === 'OperationalDelay' && violation.simulatedImpact.delayHours !== undefined) {
        summaryByRule[violation.ruleId].operationalDelayHours! += violation.simulatedImpact.delayHours;
      }

      // By Severity
      if (!summaryBySeverity[violation.severity]) {
        summaryBySeverity[violation.severity] = { count: 0, financialImpact: 0, operationalDelayHours: 0 };
      }
      summaryBySeverity[violation.severity].count++;
      if (violation.simulatedImpact?.type === 'FinancialPenalty' && violation.simulatedImpact.amount !== undefined) {
        summaryBySeverity[violation.severity].financialImpact! += violation.simulatedImpact.amount;
      }
      if (violation.simulatedImpact?.type === 'OperationalDelay' && violation.simulatedImpact.delayHours !== undefined) {
        summaryBySeverity[violation.severity].operationalDelayHours! += violation.simulatedImpact.delayHours;
      }
    }

    return {
      simulationId: request.simulationId,
      totalMessagesProcessed: request.messageTraffic.length,
      totalViolations: violations.length,
      totalFinancialImpactAmount: totalFinancialImpactAmount > 0 ? totalFinancialImpactAmount : undefined,
      totalFinancialImpactCurrency: totalFinancialImpactAmount > 0 ? impactCurrency : undefined,
      totalOperationalDelayHours: totalOperationalDelayHours > 0 ? totalOperationalDelayHours : undefined,
      violations: violations,
      summaryByRule: summaryByRule,
      summaryBySeverity: summaryBySeverity,
    };
  }
}

// Export the service (optional, depending on how it's consumed)
// export { SimulationService, ComplianceRule, FinancialMessage, SimulationRequest, SimulationResult, RuleViolation };
// Or directly export the class
// export default SimulationService;