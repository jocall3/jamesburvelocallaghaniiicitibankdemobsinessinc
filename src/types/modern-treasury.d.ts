/**
 * The ID of one of your accounting categories. Note that these
 * will only be accessible if your accounting system has been connected.
 */
export interface Accounting {
  /**
   * The ID of one of your accounting categories. Note that these
   * will only be accessible if your accounting system has been connected.
   */
  account_id?: string | null;
  /**
   * The ID of one of the class objects in your accounting system.
   * Class objects track segments of your business independent of client or
   * project. Note that these will only be accessible if your accounting system
   * has been connected.
   */
  class_id?: string | null;
}

export type AccountDetailAccountNumberType = "clabe" | "iban" | "other" | "pan" | "wallet_address";

export interface AccountDetail {
  id: string;
  object: string;
  /**
   * This field will be true if this object exists in the live environment
   * or false if it exists in the test environment.
   */
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  /**
   * The account number for the bank account.
   */
  account_number: string;
  /**
   * One of `iban`, `clabe`, `wallet_address`, or `other`. Use `other`
   * if the bank account number is in a generic format.
   */
  account_number_type: AccountDetailAccountNumberType;
  /**
   * The last 4 digits of the account_number.
   */
  account_number_safe: string;
}

export interface AccountDetailCreateRequest {
  /**
   * The account number for the bank account.
   */
  account_number: string;
  /**
   * One of `iban`, `clabe`, `wallet_address`, or `other`. Use `other`
   * if the bank account number is in a generic format.
   */
  account_number_type?: AccountDetailAccountNumberType;
}

export interface Address {
  id: string;
  object: string;
  /**
   * This field will be true if this object exists in the live environment
   * or false if it exists in the test environment.
   */
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  line1: string | null;
  line2: string | null;
  /**
   * Locality or City.
   */
  locality: string | null;
  /**
   * Region or State.
   */
  region: string | null;
  /**
   * The postal code of the address.
   */
  postal_code: string | null;
  /**
   * Country code conforms to [ISO 3166-1 alpha-2]
   */
  country: string | null;
}

export interface AddressRequest {
  line1?: string | null;
  line2?: string | null;
  /**
   * Locality or City.
   */
  locality?: string | null;
  /**
   * Region or State.
   */
  region?: string | null;
  /**
   * The postal code of the address.
   */
  postal_code?: string | null;
  /**
   * Country code conforms to [ISO 3166-1 alpha-2]
   */
  country?: string | null;
}

export interface AsyncResponse {
  id: string;
  object: string;
}

export type BalanceReportType = "intraday" | "other" | "previous_day" | "real_time";

export interface BalanceReport {
  id: string;
  object: string;
  /**
   * This field will be true if this object exists in the live environment
   * or false if it exists in the test environment.
   */
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  /**
   * The specific type of balance report. One of `intraday`, `previous_day`,
   * `real_time`, or `other`.
   */
  balance_report_type: BalanceReportType;
  /**
   * The date of the balance report in local time.
   */
  as_of_date: string;
  /**
   * The time (24-hour clock) of the balance report in local time.
   */
  as_of_time: string | null;
  /**
   * An array of `Balance` objects.
   */
  balances: Balance[];
  /**
   * The ID of one of your organization's Internal Accounts.
   */
  internal_account_id: string;
}

export type BalanceType =
  | "closing_available"
  | "closing_ledger"
  | "current_available"
  | "current_ledger"
  | "opening_available"
  | "opening_available_next_business_day"
  | "opening_ledger"
  | "other";

export type VendorCodeType =
  | "bai2"
  | "bankprov"
  | "bnk_dev"
  | "cleartouch"
  | "cross_river"
  | "currencycloud"
  | "dc_bank"
  | "dwolla"
  | "evolve"
  | "goldman_sachs"
  | "iso20022"
  | "jpmc"
  | "mx"
  | "signet"
  | "silvergate"
  | "swift"
  | "us_bank";

export interface Balance {
  id: string;
  object: string;
  /**
   * This field will be true if this object exists in the live environment
   * or false if it exists in the test environment.
   */
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  /**
   * The balance amount.
   */
  amount: number;
  /**
   * The currency of the balance.
   */
  currency: Currency;
  /**
   * The specific type of balance reported. One of `opening_ledger`,
   * `closing_ledger`, `current_ledger`, `opening_available`, `opening_available_next_business_day`,
   * `closing_available`, `current_available`, or `other`.
   */
  balance_type: BalanceType;
  /**
   * The code used by the bank when reporting this specific balance.
   */
  vendor_code: string;
  /**
   * The code used by the bank when reporting this specific balance.
   */
  vendor_code_type: VendorCodeType | null;
}

export interface Connection {
  id: string;
  object: string;
  /**
   * This field will be true if this object exists in the live environment
   * or false if it exists in the test environment.
   */
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  /**
   * Unique identifier for the bank or vendor.
   */
  vendor_id: string;
  /**
   * An identifier given to this connection by the bank.
   */
  vendor_customer_id: string | null;
  /**
   * A human-friendly name for the bank or vendor.
   */
  vendor_name: string;
}

export type ContactIdentifierType = "email" | "phone_number" | "website";

