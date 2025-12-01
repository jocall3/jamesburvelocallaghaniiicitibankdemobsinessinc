/**
 * =============================================================================
 * SOVEREIGN OS - GLOBAL TYPE DEFINITIONS
 * =============================================================================
 * This file contains global TypeScript type definitions used across the
 * Sovereign OS application.
 */

/**
 * =============================================================================
 * UTILITY TYPES
 * =============================================================================
 * Generic, reusable types for the Sovereign OS application.
 */

export type Nullable<T> = T | null;
export type Maybe<T> = T | undefined;
export type Id = string | number;
export type Timestamp = number; // Unix epoch time in seconds

/**
 * =============================================================================
 * CORE APPLICATION TYPES
 * =============================================================================
 * Types representing fundamental concepts within the Sovereign OS.
 */

export interface UserProfile {
  id: Id;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'es' | 'fr';
  notifications: {
    email: boolean;
    push: boolean;
  };
}

export interface NavigationItem {
  id: Id;
  label: string;
  icon?: string;
  path: string;
  children?: NavigationItem[];
}

/**
 * =============================================================================
 * AI AGENT & PROMPT TYPES (idgafAI Architecture)
 * =============================================================================
 * Types defining the structure for AI message interactions and agent personas
 * based on the canonical idgafAI system specification.
 */

export type AgentRole = 'system' | 'user' | 'assistant' | 'tool';

export interface ChatMessage {
  role: AgentRole;
  content: string;
  name?: string; // Used for function calling names or multi-agent identity
}

export type IdgafAIPersona = 'Analyst' | 'Trader' | 'Optimizer' | 'Root';

/**
 * Defines the structure for configuring a specific idgafAI sub-persona.
 */
export interface IdgafAIPersonaConfig {
  name: IdgafAIPersona;
  role: 'system';
  description: string; // High-level persona role (e.g., 'Interpret data, evaluate assumptions...')
  style: string; // Communication style (e.g., 'systematic, explicit uncertainty')
  output: string; // Expected output format (e.g., 'numbered findings, risk maps')
}

/**
 * Defines the canonical IDGAFAI System Instruction payload format, 
 * typically loaded from prompts/idgafai_ts.json or idgafai_full.txt.
 */
export interface IdgafAISystemInstruction {
  name: 'idgafAI_system';
  type: 'system';
  content: string; // The full or embedding-safe system instruction text
}

/**
 * =============================================================================
 * OPEN BANKING API - CORE TYPES (FINICITY)
 * =============================================================================
 * Core data models based on the Finicity Open Banking API. These are used
 * throughout the application to manage financial data.
 */

// --- Authentication ---

/**
 * A temporary access token for API requests.
 */
export interface AccessToken {
  /** The access token value */
  token: string;
}

// --- Customer & Consumer ---

/**
 * A customer enrolled in the system.
 */
export interface Customer {
  /** A Finicity customer ID */
  id: string;
  /** The customer's username, assigned by the partner */
  username: string;
  /** The customer's first name */
  firstName?: string;
  /** The customer's last name */
  lastName?: string;
  /** The type of customer ("active" or "testing") */
  type: 'active' | 'testing';
  /** A timestamp showing when the customer was created */
  createdDate: string; // String representation of Unix timestamp
}

/**
 * A consumer record associated with a customer, used for reporting.
 */
export interface Consumer {
  /** A Finicity consumer ID */
  id: string;
  /** The consumer's first name */
  firstName: string;
  /** The consumer's last name */
  lastName: string;
  /** The Finicity ID of the customer */
  customerId: number;
  /** The consumer's street address */
  address: string;
  /** The consumer's city */
  city: string;
  /** The consumer's state */
  state: string;
  /** The consumer's ZIP code */
  zip: string;
  /** The consumer's phone number */
  phone: string;
  /** The last 4 digits of the consumer's SSN */
  ssn: string;
  /** The consumer's birthday */
  birthday: {
    year: number;
    month: number;
    dayOfMonth: number;
  };
  /** The consumer's email address */
  email: string;
  /** A timestamp showing when the consumer was created */
  createdDate: Timestamp;
  /** A generational or academic suffix */
  suffix?: string;
}

// --- Institution ---

/**
 * A financial institution.
 */
export interface Institution {
  /** The institution ID */
  id: number;
  /** The name of the institution */
  name: string;
  /** The URL of the institution's primary home page */
  urlHomeApp?: string;
  /** Indicates if the institution is an OAuth connection */
  oauthEnabled: boolean;
  /** Institution's branding details */
  branding?: {
    logo?: string;
    alternateLogo?: string;
    icon?: string;
    primaryColor?: string;
    tile?: string;
  };
}

// --- Account ---

export type AccountType =
  | 'checking'
  | 'savings'
  | 'cd'
  | 'moneyMarket'
  | 'creditCard'
  | 'lineOfCredit'
  | 'investment'
  | 'investmentTaxDeferred'
  | 'employeeStockPurchasePlan'
  | 'ira'
  | '401k'
  | 'roth'
  | '403b'
  | '529plan'
  | 'rollover'
  | 'ugma'
  | 'utma'
  | 'keogh'
  | '457plan'
  | '401a'
  | 'brokerageAccount'
  | 'educationSavings'
  | 'healthSavingsAccount'
  | 'pension'
  | 'profitSharingPlan'
  | 'roth401k'
  | 'sepIRA'
  | 'simpleIRA'
  | 'thriftSavingsPlan'
  | 'variableAnnuity'
  | 'cryptocurrency'
  | 'mortgage'
  | 'loan'
  | 'studentLoan';

