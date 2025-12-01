```typescript
export const TREASURY_CONFIG = {
  API_BASE_URL: "https://app.moderntreasury.com/api",
};

export const HEADERS = {
  IDEMPOTENCY_KEY: "Idempotency-Key",
  CONTENT_TYPE: "Content-Type",
  AUTH: "Authorization",
};

export const AccountNumberType = {
  CLABE: "clabe",
  IBAN: "iban",
  OTHER: "other",
  PAN: "pan",
  WALLET_ADDRESS: "wallet_address",
} as const;
export type AccountNumberType =
  typeof AccountNumberType[keyof typeof AccountNumberType];

export const AccountsType = {
  EXTERNAL_ACCOUNTS: "external_accounts",
  INTERNAL_ACCOUNTS: "internal_accounts",
} as const;
export type AccountsType = typeof AccountsType[keyof typeof AccountsType];

export const BalanceReportType = {
  INTRADAY: "intraday",
  OTHER: "other",
  PREVIOUS_DAY: "previous_day",
  REAL_TIME: "real_time",
} as const;
export type BalanceReportType =
  typeof BalanceReportType[keyof typeof BalanceReportType];

export const BalanceType = {
  CLOSING_AVAILABLE: "closing_available",
  CLOSING_LEDGER: "closing_ledger",
  CURRENT_AVAILABLE: "current_available",
  CURRENT_LEDGER: "current_ledger",
  OPENING_AVAILABLE: "opening_available",
  OPENING_AVAILABLE_NEXT_BUSINESS_DAY: "opening_available_next_business_day",
  OPENING_LEDGER: "opening_ledger",
  OTHER: "other",
} as const;
export type BalanceType = typeof BalanceType[keyof typeof BalanceType];

export const ContactIdentifierType = {
  EMAIL: "email",
  PHONE_NUMBER: "phone_number",
  WEBSITE: "website",
} as const;
export type ContactIdentifierType =
  typeof ContactIdentifierType[keyof typeof ContactIdentifierType];

export const CounterpartyCollectAccountField = {
  NAME: "name",
  NAME_ON_ACCOUNT: "nameOnAccount",
  TAXPAYER_IDENTIFIER: "taxpayerIdentifier",
  ACCOUNT_TYPE: "accountType",
  ACCOUNT_NUMBER: "accountNumber",
  IBAN_NUMBER: "ibanNumber",
  CLABE_NUMBER: "clabeNumber",
  WALLET_ADDRESS: "walletAddress",
  PAN_NUMBER: "panNumber",
  ROUTING_NUMBER: "routingNumber",
  ABA_WIRE_ROUTING_NUMBER: "abaWireRoutingNumber",
  SWIFT_CODE: "swiftCode",
  AU_BSB: "auBsb",
  CA_CPA: "caCpa",
  CNAPS: "cnaps",
  GB_SORT_CODE: "gbSortCode",
  IN_IFSC: "inIfsc",
  MY_BRANCH_CODE: "myBranchCode",
  BR_CODIGO: "brCodigo",
  ROUTING_NUMBER_TYPE: "routingNumberType",
  ADDRESS: "address",
} as const;
export type CounterpartyCollectAccountField =
  typeof CounterpartyCollectAccountField[keyof typeof CounterpartyCollectAccountField];

export const Currency = {
  AED: "AED",
  AFN: "AFN",
  ALL: "ALL",
  AMD: "AMD",
  ANG: "ANG",
  AOA: "AOA",
  ARS: "ARS",
  AUD: "AUD",
  AWG: "AWG",
  AZN: "AZN",
  BAM: "BAM",
  BBD: "BBD",
  BCH: "BCH",
  BDT: "BDT",
  BGN: "BGN",
  BHD: "BHD",
  BIF: "BIF",
  BMD: "BMD",
  BND: "BND",
  BOB: "BOB",
  BRL: "BRL",
  BSD: "BSD",
  BTC: "BTC",
  BTN: "BTN",
  BWP: "BWP",
  BYN: "BYN",
  BYR: "BYR",
  BZD: "BZD",
  CAD: "CAD",
  CDF: "CDF",
  CHF: "CHF",
  CLF: "CLF",
  CLP: "CLP",
  CNH: "CNH",
  CNY: "CNY",
  COP: "COP",
  CRC: "CRC",
  CUC: "CUC",
  CUP: "CUP",
  CVE: "CVE",
  CZK: "CZK",
  DJF: "DJF",
  DKK: "DKK",
  DOP: "DOP",
  DZD: "DZD",
  EEK: "EEK",
  EGP: "EGP",
  ERN: "ERN",
  ETB: "ETB",
  EUR: "EUR",
  FJD: "FJD",
  FKP: "FKP",
  GBP: "GBP",
  GBX: "GBX",
  GEL: "GEL",
  GGP: "GGP",
  GHS: "GHS",
  GIP: "GIP",
  GMD: "GMD",
  GNF: "GNF",
  GTQ: "GTQ",
  GYD: "GYD",
  HKD: "HKD",
  HNL: "HNL",
  HRK: "HRK",
  HTG: "HTG",
  HUF: "HUF",
  IDR: "IDR",
  ILS: "ILS",
  IMP: "IMP",
  INR: "INR",
  IQD: "IQD",
  IRR: "IRR",
  ISK: "ISK",
  JEP: "JEP",
  JMD: "JMD",
  JOD: "JOD",
  JPY: "JPY",
  KES: "KES",
  KGS: "KGS",
  KHR: "KHR",
  KMF: "KMF",
  KPW: "KPW",
  KRW: "KRW",
  KWD: "KWD",
  KYD: "KYD",
  KZT: "KZT",
  LAK: "LAK",
  LBP: "LBP",
  LKR: "LKR",
  LRD: "LRD",
  LSL: "LSL",
  LTL: "LTL",
  LVL: "LVL",
  LYD: "LYD",
  MAD: "MAD",
  MDL: "MDL",
  MGA: "MGA",
  MKD: "MKD",
  MMK: "MMK",
  MNT: "MNT",
  MOP: "MOP",
  MRO: "MRO",
  MRU: "MRU",
  MTL: "MTL",
  MUR: "MUR",
  MVR: "MVR",
  MWK: "MWK",
  MXN: "MXN",
  MYR: "MYR",
  MZN: "MZN",
  NAD: "NAD",
  NGN: "NGN",
  NIO: "NIO",
  NOK: "NOK",
  NPR: "NPR",
  NZD: "NZD",
  OMR: "OMR",
  PAB: "PAB",
  PEN: "PEN",
  PGK: "PGK",
  PHP: "PHP",
  PKR: "PKR",
  PLN: "PLN",
  PYG: "PYG",
  QAR: "QAR",
  RON: "RON",
  RSD: "RSD",
  RUB: "RUB",
  RWF: "RWF",
  SAR: "SAR",
  SBD: "SBD",
  SCR: "SCR",
  SDG: "SDG",
  SEK: "SEK",
  SGD: "SGD",
  SHP: "SHP",
  SKK: "SKK",
  SLL: "SLL",
  SOS: "SOS",
  SRD: "SRD",
  SSP: "SSP",
  STD: "STD",
  SVC: "SVC",
  SYP: "SYP",
  SZL: "SZL",
  THB: "THB",
  TJS: "TJS",
  TMM: "TMM",
  TMT: "TMT",
  TND: "TND",
  TOP: "TOP",
  TRY: "TRY",
  TTD: "TTD",
  TWD: "TWD",
  TZS: "TZS",
  UAH: "UAH",
  UGX: "UGX",
  USD: "USD",
  UYU: "UYU",
  UZS: "UZS",
  VEF: "VEF",
  VES: "VES",
  VND: "VND",
  VUV: "VUV",
  WST: "WST",
  XAF: "XAF",
  XAG: "XAG",
  XAU: "XAU",
  XBA: "XBA",
  XBB: "XBB",
  XBC: "XBC",
  XBD: "XBD",
  XCD: "XCD",
  XDR: "XDR",
  XFU: "XFU",
  XOF: "XOF",
  XPD: "XPD",
  XPF: "XPF",
  XPT: "XPT",
  XTS: "XTS",
  YER: "YER",
  ZAR: "ZAR",
  ZMK: "ZMK",
  ZMW: "ZMW",
  ZWD: "ZWD",
  ZWL: "ZWL",
  ZWN: "ZWN",
  ZWR: "ZWR",
} as const;
export type Currency = typeof Currency[keyof typeof Currency];

export const Direction = {
  CREDIT: "credit",
  DEBIT: "debit",
} as const;
export type Direction = typeof Direction[keyof typeof Direction];

export const DocumentableType = {
  CASES: "cases",
  COUNTERPARTIES: "counterparties",
  EXPECTED_PAYMENTS: "expected_payments",
  EXTERNAL_ACCOUNTS: "external_accounts",
  INTERNAL_ACCOUNTS: "internal_accounts",
  ORGANIZATIONS: "organizations",
  PAPER_ITEMS: "paper_items",
  PAYMENT_ORDERS: "payment_orders",
  TRANSACTIONS: "transactions",
} as const;
export type DocumentableType =
  typeof DocumentableType[keyof typeof DocumentableType];

export const ExpectedPaymentStatus = {
  ARCHIVED: "archived",
  RECONCILED: "reconciled",
  UNRECONCILED: "unreconciled",
} as const;
export type ExpectedPaymentStatus =
  typeof ExpectedPaymentStatus[keyof typeof ExpectedPaymentStatus];

export const LedgerableType = {
  COUNTERPARTY: "counterparty",
  EXPECTED_PAYMENT: "expected_payment",
  INCOMING_PAYMENT_DETAIL: "incoming_payment_detail",
  INTERNAL_ACCOUNT: "internal_account",
  LINE_ITEM: "line_item",
  PAPER_ITEM: "paper_item",
  PAYMENT_ORDER: "payment_order",
  PAYMENT_ORDER_ATTEMPT: "payment_order_attempt",
  RETURN: "return",
  REVERSAL: "reversal",
} as const;
export type LedgerableType = typeof LedgerableType[keyof typeof LedgerableType];

export const PaymentType = {
  ACH: "ach",
  AU_BECS: "au_becs",
  BACS: "bacs",
  BOOK: "book",
  CARD: "card",
  CHECK: "check",
  CROSS_BORDER: "cross_border",
  EFT: "eft",
  INTERAC: "interac",
  MASAV: "masav",
  NEFT: "neft",
  PROVXCHANGE: "provxchange",
  RTP: "rtp",
  SEN: "sen",
  SEPA: "sepa",
  SIGNET: "signet",
  WIRE: "wire",
} as const;
export type PaymentType = typeof PaymentType[keyof typeof PaymentType];

export const ReversalReason = {
  DUPLICATE: "duplicate",
  INCORRECT_AMOUNT: "incorrect_amount",
  INCORRECT_RECEIVING_ACCOUNT: "incorrect_receiving_account",
  DATE_EARLIER_THAN_INTENDED: "date_earlier_than_intended",
  DATE_LATER_THAN_INTENDED: "date_later_than_intended",
} as const;
export type ReversalReason = typeof ReversalReason[keyof typeof ReversalReason];

export const RoutingNumberType = {
  ABA: "aba",
  AU_BSB: "au_bsb",
  BR_CODIGO: "br_codigo",
  CA_CPA: "ca_cpa",
  CNAPS: "cnaps",
  GB_SORT_CODE: "gb_sort_code",
  IN_IFSC: "in_ifsc",
  MY_BRANCH_CODE: "my_branch_code",
  SWIFT: "swift",
} as const;
export type RoutingNumberType =
  typeof RoutingNumberType[keyof typeof RoutingNumberType];

export const TransactionType = {
  ACH: "ach",
  AU_BECS: "au_becs",
  BACS: "bacs",
  BOOK: "book",
  CARD: "card",
  CHECK: "check",
  CROSS_BORDER: "cross_border",
  EFT: "eft",
  INTERAC: "interac",
  MASAV: "masav",
  NEFT: "neft",
  PROVXCHANGE: "provxchange",
  RTP: "rtp",
  SEN: "sen",
  SEPA: "sepa",
  SIGNET: "signet",
  WIRE: "wire",
} as const;
export type TransactionType =
  typeof TransactionType[keyof typeof TransactionType];

export const PartyType = {
  BUSINESS: "business",
  INDIVIDUAL: "individual",
} as const;
export type PartyType = typeof PartyType[keyof typeof PartyType];

export const AccountType = {
  CASH: "cash",
  CHECKING: "checking",
  LOAN: "loan",
  NON_RESIDENT: "non_resident",
  OTHER: "other",
  OVERDRAFT: "overdraft",
  SAVINGS: "savings",
} as const;
export type AccountType = typeof AccountType[keyof typeof AccountType];

export const VerificationStatus = {
  PENDING_VERIFICATION: "pending_verification",
  UNVERIFIED: "unverified",
  VERIFIED: "verified",
} as const;
export type VerificationStatus =
  typeof VerificationStatus[keyof typeof VerificationStatus];

export const PaymentOrderStatus = {
  APPROVED: "approved",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
  DENIED: "denied",
  FAILED: "failed",
  NEEDS_APPROVAL: "needs_approval",
  PENDING: "pending",
  PROCESSING: "processing",
  RETURNED: "returned",
  REVERSED: "reversed",
  SENT: "sent",
} as const;
export type PaymentOrderStatus =
  typeof PaymentOrderStatus[keyof typeof PaymentOrderStatus];

export const PaymentOrderSubtype = {
  CCD: "CCD",
  CIE: "CIE",
  CTX: "CTX",
  IAT: "IAT",
  PPD: "PPD",
  TEL: "TEL",
  WEB: "WEB",
} as const;
export type PaymentOrderSubtype =
  typeof PaymentOrderSubtype[keyof typeof PaymentOrderSubtype];

export const Priority = {
  HIGH: "high",
  NORMAL: "normal",
} as const;
export type Priority = typeof Priority[keyof typeof Priority];

export const LedgerTransactionStatus = {
  ARCHIVED: "archived",
  PENDING: "pending",
  POSTED: "posted",
} as const;
export type LedgerTransactionStatus =
  typeof LedgerTransactionStatus[keyof typeof LedgerTransactionStatus];

export const NormalBalance = {
  CREDIT: "credit",
  DEBIT: "debit",
} as const;
export type NormalBalance = typeof NormalBalance[keyof typeof NormalBalance];

export const ReturnableType = {
  INCOMING_PAYMENT_DETAIL: "incoming_payment_detail",
  PAPER_ITEM: "paper_item",
  PAYMENT_ORDER: "payment_order",
  RETURN: "return",
  REVERSAL: "reversal",
} as const;
export type ReturnableType = typeof ReturnableType[keyof typeof ReturnableType];

export const ReturnStatus = {
  COMPLETED: "completed",
  FAILED: "failed",
  PENDING: "pending",
  PROCESSING: "processing",
  RETURNED: "returned",
  SENT: "sent",
} as const;
export type ReturnStatus = typeof ReturnStatus[keyof typeof ReturnStatus];

export const ReversalStatus = {
  COMPLETED: "completed",
  FAILED: "failed",
  PENDING: "pending",
  PROCESSING: "processing",
  RETURNED: "returned",
  SENT: "sent",
} as const;
export type ReversalStatus = typeof ReversalStatus[keyof typeof ReversalStatus];

export const LedgerAccountPayoutStatus = {
  ARCHIVED: "archived",
  ARCHIVING: "archiving",
  PENDING: "pending",
  POSTED: "posted",
  PROCESSING: "processing",
} as const;
export type LedgerAccountPayoutStatus =
  typeof LedgerAccountPayoutStatus[keyof typeof LedgerAccountPayoutStatus];
```