export interface ContactDetail {
  id: string;
  object: string;
  /**
   * This field will be true if this object exists in the live environment
   * or false if it exists in the test environment.
   */
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  contact_identifier: string;
  contact_identifier_type: ContactIdentifierType;
}

export interface ContactDetailCreateRequest {
  contact_identifier?: string;
  contact_identifier_type?: ContactIdentifierType;
}

export type ExternalAccountType =
  | "cash"
  | "checking"
  | "loan"
  | "non_resident"
  | "other"
  | "overdraft"
  | "savings";

export type PartyType = "business" | "individual";

export type VerificationStatus = "pending_verification" | "unverified" | "verified";

export interface CounterpartyAccount {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  account_type: ExternalAccountType;
  party_type: PartyType | null;
  party_address: Address;
  name: string | null;
  account_details: AccountDetail[];
  routing_details: RoutingDetail[];
  metadata: Record<string, string>;
  party_name: string;
  contact_details: ContactDetail[];
  verification_status: VerificationStatus;
}

export interface Counterparty {
  id: string;
  object: string;
  /**
   * This field will be true if this object exists in the live environment
   * or false if it exists in the test environment.
   */
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  /**
   * A human friendly name for this counterparty.
   */
  name: string | null;
  /**
   * The accounts for this counterparty.
   */
  accounts: CounterpartyAccount[];
  /**
   * The counterparty's email.
   */
  email: string | null;
  /**
   * Additional data represented as key-value pairs. Both the key
   * and value must be strings.
   */
  metadata: Record<string, string>;
  /**
   * Send an email to the counterparty whenever an associated payment
   * order is sent to the bank.
   */
  send_remittance_advice: boolean;
}

export type CollectAccountDirection = "credit" | "debit";
export type CollectAccountField =
  | "name"
  | "nameOnAccount"
  | "taxpayerIdentifier"
  | "accountType"
  | "accountNumber"
  | "ibanNumber"
  | "clabeNumber"
  | "walletAddress"
  | "panNumber"
  | "routingNumber"
  | "abaWireRoutingNumber"
  | "swiftCode"
  | "auBsb"
  | "caCpa"
  | "cnaps"
  | "gbSortCode"
  | "inIfsc"
  | "myBranchCode"
  | "brCodigo"
  | "routingNumberType"
  | "address";

export interface CounterpartyCollectAccountRequest {
  /**
   * One of `credit` or `debit`. Use `credit` when you want to pay
   * a counterparty. Use `debit` when you need to charge a counterparty. This
   * field helps us send a more tailored email to your counterparties."
   */
  direction: CollectAccountDirection;
  /**
   * By default, Modern Treasury will send an email to your counterparty
   * that includes a link to the form they must fill out. However, if you would
   * like to send the counterparty the link, you can set this parameter to
   * `false`. The JSON body will include the link to the secure Modern Treasury
   * form.
   */
  send_email?: boolean;
  /**
   * The list of fields you want on the form. This field is optional
   * and if it is not set, will default to [\"nameOnAccount\", \"accountType\",
   * \"accountNumber\", \"routingNumber\", \"address\"]. The full list of options
   * is [\"name\", \"nameOnAccount\", \"taxpayerIdentifier\", \"accountType\",
   * \"accountNumber\", \"routingNumber\", \"address\", \"ibanNumber\", \"swiftCode\"].
   */
  fields?: CollectAccountField[];
  /**
   * The URL you want your customer to visit upon filling out the
   * form. By default, they will be sent to a Modern Treasury landing page.
   * This must be a valid HTTPS URL if set.
   */
  custom_redirect?: string;
}

export interface CounterpartyCollectAccountResponse {
  /**
   * The id of the existing counterparty.
   */
  id: string;
  /**
   * This field will be `true` if an email requesting account details
   * has already been sent to this counterparty.
   */
  is_resend: boolean;
  /**
   * This is the link to the secure Modern Treasury form. By default,
   * Modern Treasury will send an email to your counterparty that includes
   * a link to this form. However, if `send_email` is passed as `false` in
   * the body then Modern Treasury will not send the email and you can send
   * it to the counterparty directly.
   */
  form_link: string;
}

export type PaymentType =
  | "ach"
  | "au_becs"
  | "bacs"
  | "book"
  | "card"
  | "check"
  | "eft"
  | "cross_border"
  | "interac"
  | "masav"
  | "neft"
  | "provxchange"
  | "rtp"
  | "sen"
  | "sepa"
  | "signet"
  | "wire";

export type RoutingNumberType =
  | "aba"
  | "swift"
  | "au_bsb"
  | "ca_cpa"
  | "cnaps"
  | "gb_sort_code"
  | "in_ifsc"
  | "my_branch_code"
  | "br_codigo";

export interface CounterpartyCreateRequestAccount {
  account_type?: ExternalAccountType;
  party_type?: PartyType | null;
  party_address?: AddressRequest;
  name?: string | null;
  account_details?: {
    account_number: string;
    account_number_type?: "iban" | "clabe" | "wallet_address" | "pan" | "other";
  }[];
  routing_details?: {
    routing_number: string;
    routing_number_type: RoutingNumberType;
    payment_type?: PaymentType;
  }[];
  metadata?: Record<string, string>;
  party_name?: string;
  party_identifier?: string;
  plaid_processor_token?: string;
  contact_details?: ContactDetailCreateRequest[];
}