/**
 * A customer's bank account.
 */
export interface CustomerAccount {
  /** The account ID */
  id: string;
  /** The account number from the institution (obfuscated) */
  accountNumberDisplay: string;
  /** The account name from the institution */
  name: string;
  /** The cleared balance of the account as of `balanceDate` */
  balance?: number;
  /** The type of account */
  type: AccountType;
  /** "pending" or "active" */
  status: 'pending' | 'active';
  /** The Finicity ID of the customer */
  customerId: string;
  /** The Finicity ID of the institution */
  institutionId: string;
  /** A timestamp showing when the balance was captured */
  balanceDate?: Timestamp;
  /** A timestamp showing when the account was added to the system */
  createdDate: Timestamp;
  /** The currency code of the account */
  currency: string;
  /** The institution login ID */
  institutionLoginId: number;
  /** The available balance for the account */
  availableBalance?: number;
}

// --- Transaction ---

export type TransactionStatus = 'active' | 'pending' | 'shadow';
export type InvestmentTransactionType =
  | 'cancel'
  | 'purchaseToClose'
  | 'purchaseToCover'
  | 'contribution'
  | 'optionExercise'
  | 'optionExpiration'
  | 'fee'
  | 'soldToClose'
  | 'soldToOpen'
  | 'split'
  | 'transfer'
  | 'returnOfCapital'
  | 'income'
  | 'purchased'
  | 'sold'
  | 'dividendReinvest'
  | 'tax'
  | 'dividend'
  | 'reinvestOfIncome'
  | 'interest'
  | 'deposit'
  | 'otherInfo';

/**
 * A financial transaction for an account.
 */
export interface Transaction {
  /** The transaction ID */
  id: number;
  /** The total amount of the transaction */
  amount: number;
  /** The ID of the account */
  accountId: number;
  /** The ID of the customer */
  customerId: number;
  /** The status of the transaction */
  status: TransactionStatus;
  /** The description of the transaction from the institution */
  description: string;
  /** The memo field of the transaction */
  memo?: string;
  /** A timestamp showing when the transaction was posted or cleared */
  postedDate?: Timestamp;
  /** A timestamp showing when the transaction occurred */
  transactionDate?: Timestamp;
  /** A timestamp showing when the transaction was added to the system */
  createdDate: Timestamp;
  /** Categorization details */
  categorization?: {
    normalizedPayeeName: string;
    category: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country: string;
  };
  /** Investment-specific transaction type */
  investmentTransactionType?: InvestmentTransactionType;
}

// --- Reports ---

export type ReportType =
  | 'voi'
  | 'voa'
  | 'voaHistory'
  | 'history'
  | 'voieTxVerify'
  | 'voieWithReport'
  | 'voieWithInterview'
  | 'paystatement'
  | 'preQualVoa'
  | 'assetSummary'
  | 'voie'
  | 'transactions'
  | 'statement'
  | 'voiePayroll'
  | 'voeTransactions'
  | 'cfrp' // Cash Flow Report - Personal
  | 'cfrb'; // Cash Flow Report - Business

export type ReportStatus = 'inProgress' | 'success' | 'failure';

/**
 * Common properties for all generated reports.
 */
export interface BaseReportInfo {
  /** A report ID */
  id: string;
  /** A unique identifier that will be consistent across all reports for the same customer */
  portfolioId: string;
  /** The type of customer */
  customerType: 'active' | 'testing';
  /** The customer ID */
  customerId: number;
  /** Finicity indicator to track all activity associated with this report */
  requestId: string;
  /** Name of a Finicity partner */
  requesterName: string;
  /** A timestamp of when the report was created */
  createdDate: Timestamp;
  /** The title of the report */
  title: string;
  /** The consumer ID */
  consumerId: string;
  /** The last 4 digits of the consumer's SSN */
  consumerSsn: string;
  /** The report type */
  type: ReportType;
  /** The report generation status */
  status: ReportStatus;
}

/**
 * A summary of a generated report.
 */
export interface ReportSummary {
  id: string;
  requestId: string;
  requesterName: string;
  createdDate: Timestamp;
  consumerId?: string;
  consumerSsn?: string;
  type: ReportType;
  status: ReportStatus;
}

/**
 * A portfolio of the most recently generated reports for a customer or consumer.
 */
export interface PortfolioSummary {
  /** A portfolio ID */
  portfolioId: string;
  /** A list of reports in the portfolio */
  reports: ReportSummary[];
}

// --- Connect ---

/**
 * Parameters for generating a Connect URL.
 */
export interface ConnectParameters {
  partnerId: string;
  customerId: string;
  consumerId?: string;
  redirectUri?: string;
  webhook?: string;
  webhookContentType?: 'application/json' | 'application/xml';
  experience?: string;
  fromDate?: Timestamp;
  reportCustomFields?: ReportCustomField[];
}

/**
 * A custom field to be included in a report.
 */
export interface ReportCustomField {
  label: string;
  value: string;
  shown: boolean;
}

/**
 * A generated Connect URL.
 */
export interface ConnectUrl {
  /** The generated URL to be used for the Connect session */
  link: string;
}