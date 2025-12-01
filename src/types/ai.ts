/**
 * Represents the assessed risk level of a transaction or activity.
 * Based on `charges.outcome_risk_level`.
 */
export type RiskLevel =
  | 'normal'
  | 'elevated'
  | 'highest'
  | 'not_assessed'
  | 'unknown';

/**
 * The type of fraud as classified by an issuer or AI model.
 * Based on `early_fraud_warnings.fraud_type`.
 */
export type FraudType =
  | 'card_never_received'
  | 'fraudulent_card_application'
  | 'made_with_counterfeit_card'
  | 'made_with_lost_card'
  | 'made_with_stolen_card'
  | 'misc'
  | 'unauthorized_use_of_card';

/**
 * Represents a machine learning model used for predictions and risk scoring.
 * This is a conceptual type not directly defined in the OpenAPI spec.
 */
export interface AIModel {
  id: string;
  object: 'ai_model';
  live_mode: boolean;
  name: string;
  version: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Represents a risk score assessment for a given entity.
 * This aggregates risk-related fields from objects like `charges`.
 */
export interface RiskScore {
  id: string;
  object: 'risk_score';
  live_mode: boolean;
  /** The entity this risk score is associated with (e.g., a charge ID). */
  entity_id: string;
  /** The type of entity this risk score is associated with (e.g., 'charge'). */
  entity_type: string;
  /** A numerical score from 0 to 100 representing the evaluated risk. */
  score: number;
  /** A qualitative assessment of the riskiness. */
  level: RiskLevel;
  /** The ID of the AI model that generated this score. */
  model_id: string | null;
  /** The reason for the risk assessment (e.g., 'highest_risk_level', 'rule'). */
  reason: string | null;
  /** The ID of the specific rule that triggered the assessment, if applicable. */
  rule_id: string | null;
  created_at: string;
}

/**
 * Represents a generic prediction made by an AI model for a specific entity.
 */
export interface Prediction {
  id: string;
  object: 'prediction';
  live_mode: boolean;
  /** The ID of the model that made the prediction. */
  model_id: string;
  /** The ID of the entity the prediction is about. */
  target_entity_id: string;
  /** The type of the entity the prediction is about (e.g., 'charge', 'payment_order'). */
  target_entity_type: string;
  /** The category of prediction being made. */
  prediction_type: 'fraud_type' | 'dispute_reason' | 'risk_level' | 'custom';
  /** The predicted value. */
  value: string;
  /** The model's confidence in the prediction, from 0.0 to 1.0. */
  confidence: number | null;
  created_at: string;
}

/**
 * An early fraud warning indicates that the card issuer has notified
 * us that a charge may be fraudulent.
 * Based on the `early_fraud_warnings` schema.
 */
export interface EarlyFraudWarning {
  id: string;
  object: 'early_fraud_warning';
  live_mode: boolean;
  /** ID of the charge this early fraud warning is for. */
  charge_id: string;
  /** The type of fraud labelled by the issuer. */
  fraud_type: FraudType;
  /**
   * An EFW is actionable if it has not received a dispute and has not been
   * fully refunded. You may wish to proactively refund a charge that
   * receives an EFW, in order to avoid receiving a dispute later.
   */
  actionable: boolean;
  /** Time at which the object was created. */
  created: string;
}