export interface CounterpartyCreateRequest {
  /**
   * A human friendly name for this counterparty.
   */
  name: string | null;
  /**
   * The accounts for this counterparty.
   */
  accounts?: CounterpartyCreateRequestAccount[];
  /**
   * The counterparty's email.
   */
  email?: string | null;
  /**
   * Additional data represented as key-value pairs. Both the key
   * and value must be strings.
   */
  metadata?: Record<string, string>;
  /**
   * Send an email to the counterparty whenever an associated payment
   * order is sent to the bank.
   */
  send_remittance_advice?: boolean;
  accounting?: {
    /**
     * An optional type to auto-sync the counterparty to your
     * ledger. Either `customer` or `vendor`.
     */
    type?: "customer" | "vendor";
  };
  /**
   * An optional type to auto-sync the counterparty to your ledger.
   * Either `customer` or `vendor`.
   * @deprecated
   */
  ledger_type?: "customer" | "vendor";
  /**
   * Either a valid SSN or EIN.
   */
  taxpayer_identifier?: string;
}

export interface CounterpartyUpdateRequest {
  /**
   * A new name for the counterparty. Will only update if passed.
   */
  name?: string;
  /**
   * A new email for the counterparty.
   */
  email?: string;
  /**
   * Additional data in the form of key-value pairs. Pairs can be
   * removed by passing an empty string or `null` as the value.
   */
  metadata?: Record<string, string>;
  /**
   * If this is `true`, Modern Treasury will send an email to the
   * counterparty whenever an associated payment order is sent to the bank.
   */
  send_remittance_advice?: boolean;
  /**
   * Either a valid SSN or EIN.
   */
  taxpayer_identifier?: string;
}

/**
 * Three-letter ISO currency code.
 */
export type Currency =
  | "AED" | "AFN" | "ALL" | "AMD" | "ANG" | "AOA" | "ARS" | "AUD" | "AWG" | "AZN" | "BAM" | "BBD" | "BCH"
  | "BDT" | "BGN" | "BHD" | "BIF" | "BMD" | "BND" | "BOB" | "BRL" | "BSD" | "BTC" | "BTN" | "BWP" | "BYN"
  | "BYR" | "BZD" | "CAD" | "CDF" | "CHF" | "CLF" | "CLP" | "CNH" | "CNY" | "COP" | "CRC" | "CUC" | "CUP"
  | "CVE" | "CZK" | "DJF" | "DKK" | "DOP" | "DZD" | "EEK" | "EGP" | "ERN" | "ETB" | "EUR" | "FJD" | "FKP"
  | "GBP" | "GBX" | "GEL" | "GGP" | "GHS" | "GIP" | "GMD" | "GNF" | "GTQ" | "GYD" | "HKD" | "HNL" | "HRK"
  | "HTG" | "HUF" | "IDR" | "ILS" | "IMP" | "INR" | "IQD" | "IRR" | "ISK" | "JEP" | "JMD" | "JOD" | "JPY"
  | "KES" | "KGS" | "KHR" | "KMF" | "KPW" | "KRW" | "KWD" | "KYD" | "KZT" | "LAK" | "LBP" | "LKR" | "LRD"
  | "LSL" | "LTL" | "LVL" | "LYD" | "MAD" | "MDL" | "MGA" | "MKD" | "MMK" | "MNT" | "MOP" | "MRO" | "MRU"
  | "MTL" | "MUR" | "MVR" | "MWK" | "MXN" | "MYR" | "MZN" | "NAD" | "NGN" | "NIO" | "NOK" | "NPR" | "NZD"
  | "OMR" | "PAB" | "PEN" | "PGK" | "PHP" | "PKR" | "PLN" | "PYG" | "QAR" | "RON" | "RSD" | "RUB" | "RWF"
  | "SAR" | "SBD" | "SCR" | "SDG" | "SEK" | "SGD" | "SHP" | "SKK" | "SLL" | "SOS" | "SRD" | "SSP" | "STD"
  | "SVC" | "SYP" | "SZL" | "THB" | "TJS" | "TMM" | "TMT" | "TND" | "TOP" | "TRY" | "TTD" | "TWD" | "TZS"
  | "UAH" | "UGX" | "USD" | "UYU" | "UZS" | "VEF" | "VES" | "VND" | "VUV" | "WST" | "XAF" | "XAG" | "XAU"
  | "XBA" | "XBB" | "XBC" | "XBD" | "XCD" | "XDR" | "XFU" | "XOF" | "XPD" | "XPF" | "XPT" | "XTS" | "YER"
  | "ZAR" | "ZMK" | "ZMW" | "ZWD" | "ZWL" | "ZWN" | "ZWR";

export type DocumentableType =
  | "case"
  | "counterparty"
  | "expected_payment"
  | "external_account"
  | "internal_account"
  | "organization"
  | "paper_item"
  | "payment_order"
  | "transaction";

export interface Document {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  document_type: string | null;
  documentable_id: string;
  documentable_type: DocumentableType;
  document_details: DocumentDetail[];
  file: {
    size: number;
    filename: string;
    content_type: string;
  };
}

export interface DocumentCreateRequest {
  document_type?: string;
  file: string; // format: binary
}

export interface DocumentDetail {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  document_identifier_type: string;
  document_identifier: string;
}

export interface ErrorMessage {
  errors: {
    code: "parameter_invalid" | "parameter_missing" | "resource_not_found" | "not_found" | "forbidden" | "invalid_ip" | "invalid_key" | "header_invalid" | "expired_key";
    message: string;
    parameter: string;
  };
}

export interface Event {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  resource: string;
  event_name: string;
  event_time: string;
  data: Record<string, any>;
  entity_id: string;
}

export type ExpectedPaymentStatus = "archived" | "reconciled" | "unreconciled";
export type ExpectedPaymentReconciliationMethod = "automatic" | "manual";

export interface ExpectedPayment {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  amount_upper_bound: number;
  amount_lower_bound: number;
  direction: "credit" | "debit";
  internal_account_id: string;
  type: PaymentType | null;
  currency: Currency;
  date_upper_bound: string | null;
  date_lower_bound: string | null;
  description: string | null;
  statement_descriptor: string | null;
  metadata: Record<string, string>;
  counterparty_id: string | null;
  remittance_information: string | null;
  transaction_id: string | null;
  transaction_line_item_id: string | null;
  status: ExpectedPaymentStatus;
  reconciliation_method: ExpectedPaymentReconciliationMethod | null;
  ledger_transaction_id: string | null;
}

export interface ExpectedPaymentCreateRequest {
  amount_upper_bound: number;
  amount_lower_bound: number;
  direction: "credit" | "debit";
  internal_account_id: string;
  type?: PaymentType | null;
  currency?: Currency;
  date_upper_bound?: string | null;
  date_lower_bound?: string | null;
  description?: string | null;
  statement_descriptor?: string | null;
  metadata?: Record<string, string>;
  counterparty_id?: string | null;
  remittance_information?: string | null;
  line_items?: LineItemRequest[];
}

export interface ExpectedPaymentUpdateRequest {
  amount_upper_bound?: number;
  amount_lower_bound?: number;
  direction?: "credit" | "debit";
  internal_account_id?: string;
  type?: PaymentType | null;
  currency?: Currency;
  date_upper_bound?: string | null;
  date_lower_bound?: string | null;
  description?: string | null;
  statement_descriptor?: string | null;
  metadata?: Record<string, string>;
  counterparty_id?: string | null;
  remittance_information?: string | null;
}

export interface ExternalAccount {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  account_type: ExternalAccountType;
  party_type: PartyType | null;
  party_address: Address;
  name: string | null;
  counterparty_id: string | null;
  account_details: AccountDetail[];
  routing_details: RoutingDetail[];
  metadata: Record<string, string>;
  party_name: string;
  contact_details: ContactDetail[];
  verification_status: VerificationStatus;
}

export interface ExternalAccountCompleteVerificationRequest {
  amounts?: number[];
}

export interface ExternalAccountCreateRequest {
  account_type?: ExternalAccountType;
  party_type?: PartyType | null;
  party_address?: AddressRequest;
  name?: string | null;
  counterparty_id: string | null;
  account_details?: {
    account_number: string;
    account_number_type?: "iban" | "clabe" | "wallet_address" | "pan" | "other";
  }[];
  routing_details?: {
    routing_number: string;
    routing_number_type: RoutingNumberType;
    payment_type?: PaymentType;
  }[];
  metadata?: Record<string, string>;
  party_name?: string;
  party_identifier?: string;
  plaid_processor_token?: string;
  contact_details?: ContactDetailCreateRequest[];
}

export interface ExternalAccountUpdateRequest {
  party_type?: PartyType | null;
  account_type?: ExternalAccountType;
  counterparty_id?: string | null;
  name?: string | null;
  party_name?: string;
  party_address?: AddressRequest;
  metadata?: Record<string, string>;
}

export interface ExternalAccountVerifyRequest {
  originating_account_id: string;
  payment_type: PaymentType;
  currency?: Currency;
}

export interface IncomingPaymentDetailUpdateRequest {
  metadata?: Record<string, string>;
}

export type IncomingPaymentDetailType =
  | "ach"
  | "book"
  | "check"
  | "eft"
  | "interac"
  | "rtp"
  | "sepa"
  | "signet"
  | "wire";

export type IncomingPaymentDetailStatus = "completed" | "pending" | "returned";

export interface IncomingPaymentDetail {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  internal_account_id: string;
  virtual_account_id: string | null;
  virtual_account: VirtualAccount | null;
  transaction_line_item_id: string | null;
  transaction_id: string | null;
  type: IncomingPaymentDetailType;
  data: Record<string, any>;
  amount: number;
  currency: Currency;
  direction: "credit" | "debit";
  status: IncomingPaymentDetailStatus;
  metadata: Record<string, string>;
  as_of_date: string;
  vendor_id: string | null;
}

export interface InternalAccount {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  account_type: ExternalAccountType | null;
  party_name: string;
  party_type: PartyType | null;
  party_address: Address;
  name: string | null;
  account_details: AccountDetail[];
  routing_details: RoutingDetail[];
  connection: Connection;
  currency: Currency;
  metadata: Record<string, string>;
  parent_account_id: string | null;
  counterparty_id: string | null;
}

export interface InternalAccountCreateRequest {
  connection_id: string;
  name: string;
  party_name: string;
  party_address: {
    line1: string;
    line2?: string;
    locality: string;
    region: string;
    postal_code: string;
    country: string;
  };
  currency: "USD" | "CAD";
  entity_id?: string;
  parent_account_id?: string;
  counterparty_id?: string;
}

export interface InternalAccountUpdateRequest {
  name?: string;
  metadata?: Record<string, string>;
  parent_account_id?: string;
  counterparty_id?: string;
}

export interface Ledger {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  name: string;
  description: string | null;
  metadata: Record<string, string>;
}

export interface LedgerCreateRequest {
  name: string;
  description?: string | null;
  metadata?: Record<string, string>;
}

export interface LedgerUpdateRequest {
  name?: string;
  description?: string | null;
  metadata?: Record<string, string>;
}

export type NormalBalance = "credit" | "debit";

export interface LedgerAccount {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  name: string;
  description: string | null;
  normal_balance: NormalBalance;
  balances: LedgerBalances;
  lock_version: number;
  ledger_id: string;
  metadata: Record<string, string>;
}

export interface LedgerAccountCreateRequest {
  name: string;
  description?: string | null;
  normal_balance: NormalBalance;
  ledger_id: string;
  currency: string;
  currency_exponent?: number | null;
  metadata?: Record<string, string>;
}

export interface LedgerAccountUpdateRequest {
  name?: string;
  description?: string | null;
  normal_balance?: NormalBalance;
  metadata?: Record<string, string>;
}

export interface LedgerAccountCategory {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  name: string;
  description: string | null;
  metadata: Record<string, string>;
  ledger_id: string;
  normal_balance: NormalBalance;
  balances: LedgerBalances;
}

export interface LedgerAccountCategoryCreateRequest {
  name: string;
  description?: string | null;
  metadata?: Record<string, string>;
  currency: string;
  currency_exponent?: number | null;
  ledger_id: string;
  normal_balance: NormalBalance;
}

export interface LedgerAccountCategoryUpdateRequest {
  name?: string;
  description?: string | null;
  metadata?: Record<string, string>;
}

export type LedgerAccountPayoutStatus = "archived" | "archiving" | "pending" | "posted" | "processing";

export interface LedgerAccountPayout {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  description: string | null;
  status: LedgerAccountPayoutStatus;
  payout_ledger_account_id: string;
  funding_ledger_account_id: string;
  effective_at_upper_bound: string;
  ledger_transaction_id: string | null;
  amount: number | null;
  currency: string;
  currency_exponent: number | null;
  metadata: Record<string, string>;
}

export interface LedgerAccountPayoutCreateRequest {
  description?: string | null;
  status?: "pending" | "posted" | null;
  payout_ledger_account_id: string;
  funding_ledger_account_id: string;
  effective_at_upper_bound?: string | null;
  metadata?: Record<string, string>;
}

export interface LedgerAccountPayoutUpdateRequest {
  description?: string | null;
  status?: "posted" | "archived";
  metadata?: Record<string, string>;
}

export interface LedgerBalance {
  credits: number;
  debits: number;
  amount: number;
  currency: string;
  currency_exponent: number;
}

export interface LedgerBalances {
  pending_balance: LedgerBalance;
  posted_balance: LedgerBalance;
  available_balance: LedgerBalance;
}

export type LedgerEntryDirection = "credit" | "debit";
export type LedgerEntryStatus = "archived" | "pending" | "posted";

export interface LedgerEntry {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  amount: number;
  direction: LedgerEntryDirection;
  status: LedgerEntryStatus;
  ledger_account_id: string;
  ledger_account_lock_version: number | null;
  ledger_account_currency: string;
  ledger_account_currency_exponent: number;
  ledger_transaction_id: string;
  resulting_ledger_account_balances: LedgerBalances | null;
}

export interface LedgerEntryCreateRequest {
  amount: number;
  direction: LedgerEntryDirection;
  ledger_account_id: string;
  lock_version?: number | null;
  pending_balance_amount?: Record<string, number> | null;
  posted_balance_amount?: Record<string, number> | null;
  available_balance_amount?: Record<string, number> | null;
  show_resulting_ledger_account_balances?: boolean | null;
}

export interface LedgerEntryOfTransactionVersion {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  amount: number;
  direction: LedgerEntryDirection;
  status: LedgerEntryStatus;
  ledger_account_id: string;
  ledger_account_lock_version: number | null;
  ledger_account_currency: string;
  ledger_account_currency_exponent: number;
  ledger_transaction_id: string;
  resulting_ledger_account_balances: LedgerBalances | null;
}

export type LedgerTransactionStatus = "archived" | "pending" | "posted";
export type LedgerableType =
  | "counterparty"
  | "expected_payment"
  | "incoming_payment_detail"
  | "internal_account"
  | "line_item"
  | "paper_item"
  | "payment_order"
  | "payment_order_attempt"
  | "return"
  | "reversal";

export interface LedgerTransaction {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  description: string | null;
  status: LedgerTransactionStatus;
  metadata: Record<string, string>;
  effective_at: string;
  effective_date: string;
  ledger_entries: LedgerEntry[];
  posted_at: string | null;
  ledger_id: string;
  ledgerable_type: LedgerableType | null;
  ledgerable_id: string | null;
  external_id: string | null;
}

export interface LedgerTransactionVersion {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  ledger_transaction_id: string;
  description: string | null;
  status: LedgerTransactionStatus;
  metadata: Record<string, string>;
  effective_date: string;
  ledger_entries: LedgerEntryOfTransactionVersion[];
  posted_at: string | null;
  ledger_id: string;
  ledgerable_type: LedgerableType | null;
  ledgerable_id: string | null;
  external_id: string | null;
  version: number;
}

export interface LedgerTransactionCreateRequest {
  description?: string | null;
  status?: LedgerTransactionStatus;
  metadata?: Record<string, string>;
  effective_date: string;
  ledger_entries: LedgerEntryCreateRequest[];
  external_id?: string;
  ledgerable_type?: LedgerableType;
  ledgerable_id?: string;
}

export interface LedgerTransactionUpdateRequest {
  description?: string | null;
  status?: LedgerTransactionStatus;
  metadata?: Record<string, string>;
  ledger_entries?: LedgerEntryCreateRequest[];
}

export type ItemizableType = "ExpectedPayment" | "PaymentOrder";

export interface LineItem {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  itemizable_id: string;
  itemizable_type: ItemizableType;
  amount: number;
  description: string | null;
  metadata: Record<string, string>;
  accounting: Accounting;
  accounting_category_id: string | null;
  accounting_ledger_class_id: string | null;
}

export interface LineItemRequest {
  amount: number;
  metadata?: Record<string, string>;
  description?: string | null;
  accounting_category_id?: string | null;
}

export interface LineItemUpdateRequest {
  metadata?: Record<string, string>;
}

export type PaperItemStatus = "completed" | "pending" | "returned";

export interface PaperItem {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  transaction_line_item_id: string | null;
  transaction_id: string | null;
  status: PaperItemStatus;
  lockbox_number: string;
  deposit_date: string;
  amount: number;
  currency: Currency;
  account_number: string | null;
  account_number_safe: string | null;
  routing_number: string | null;
  check_number: string | null;
  remitter_name: string | null;
  memo_field: string | null;
}

export type PaymentOrderSubtype = "CCD" | "CIE" | "CTX" | "IAT" | "PPD" | "TEL" | "WEB";
export type PaymentOrderPriority = "high" | "normal";
export type PaymentOrderChargeBearer = "shared" | "sender" | "receiver";
export type PaymentOrderForeignExchangeIndicator = "fixed_to_variable" | "variable_to_fixed";
export type PaymentOrderStatus =
  | "approved"
  | "cancelled"
  | "completed"
  | "denied"
  | "failed"
  | "needs_approval"
  | "pending"
  | "processing"
  | "returned"
  | "reversed"
  | "sent";

export interface PaymentOrder {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  type: PaymentType;
  subtype: PaymentOrderSubtype | null;
  amount: number;
  direction: "credit" | "debit";
  priority: PaymentOrderPriority;
  originating_account_id: string;
  receiving_account_id: string;
  accounting: Accounting;
  /** @deprecated */
  accounting_category_id: string | null;
  /** @deprecated */
  accounting_ledger_class_id: string | null;
  currency: Currency;
  effective_date: string;
  description: string | null;
  statement_descriptor: string | null;
  remittance_information: string | null;
  purpose: string | null;
  metadata: Record<string, string>;
  charge_bearer: PaymentOrderChargeBearer | null;
  foreign_exchange_indicator: PaymentOrderForeignExchangeIndicator | null;
  foreign_exchange_contract: string | null;
  nsf_protected: boolean;
  originating_party_name: string | null;
  ultimate_originating_party_name: string | null;
  ultimate_originating_party_identifier: string | null;
  ultimate_receiving_party_name: string | null;
  ultimate_receiving_party_identifier: string | null;
  send_remittance_advice: boolean | null;
  expires_at: string | null;
  status: PaymentOrderStatus;
  /** @deprecated */
  receiving_account: (ExternalAccount | InternalAccount) | null;
  receiving_account_type: "internal_account" | "external_account";
  counterparty_id: string | null;
  transaction_ids: string[];
  ledger_transaction_id: string | null;
  current_return: Return | null;
  transaction_monitoring_enabled: boolean;
  compliance_rule_metadata: Record<string, any> | null;
  reference_numbers: PaymentReference[];
  vendor_failure_reason: string | null;
  decision_id: string | null;
}

export interface PaymentOrderCreateReceivingAccount {
  account_type?: ExternalAccountType;
  party_type?: PartyType | null;
  party_address?: AddressRequest;
  name?: string | null;
  account_details?: {
    account_number: string;
    account_number_type?: "iban" | "clabe" | "wallet_address" | "pan" | "other";
  }[];
  routing_details?: {
    routing_number: string;
    routing_number_type: RoutingNumberType;
    payment_type?: PaymentType;
  }[];
  metadata?: Record<string, string>;
  party_name?: string;
  party_identifier?: string;
  plaid_processor_token?: string;
  contact_details?: ContactDetailCreateRequest[];
}

export interface PaymentOrderCreateRequest {
  type: PaymentType;
  subtype?: PaymentOrderSubtype | null;
  amount: number;
  direction: "credit" | "debit";
  priority?: PaymentOrderPriority;
  originating_account_id: string;
  receiving_account_id?: string;
  accounting?: Accounting;
  /** @deprecated */
  accounting_category_id?: string | null;
  /** @deprecated */
  accounting_ledger_class_id?: string | null;
  currency?: Currency;
  effective_date?: string;
  description?: string | null;
  statement_descriptor?: string | null;
  remittance_information?: string | null;
  purpose?: string | null;
  metadata?: Record<string, string>;
  charge_bearer?: PaymentOrderChargeBearer | null;
  foreign_exchange_indicator?: PaymentOrderForeignExchangeIndicator | null;
  foreign_exchange_contract?: string | null;
  nsf_protected?: boolean;
  originating_party_name?: string | null;
  ultimate_originating_party_name?: string | null;
  ultimate_originating_party_identifier?: string | null;
  ultimate_receiving_party_name?: string | null;
  ultimate_receiving_party_identifier?: string | null;
  send_remittance_advice?: boolean | null;
  expires_at?: string | null;
  fallback_type?: "ach";
  receiving_account?: PaymentOrderCreateReceivingAccount;
  ledger_transaction?: LedgerTransactionCreateRequest;
  line_items?: LineItemRequest[];
  transaction_monitoring_enabled?: boolean;
  documents?: DocumentCreateRequest[];
}

export interface PaymentOrderAsyncCreateRequest extends PaymentOrderCreateRequest {}

export interface PaymentOrderUpdateRequest {
  type?: PaymentType;
  subtype?: PaymentOrderSubtype | null;
  amount?: number;
  direction?: "credit" | "debit";
  priority?: PaymentOrderPriority;
  originating_account_id?: string;
  receiving_account_id?: string;
  accounting?: Accounting;
  /** @deprecated */
  accounting_category_id?: string | null;
  /** @deprecated */
  accounting_ledger_class_id?: string | null;
  currency?: Currency;
  effective_date?: string;
  description?: string | null;
  statement_descriptor?: string | null;
  remittance_information?: string | null;
  purpose?: string | null;
  metadata?: Record<string, string>;
  charge_bearer?: PaymentOrderChargeBearer | null;
  foreign_exchange_indicator?: PaymentOrderForeignExchangeIndicator | null;
  foreign_exchange_contract?: string | null;
  nsf_protected?: boolean;
  originating_party_name?: string | null;
  ultimate_originating_party_name?: string | null;
  ultimate_originating_party_identifier?: string | null;
  ultimate_receiving_party_name?: string | null;
  ultimate_receiving_party_identifier?: string | null;
  send_remittance_advice?: boolean | null;
  expires_at?: string | null;
  status?: PaymentOrderStatus;
  counterparty_id?: string | null;
  fallback_type?: "ach";
  receiving_account?: PaymentOrderCreateReceivingAccount;
  line_items?: LineItemRequest[];
}

export type PaymentReferenceNumberType =
  | "ach_original_trace_number" | "ach_trace_number" | "bankprov_payment_activity_date"
  | "bankprov_payment_id" | "bnk_dev_prenotification_id" | "bnk_dev_transfer_id"
  | "bofa_end_to_end_id" | "bofa_transaction_id" | "check_number" | "cross_river_payment_id"
  | "cross_river_transaction_id" | "currencycloud_conversion_id" | "currencycloud_payment_id"
  | "dc_bank_transaction_id" | "dwolla_transaction_id" | "eft_trace_number" | "fedwire_imad"
  | "fedwire_omad" | "first_republic_internal_id" | "goldman_sachs_collection_request_id"
  | "goldman_sachs_end_to_end_id" | "goldman_sachs_payment_request_id" | "goldman_sachs_request_id"
  | "goldman_sachs_unique_payment_id" | "interac_message_id" | "jpmc_ccn"
  | "jpmc_customer_reference_id" | "jpmc_end_to_end_id" | "jpmc_firm_root_id" | "jpmc_p3_id"
  | "jpmc_payment_batch_id" | "jpmc_payment_information_id" | "lob_check_id" | "other"
  | "partial_swift_mir" | "pnc_clearing_reference" | "pnc_instruction_id"
  | "pnc_multipayment_id" | "pnc_payment_trace_id" | "rtp_instruction_id"
  | "signet_api_reference_id" | "signet_confirmation_id" | "signet_request_id"
  | "silvergate_payment_id" | "swift_mir" | "swift_uetr" | "usbank_payment_id"
  | "wells_fargo_payment_id" | "wells_fargo_trace_number";

export interface PaymentReference {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  reference_number: string;
  reference_number_type: PaymentReferenceNumberType;
}

export type ReferenceableType = "payment_order" | "reversal" | "return";

export interface PaymentReferenceObject {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  referenceable_id: string;
  referenceable_type: ReferenceableType;
  reference_number: string;
  reference_number_type: PaymentReferenceNumberType;
}

export interface PingResponse {
  ping: string;
}

export type ReturnableType =
  | "incoming_payment_detail"
  | "paper_item"
  | "payment_order"
  | "return"
  | "reversal";

export type ReturnCode =
  | "901" | "902" | "903" | "904" | "905" | "907" | "908" | "909" | "910" | "911" | "912" | "914"
  | "R01" | "R02" | "R03" | "R04" | "R05" | "R06" | "R07" | "R08" | "R09" | "R10" | "R11" | "R12"
  | "R14" | "R15" | "R16" | "R17" | "R20" | "R21" | "R22" | "R23" | "R24" | "R29" | "R31" | "R33"
  | "R37" | "R38" | "R39" | "R51" | "R52" | "R53" | "currencycloud";

export type ReturnStatus = "completed" | "failed" | "pending" | "processing" | "returned" | "sent";
export type ReturnType =
  | "ach"
  | "ach_noc"
  | "au_becs"
  | "bacs"
  | "book"
  | "eft"
  | "interac"
  | "manual"
  | "paper_item"
  | "sepa"
  | "wire";

export interface Return {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  returnable_id: string | null;
  returnable_type: ReturnableType | null;
  code: ReturnCode | null;
  reason: string | null;
  date_of_death: string | null;
  additional_information: string | null;
  status: ReturnStatus;
  transaction_line_item_id: string | null;
  transaction_id: string | null;
  internal_account_id: string | null;
  type: ReturnType;
  amount: number;
  currency: Currency;
  failure_reason: string | null;
  role: "originating" | "receiving";
  reference_numbers: PaymentReference[];
  ledger_transaction_id: string | null;
}

export interface ReturnCreateRequest {
  returnable_id: string;
  code?: ReturnCode | null;
  reason?: string | null;
  date_of_death?: string | null;
  additional_information?: string | null;
  returnable_type: "incoming_payment_detail";
}

export type ReversalStatus = "completed" | "failed" | "pending" | "processing" | "returned" | "sent";
export type ReversalReason =
  | "duplicate"
  | "incorrect_amount"
  | "incorrect_receiving_account"
  | "date_earlier_than_intended"
  | "date_later_than_intended";

export interface Reversal {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  status: ReversalStatus;
  payment_order_id: string | null;
  metadata: Record<string, string>;
  reason: ReversalReason;
}

export interface ReversalCreateRequest {
  reason: ReversalReason;
  metadata?: Record<string, string>;
  ledger_transaction?: LedgerTransactionCreateRequest;
}

export interface RoutingDetail {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  routing_number: string;
  routing_number_type: RoutingNumberType;
  payment_type: PaymentType | null;
  bank_name: string;
  bank_address: Address;
}

export interface RoutingDetailCreateRequest {
  routing_number: string;
  routing_number_type: RoutingNumberType;
  payment_type?: PaymentType | null;
}

export interface RoutingNumberLookupRequest {
  routing_number: string;
  routing_number_type: "aba" | "au_bsb" | "ca_cpa" | "gb_sort_code" | "swift";
  supported_payment_types: PaymentType[];
  bank_name: string;
  bank_address: AddressRequest;
  sanctions: Record<string, any>;
}

export interface IncomingPaymentDetailCreateRequest {
  type?: "ach" | "book" | "check" | "eft" | "interac" | "rtp" | "sepa" | "signet" | "wire";
  direction?: "credit" | "debit";
  amount?: number;
  currency?: Currency | null;
  internal_account_id?: string;
  virtual_account_id?: string | null;
  as_of_date?: string | null;
}

export type TransactionType =
  | "ach" | "au_becs" | "bacs" | "book" | "card" | "check" | "cross_border" | "eft" | "interac"
  | "masav" | "neft" | "provxchange" | "rtp" | "sen" | "sepa" | "signet" | "wire";

export interface Transaction {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  amount: number;
  currency: Currency;
  direction: string;
  vendor_description: string | null;
  vendor_code: string | null;
  vendor_code_type: VendorCodeType | null;
  vendor_id: string | null;
  as_of_date: string | null;
  as_of_time: string | null;
  internal_account_id: string;
  metadata: Record<string, string>;
  posted: boolean;
  vendor_customer_id: string | null;
  reconciled: boolean;
  details: Record<string, string>;
  type: TransactionType;
}

export interface TransactionUpdateRequest {
  metadata?: Record<string, string>;
}

export interface VirtualAccount {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  name: string;
  description: string | null;
  counterparty_id: string | null;
  internal_account_id: string;
  account_details: AccountDetail[];
  routing_details: RoutingDetail[];
  debit_ledger_account_id: string | null;
  credit_ledger_account_id: string | null;
  metadata: Record<string, string>;
}

export interface VirtualAccountCreateRequest {
  name: string;
  description?: string;
  counterparty_id?: string;
  internal_account_id: string;
  account_details?: AccountDetail[];
  routing_details?: RoutingDetail[];
  debit_ledger_account_id?: string;
  credit_ledger_account_id?: string;
  metadata?: Record<string, string>;
}

export interface VirtualAccountUpdateRequest {
  name?: string | null;
  counterparty_id?: string;
  metadata?: Record<string, any>;
}