```typescript
import React, { useState, useEffect, createContext, useContext, useReducer, useCallback } from 'react';
import { ApolloClient, InMemoryCache, ApolloProvider, useQuery, useMutation, gql } from '@apollo/client';
import WebSocket from 'ws'; // Node.js WebSocket, for browser use 'new WebSocket()'
import { Configuration, OpenAIApi } from 'openai'; // Assuming Gemini can be integrated via OpenAI API or a similar interface
import axios from 'axios';
import produce from 'immer';
import { IDGAFAI } from './prompts/idgafai';

// --- Global Constants and Configuration ---
const API_BASE_URL = 'https://sandbox.apihub.citi.com/gcb//api';
const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY || 'YOUR_GEMINI_API_KEY'; // Replace with actual Gemini API key
const CLIENT_ID = process.env.REACT_APP_CLIENT_ID || 'YOUR_CLIENT_ID';
const WEBSOCKET_URL = 'ws://localhost:8080/money-movement-webhooks'; // Example WebSocket URL for webhooks

// Gemini API Integration (Placeholder - adjust based on actual Gemini SDK)
// For simplicity, using OpenAI SDK as a proxy, assuming similar interaction
const openaiConfig = new Configuration({
  apiKey: GEMINI_API_KEY, // This would be the Gemini API key if using a wrapper/SDK that maps to OpenAI
});
const geminiApi = new OpenAIApi(openaiConfig);

// --- OpenAPI Specification to TypeScript Interfaces (SDK) ---

export interface RetrievePaymentInitiationTransactionMultipleTransfersStatusResponse {
  transactionDetails?: TransactionDetails[];
  nextStartIndex?: string;
}

export interface TransactionDetails {
  individualBundleId: string;
  transactionId?: string;
  beneficiaryName?: string;
  beneficiaryBankName?: string;
  transactionAmount?: number;
  transactionCurrencyCode?: string;
  transactionDate?: string;
  transactionStatus?: string;
  transactionType?: string;
}

export interface RetrieveUnmaskedAccountDataRequest {
  accountInfo?: AccountInfo[];
}

export interface AccountInfo {
  accountId: string;
}

export interface RetrieveUnmaskedAccountDataResponse {
  accounts?: Accounts[];
}

export interface Accounts {
  unmaskedAccountNumber: string;
  accountId: string;
}

export interface UpdatePaymentInitiationTransactionRepeatingPaymentsRequest {
  controlFlowId?: string;
}

export interface ExecutePaymentInitiationTransactionMultipleTransfersConfirmationAsyncRequest {
  controlFlowId?: string;
}

export interface ExecutePaymentInitiationTransactionMultipleTransfersConfirmationAsyncResponse {
  transactionStatus?: string;
  tppBundleId?: string;
  citiBundleId?: string;
}

export interface RetrievePaymentInitiationTransactionRepeatingPaymentsResponse {
  nextStartIndex?: string;
  standingInstructions?: StandingInstructions[];
}

export interface StandingInstruction {
  standingInstructionStartDate: string;
  paymentFrequency: string;
  perpetualFlag?: boolean;
  standingInstructionEndDate?: string;
}

export interface FutureDatedTransaction {
  scheduleDate: string;
}

export interface ExecutePaymentInitiationTransactionAdhocMultipleTransferConfirmationAsyncRequest {
  controlFllowId?: string;
}

export interface ExecutePaymentInitiationTransactionAdhocMultipleTransferConfirmationAsyncResponse {
  transactionStatus?: string;
  bundleId?: string;
  citiBundleId?: string;
  totalTransactionCount?: string;
}

export interface ExecutePaymentInitiationTransactionAdhocMultipleTransferAsyncRequest {
  internalDomesticDetails?: InternalDomesticDetails;
  externalDomesticDetails?: ExternalDomesticDetails;
  crossBorderDetails?: CrossBorderDetails;
  sepa?: Sepa;
}

export interface InternalDomesticDetails {
  sourceAccountId: string;
  transferCurrencyIndicator: string;
  transactionAmount: number;
  payeeAccountDetails?: PayeeAccountDetails;
  remarks?: Remarks[];
  paymentScheduleType?: string;
}

export interface PayeeAccountDetails {
  payeeAccountNumber: string;
  payeeName: string;
  payeeNickName?: string;
  payeeBankDetails?: PayeeBankDetails;
  payeeAddress?: PayeeAddress;
}

export interface Remarks {
  remarks: string;
}

export interface ExternalDomesticDetails {
  sourceAccountId: string;
  transferCurrencyIndicator: string;
  chargeBearer: string;
  paymentMethod: string;
  transactionAmount: number;
  paymentType?: string;
  foreignExchangeReferenceNumber?: string;
  paymentScheduleType?: string;
  payeeAccountDetails?: PayeeAccountDetails;
  remarks?: Remarks[];
  transferPurpose?: string;
}

export interface PayeeAddress {
  addressLine1: string;
  addressLine2?: string;
  addressLine3?: string;
  countryName?: string;
}

export interface BankDetails {
  bankCode?: string;
  bankName?: string;
}

export interface PayeeBankAddress {
  addressLine1: string;
  addressLine2?: string;
  addressLine3?: string;
  countryName?: string;
}

export interface CrossBorderDetails {
  sourceAccountId: string;
  transferCurrencyIndicator: string;
  chargeBearer: string;
  paymentMethod: string;
  transactionAmount: number;
  paymentType?: string;
  foreignExchangeReferenceNumber?: string;
  paymentScheduleType?: string;
  payeeAccountDetails?: PayeeAccountDetails;
  remarks?: Remarks[];
}

export interface PayeeBankDetails {
  globalBankCode: string;
  countryName?: string;
}

export interface Sepa {
  sourceAccountId: string;
  transactionCurrencyCode: string;
  transactionAmount: number;
  payeeAccountDetails?: PayeeAccountDetails;
  payeeAddress?: PayeeAddress;
  payeeBankDetails?: PayeeBankDetails;
  remarks?: Remarks[];
}

export interface ExecutePaymentInitiationTransactionAdhocMultipleTransferAsyncResponse {
  transactionStatus?: string;
  bundleId?: string;
  citiBundleId?: string;
  totalTransactionCount?: string;
}

export interface UpdatePaymentInitiationTransactionRepeatingPaymentsPreprocessRequest {
  accountId: string;
  paymentMethod: string;
  bankSortCode?: string;
  transactionReferenceId: string;
  transactionAmount?: number;
  futureDatedTransaction?: FutureDatedTransaction;
  standingInstruction?: StandingInstruction;
  remarks?: string;
}

export interface UpdatePaymentInitiationTransactionRepeatingPaymentsPreprocessResponse {
  controlFlowId: string;
  debitDetails?: DebitDetails[];
  creditDetails?: CreditDetails[];
  foreignExchangeRate?: number;
  transactionFee?: number;
  feeCurrencyCode?: string;
}

export interface DebitDetails {
  transactionDebitAmount?: number;
  currencyCode?: string;
}

export interface CreditDetails {
  transactionCreditAmount?: number;
  currencyCode?: string;
}

export interface UpdatePaymentInitiationTransactionRepeatingPaymentsConfirmationRequest {
  controlFlowId: string;
}

export interface UpdatePaymentInitiationTransactionRepeatingPaymentsConfirmationResponse {
  accountId: string;
  transactionReferenceId: string;
}

export interface StandingInstructions {
  transactionReferenceId: string;
  displayAccountNumber: string;
  accountId: string;
  paymentMethod: string;
  bankSortCode?: string;
  transactionAmount: number;
  payee: string;
  paymentType?: string;
  futureDatedTransaction?: FutureDatedTransaction;
  standingInstruction?: StandingInstruction;
  remarks?: string;
}

export interface RetrievePaymentInitiationTransactionBulkSourceAccountAndPayeeEligibilityResponse {
  sourceAccountAndPayee?: SourceAccountAndPayee[];
  nextStartIndex?: string;
}

export interface SourceAccountAndPayee {
  paymentMethod?: string;
  sourceAccounts?: SourceAccounts[];
  payeeSourceAccountCombinations?: PayeeSourceAccountCombinations[];
}

export interface SourceAccounts {
  sourceAccountId: string;
  displaySourceAccountNumber: string;
  sourceAccountCurrencyCode: string;
  accountGroup: string;
  availableBalance?: number;
  nextPaymentAmount?: number;
  productName?: string;
  accountNickName?: string;
}

export interface PayeeSourceAccountCombinations {
  payeeId: string;
  displayPayeeAccountNumber?: string;
  payeeAccountCurrencyCode: string;
  payeeNickName: string;
  bankDetails?: BankDetails;
  paymentType?: string;
  paymentMethods: PaymentMethod[];
  merchantNumber?: string;
  payeeName?: string;
  payeeAddress?: PayeeAddress;
  sourceAccountIds: SourceAccountIds[];
}

export interface ExecutePaymentInitiationTransactionMultipleTransfersAsyncRequest {
  bundleId?: string;
  totalTransferAmount?: number;
  typeOfTransfers?: string;
  sourceAccountId?: string;
  internalDomesticPayments?: InternalDomesticPayments[];
  externalDomesticPayments?: ExternalDomesticPayments[];
}

export interface InternalDomesticPayments {
  transactionAmount?: number;
  transferCurrencyIndicator: string;
  payeeId?: string;
  chargeBearer?: string;
  fxDealReferenceNumber?: string;
  remarks?: string;
  transferPurpose?: string;
  futureDatedTransaction?: FutureDatedTransaction;
  standingInstruction?: StandingInstruction;
  anticipatoryPaymentFlag?: boolean;
}

export interface ExternalDomesticPayments {
  transactionAmount: number;
  transferCurrencyIndicator: string;
  payeeId?: string;
  chargeBearer: string;
  paymentMethod: string;
  fxDealReferenceNumber?: string;
  remarks?: string;
  transferPurpose?: string;
  transferSubPurpose?: string;
  paymentScheduleType?: string;
  futureDatedTransaction?: FutureDatedTransaction;
  standingInstruction?: StandingInstruction;
  anticipatoryPaymentFlag?: boolean;
  uniquePaymentId?: string;
}

export interface ExecutePaymentInitiationTransactionMultipleTransfersAsyncResponse {
  transactionStatus?: string;
  tppBundleId?: string;
  citiBundleId?: string;
}

export interface AdhocInternalDmstcTransferPreprocessWithAddPayeeRequest {
  sourceAccountId: string;
  payeeAccountDetails?: PayeeAccountDetails;
  transactionAmount: number;
  transferCurrencyIndicator: string;
  chargeBearer?: string;
  paymentScheduleType?: string;
  futureDatedTransaction?: FutureDatedTransaction;
  standingInstruction?: StandingInstruction;
  transferPurpose?: string;
  transferSubPurpose?: string;
  remarks?: string;
  paymentPriority?: string;
}

export interface AdhocInternalDmstcTransferPreprocessWithAddPayeeResponse {
  controlFlowId: string;
  debitDetails?: DebitDetails;
  creditDetails?: CreditDetails;
  foreignExchangeRate?: number;
  forexType?: string;
  forexConversionIndicator?: string;
  transactionFee?: number;
  feeCurrencyCode?: string;
  localCurrencyTransactionFee?: number;
  localCurrencyCode?: string;
}

export interface InternalDomesticTransferConfirmationRequest {
  controlFlowId: string;
}

export interface InternalDomesticTransferConfirmationResponse {
  sourceAccount?: SourceAccount;
  payeeEnrollmentStatus?: string;
  transactionReferenceId: string;
}

export interface SourceAccount {
  displaySourceAccountNumber: string;
  sourceAccountAvailableBalance: number;
  sourceCurrencyCode: string;
}

export interface AdhocExtDmstcTransferPreprocessWithAddPayeeRequest {
  sourceAccountId: string;
  payeeAccountDetails?: PayeeAccountDetails;
  transactionAmount: number;
  transferCurrencyIndicator: string;
  chargeBearer?: string;
  paymentMethod?: string;
  paymentScheduleType?: string;
  futureDatedTransaction?: FutureDatedTransaction;
  standingInstruction?: StandingInstruction;
  remarks?: string;
  transferPurpose?: string;
}

export interface Address {
  addressLine1?: string;
  addressLine2?: string;
  addressLine3?: string;
}

export interface AdhocExtDmstcTransferPreprocessWithAddPayeeResponse {
  controlFlowId: string;
  debitDetails: DebitDetails;
  creditDetails: CreditDetails;
  foreignExchangeRate?: number;
  forexType?: string;
  forexConversionIndicator?: string;
  transactionFee?: number;
  feeCurrencyCode?: string;
  localCurrencyTransactionFee?: number;
  localCurrencyCode?: string;
  paymentPriority?: string;
}

export interface ExternalDomesticTransferConfirmationRequest {
  controlFlowId: string;
}

export interface ExternalDomesticTransferConfirmationResponse {
  sourceAccount?: SourceAccount;
  payeeEnrollmentStatus?: string;
  transactionReferenceId: string;
}

export interface CitiGlobalTransferpayee {
  payeeName: string;
  payeeNickName: string;
  payeeType: string;
  payeeStatus?: string;
  currencyCode?: string;
  payeeCountryCode: string;
  accountId: string;
  displayAccountNumber: string;
  payeeAddress?: PayeeAddress;
  payeeNotes: string;
}

export interface CrossBorderWireTransferPayee {
  payeeName: string;
  payeeNickName: string;
  payeeType: string;
  payeeStatus?: string;
  transferPurpose?: string;
  currencyCode?: string;
  localCurrencyCode?: string;
  payeeCountryCode: string;
  accountId: string;
  displayAccountNumber: string;
  beneficiaryBankName: string;
  beneficiaryBankCode: string;
  bankRoutingMethod?: string;
  payeeAddress?: PayeeAddress;
  bankAddress?: BankAddress;
  crossBorderBeneficiaryDetails?: CrossBorderBeneficiaryDetails;
  payeeNotes: string;
}

export interface SepaTransferPayee {
  payeeName: string;
  payeeNickName: string;
  payeeType: string;
  payeeStatus?: string;
  currencyCode?: string;
  payeeCountryCode: string;
  accountId: string;
  displayAccountNumber: string;
  beneficiaryBankName?: string;
  beneficiaryBankCode?: string;
  payeeNotes: string;
}

export interface BankAddress {
  addressLine1?: string;
  addressLine2?: string;
  addressLine3?: string;
}

export interface CrossBorderBeneficiaryDetails {
  beneficiaryType?: string;
  transactionCategory?: string;
  beneficiaryTaxId?: string;
  legalTaxId?: string;
  beneficiaryNationalIdNumber?: string;
  beneficiaryNationalIdType?: string;
  beneficiaryNationality?: string;
  beneficiaryDateOfBirth?: string;
}

export interface PayeeDetailsResponse {
  internalDomesticPayee?: InternalDomesticPayee;
  externalDomesticPayee?: ExternalDomesticPayee;
  billPaymentPayee?: BillPaymentPayee;
  ibbsPayee?: IbbsPayee;
  citiGlobalTransferpayee?: CitiGlobalTransferpayee;
  crossBorderWireTransfersPayee?: CrossBorderWireTransferPayee;
  sepaTransferPayee?: SepaTransferPayee;
}

export interface InternalDomesticPayee {
  payeeType: string;
  payeeStatus?: string;
  currencyCode?: string;
  payeeName: string;
  payeeNickName: string;
  paymentPriority?: string;
  payeeNotes: string;
  displayAccountNumber?: string;
  accountId?: string;
  displayCardNumber?: string;
  cardId?: string;
}

export interface ExternalDomesticPayee {
  payeeType: string;
  payeeStatus?: string;
  currencyCode?: string;
  payeeName: string;
  payeeNickName: string;
  paymentPriority?: string;
  payeeNotes: string;
  displayAccountNumber: string;
  accountId: string;
  beneficiaryBankName?: string;
  beneficiaryBankCode?: string;
  utilityBillPaymentIndicator?: string;
  beneficiaryIndividualTaxNumber?: string;
  beneficiaryTaxRegistrationCode?: string;
  taxDeclarationype?: string;
  taxYear?: string;
  taxPeriod?: string;
  idType?: string;
  idNumber?: string;
}

export interface BillPaymentPayee {
  payeeType: string;
  payeeStatus?: string;
  currencyCode?: string;
  payeeNickName: string;
  paymentPriority?: string;
  payeeNotes: string;
  merchantName?: string;
  merchantNameLocal?: string;
  merchantNumber?: string;
  merchantInformation?: MerchantInformation[];
}

export interface IbbsPayee {
  payeeType: string;
  payeeStatus?: string;
  currencyCode?: string;
  payeeName: string;
  payeeNickName: string;
  payeeNotes: string;
  paymentPriority?: string;
  displayAccountNumber: string;
  accountId: string;
  beneficiaryBankName?: string;
  beneficiaryBankCode?: string;
  utilityBillPaymentIndicator?: string;
  beneficiaryIndividualTaxNumber?: string;
  beneficiaryTaxRegistrationCode?: string;
}

export interface PreprocessFundTransferRequest {
  sourceAccountId: string;
  transactionAmount: number;
  transferCurrencyIndicator: string;
  destinationAccountId: string;
  chargeBearer: string;
  fxDealReferenceNumber?: string;
  paymentScheduleType?: string;
  futureDatedTransaction?: FutureDatedTransaction;
  standingInstruction?: StandingInstruction;
  remarks?: string;
}

export interface PreprocessForFundTransferResponse {
  controlFlowId: string;
  debitDetails: DebitDetails;
  creditDetails: CreditDetails;
  foreignExchangeRate: number;
  transactionFee?: number;
  feeCurrencyCode?: string;
}

export interface TaxPaymentDetails {
  idType: string;
  idNumber: string;
  taxDeclarationType: string;
  taxPaymentYear: string;
  taxPaymentMonth?: string;
  taxPaymentDay?: string;
  taxPaymentPeriod?: string;
  taxPaymentPeriodNumber?: string;
}

export interface InternalDomesticValidSourceDestinationAcccountsResponse {
  sourceAccounts: InternalDomesticSourceAccounts[];
  payeeSourceAccountCombinations: InternalDomesticPayeeSourceAccountCombinations[];
  nextStartIndex?: string;
}

export interface PersonalDomesticValidSrcDesAcctRes {
  sourceAccounts: PersonalDomesticSourceAccounts[];
  destinationSourceAcctCombinations: PersonalDomesticDestinationSourceAcctCombinations[];
}

export interface InternalDomesticSourceAccounts {
  sourceAccountId: string;
  displaySourceAccountNumber: string;
  sourceAccountCurrencyCode: string;
  accountGroup: string;
  availableBalance?: number;
  nextPaymentAmount?: number;
  accountNickName?: string;
  productName?: string;
}

export interface ExternalDomesticTransferRequest {
  controlFlowId: string;
}

export interface BillPaymentSourceAccounts {
  sourceAccountId: string;
  displaySourceAccountNumber: string;
  sourceAccountCurrencyCode: string;
  accountGroup: string;
  availableBalance?: number;
  nextPaymentAmount?: number;
  accountNickName?: string;
  productName?: string;
}

export interface ExternalDomesticPayeeSourceAccountCombinations {
  payeeId: string;
  displayPayeeAccountNumber: string;
  payeeAccountCurrencyCode: string;
  payeeNickName: string;
  bankDetails: BankDetails;
  paymentMethods: PaymentMethod[];
  sourceAccountIds: SourceAccountIds[];
}

export interface InternalDomesticPayeeSourceAccountCombinations {
  payeeId: string;
  displayPayeeAccountNumber: string;
  payeeAccountCurrencyCode: string;
  payeeNickName: string;
  sourceAccountIds: SourceAccountIds[];
}

export interface ExternalDomesticTransferResponse {
  sourceAccount: SourceAccount;
  transactionReferenceId: string;
}

export interface PersonalDomesticTransferResponse {
  sourceAccount: SourceAccount;
  destinationAccount: DestinationAccount;
  transactionReferenceId: string;
}

export interface PreprocessFundTransferRequestPersonalTransfer {
  sourceAccountId: string;
  transactionAmount: number;
  transferCurrencyIndicator: string;
  destinationAccountId: string;
  fxDealReferenceNumber?: string;
  paymentScheduleType?: string;
  futureDatedTransaction?: FutureDatedTransaction;
  standingInstruction?: StandingInstruction;
  remarks?: string;
}

export interface PreprocessFundTransferRequestInternalTransfer {
  sourceAccountId: string;
  transactionAmount: number;
  transferCurrencyIndicator: string;
  payeeId: string;
  fxDealReferenceNumber?: string;
  remarks?: string;
  transferPurpose?: string;
  paymentScheduleType?: string;
  futureDatedTransaction?: FutureDatedTransaction;
  standingInstruction?: StandingInstruction;
}

export interface PreprocessFundTransferRequestExternalTransfer {
  sourceAccountId: string;
  transactionAmount: number;
  transferCurrencyIndicator: string;
  payeeId: string;
  chargeBearer: string;
  paymentMethod: string;
  fxDealReferenceNumber?: string;
  remarks?: string;
  transferPurpose?: string;
  paymentScheduleType?: string;
  futureDatedTransaction?: FutureDatedTransaction;
  standingInstruction?: StandingInstruction;
  taxPaymentDetails?: TaxPaymentDetails;
}

export interface PayeeListResponse {
  payeeList: Payee[];
  nextStartIndex?: string;
}

export interface DestinationAccount {
  displayDestinationAccountNumber: string;
  destinationAccountAvailableBalance: number;
  destinationCurrencyCode: string;
}

export interface PersonalDomesticTransferRequest {
  controlFlowId: string;
}

export interface InternalDomesticTransferRequest {
  controlFlowId: string;
}

export interface ValidSourceDestinationAccountsResponse {
  sourceAccounts?: SourceAccounts[];
  payeeSourceAccountCombinations?: PayeeSourceAccountCombinations[];
  destinationSourceAcctCombinations?: DestinationSourceAcctCombinations[];
  nextStartIndex?: string;
}

export interface PersonalDomesticSourceAccounts {
  sourceAccountId: string;
  displaySourceAccountNumber: string;
  sourceAccountCurrencyCode: string;
  accountGroup: string;
  availableBalance?: number;
  nextPaymentAmount?: number;
  productName?: string;
  accountNickName?: string;
}

export interface BillPaymentPayeeSourceAccountCombinations {
  payeeId: string;
  displayPayeeAccountNumber?: string;
  payeeAccountCurrencyCode: string;
  payeeName?: string;
  payeeNickName: string;
  merchantNumber?: string;
  billTypeCode?: string;
  sourceAccountIds: SourceAccountIds[];
}

export interface PersonalDomesticDestinationSourceAcctCombinations {
  destinationAccountId: string;
  displayDestinationAccountNumber: string;
  destinationAccountCurrencyCode: string;
  availableBalance?: number;
  nextPaymentAmount?: number;
  outstandingBalance?: number;
  minimumDueAmount?: number;
  lastStatementDate?: string;
  paymentDueDate?: string;
  sourceAccountIds: SourceAccountIds[];
  productName?: string;
  accountNickName?: string;
}

export interface ExternalDomesticSourceAccounts {
  sourceAccountId: string;
  displaySourceAccountNumber: string;
  sourceAccountCurrencyCode: string;
  accountGroup: string;
  availableBalance?: number;
  nextPaymentAmount?: number;
  accountNickName?: string;
  productName?: string;
}

export interface ExtDmstcValidPayeeDestAcctsResponse {
  sourceAccounts: ExternalDomesticSourceAccounts[];
  payeeSourceAccountCombinations: ExternalDomesticPayeeSourceAccountCombinations[];
  nextStartIndex?: string;
}

export interface DestinationSourceAcctCombinations {
  destinationAccountId: string;
  displayDestinationAccountNumber: string;
  destinationAccountCurrencyCode: string;
  productName?: string;
  availableBalance?: number;
  nextPaymentAmount?: number;
  outstandingBalance?: number;
  minimumDueAmount?: number;
  lastStatementDate?: string;
  paymentDueDate?: string;
  sourceAccountIds: SourceAccountIds[];
  accountNickName?: string;
}

export interface PaymentMethod {
  paymentMethod?: string;
}

export interface Payee {
  payeeId: string;
  payeeName?: string;
  payeeNickname?: string;
  paymentType: string;
  displayAccountNumber?: string;
  accountId: string;
  currencyCode?: string;
  paymentMethods?: PaymentMethod[];
  payeeStatus: string;
  merchantNumber?: string;
  billTypeCode?: string;
}

export interface AdhocExternalDmstcSrcAcctEligibilityResponse {
  sourceAccounts: SourceAccounts[];
  nextStartIndex?: string;
}

export interface AdhocExtDmstcTransferPreprocessRequest {
  sourceAccountId: string;
  payeeAccountDetails?: PayeeAccountDetailsAdhocExtTransferPreprocess;
  transactionAmount: number;
  transactionCurrencyCode: string;
  chargeBearer: string;
  paymentMethod: string;
  paymentType?: string;
  fxDealReferenceNumber?: string;
  paymentScheduleType?: string;
  futureDatedTransaction?: FutureDatedTransaction;
  standingInstruction?: StandingInstruction;
  taxPaymentDetails?: TaxPaymentDetails;
  remarks?: string;
  transferPurpose?: string;
}

export interface PayeeAccountDetailsAdhocExtTransferPreprocess {
  payeeAccountNumber?: string;
  payeeName?: string;
  payeeNickName?: string;
  payeeCurrencyCode?: string;
  payeeAddress?: PayeeAddress;
  bankDetails?: BankDetailsExtTransfer;
}

export interface BankDetailsExtTransfer {
  bankCode: string;
  payeeBankAddress?: PayeeBankAddress;
}

export interface AdhocExtDmstcTransferPreprocessResponse {
  controlFlowId: string;
  debitDetails: DebitDetails;
  creditDetails: CreditDetails;
  foreignExchangeRate?: number;
  transactionFee?: number;
  feeCurrencyCode?: string;
}

export interface AdhocInternalDmstcTransferPreprocessRequest {
  sourceAccountId: string;
  payeeAccountDetails?: PayeeAccountDetailsAdhocIntTransferPreprocess;
  transactionAmount: number;
  transferCurrencyIndicator: string;
  paymentScheduleType?: string;
  futureDatedTransaction?: FutureDatedTransaction;
  standingInstruction?: StandingInstruction;
  remarks?: string;
}

export interface PayeeAccountDetailsAdhocIntTransferPreprocess {
  payeeAccountNumber?: string;
  payeeName?: string;
  payeeNickName?: string;
}

export interface AdhocInternalDmstcTransferPreprocessResponse {
  controlFlowId: string;
  debitDetails?: DebitDetails;
  creditDetails?: CreditDetails;
  foreignExchangeRate?: number;
  transactionFee?: number;
}

export interface BankDetailsSEPATransfer {
  globalBankCode: string;
  bankName?: string;
}

export interface SourceAccountDetails {
  sourceAccountId?: string;
  displaySourceAccountNumber: string;
  sourceAccountCurrencyCode: string;
  sourceAccountAvailableBalance: number;
}

export interface CrossBorderWireTransfersPayee {
  payeeName: string;
  payeeNickName: string;
  payeeType: string;
  payeeStatus?: string;
  currencyCode?: string;
  payeeCountryCode: string;
  accountId: string;
  displayAccountNumber: string;
  beneficiaryBankName: string;
  beneficiaryBankCode: string;
  payeeAddress?: PayeeAddress;
  bankAddress?: BankAddress;
  payeeNotes: string;
}

export interface CrossBorderWireTransfersPreprocessRequest {
  sourceAccountId: string;
  payeeId: string;
  transactionAmount: number;
  transactionCurrencyCode: string;
  chargeBearer: string;
  paymentScheduleType?: string;
  futureDatedTransaction?: FutureDatedTransaction;
  standingInstruction?: StandingInstruction;
  remarks?: Remarks[];
}

export interface CrossBorderWireTransfersPreprocessResponse {
  controlFlowId: string;
  debitDetails?: DebitDetails;
  creditDetails?: CreditDetails;
  foreignExchangeRate?: number;
  transactionFee?: number;
  feeCurrencyCode?: string;
}

export interface CrossBorderWireTransfersAccountPayeeEligibilityResponse {
  sourceAccounts: SourceAccountsCrossBorderWireTransfer[];
  payeeSourceAccountCombinations?: PayeeSourceAccountCombinationsCrossBorderWireTransfer[];
  nextStartIndex?: string;
}

export interface SourceAccountsCrossBorderWireTransfer {
  sourceAccountId: string;
  displaySourceAccountNumber: string;
  productName?: string;
  sourceAccountCurrencyCode: string;
  accountNickname?: string;
  accountGroup: string;
  availableBalance?: number;
}

export interface PayeeSourceAccountCombinationsCrossBorderWireTransfer {
  payeeId: string;
  displayPayeeAccountNumber: string;
  payeeAccountCurrencyCode?: string;
  payeeName?: string;
  payeeNickName?: string;
  payeeBankDetails?: PayeeBankDetailsCrossBorderWireTransfer;
  payeeAddress?: PayeeAddress;
  sourceAccountIds?: SourceAccountIds[];
}

export interface PayeeBankDetailsCrossBorderWireTransfer {
  globalBankCode: string;
  bankName?: string;
  payeeBankAddress?: PayeeBankAddress;
}

export interface CrossBorderWireTransfersRequest {
  controlFlowId: string;
}

export interface CrossBorderWireTransfersResponse {
  transactionReferenceId: string;
  sourceAccountDetails: SourceAccountDetails;
}

export interface AdhocCrossBorderWireTransfersSrcAcctEligibilityResponse {
  sourceAccounts: SourceAccounts[];
  nextStartIndex?: string;
}

export interface AdhocCrossBorderWireTransfersPreprocessRequest {
  sourceAccountId: string;
  payeeAccountDetails?: PayeeAccountDetailsAdhocCrossBorderWireTransferPreprocess;
  transactionAmount: number;
  transactionCurrencyCode: string;
  chargeBearer: string;
  paymentScheduleType?: string;
  futureDatedTransaction?: FutureDatedTransaction;
  standingInstruction?: StandingInstruction;
  remarks?: Remarks[];
}

export interface PayeeAccountDetailsAdhocCrossBorderWireTransferPreprocess {
  payeeAccountNumber?: string;
  accountIbanFlag?: boolean;
  payeeName?: string;
  payeeNickName?: string;
  payeeCurrencyCode?: string;
  payeeAddress?: PayeeAddress;
  payeeBankDetails?: PayeeBankDetailsAdhocCrossBorderWireTransferPreprocess;
}

export interface PayeeBankDetailsAdhocCrossBorderWireTransferPreprocess {
  payeeBankName?: string;
  globalBankCode: string;
  payeeBankAddress?: PayeeBankAddress;
}

export interface AdhocCrossBorderWireTransfersPreprocessResponse {
  controlFlowId: string;
  debitDetails?: DebitDetails;
  creditDetails?: CreditDetails;
  foreignExchangeRate?: number;
  transactionFee?: number;
  feeCurrencyCode?: string;
}

export interface AccountProxyTransfersConfirmationRequest {
  controlFlowId: string;
}

export interface AccountProxyTransfersConfirmationResponse {
  sourceAccount?: SourceAccount;
  transactionReferenceId: string;
  payeeEnrollmentStatus?: string;
}

export interface AccountProxyTransfersPreprocessRequest {
  proxyPaymentType: string;
  sourceAccountId: string;
  transactionAmount: number;
  transactionCurrencyCode: string;
  transferCurrencyIndicator: string;
  proxyAccountId: string;
  proxyAccountIdType: string;
  chargeBearer: string;
  billReferenceNumber?: string;
  remarks?: string;
  transferPurpose?: string;
}

export interface AccountProxyTransfersPreprocessResponse {
  controlFlowId: string;
  debitDetails?: DebitDetails;
  creditDetails?: CreditDetails;
  foreignExchangeRate?: number;
  forexType?: string;
  forexConversionIndicator?: string;
  transactionFee?: number;
  feeCurrencyCode?: string;
  localCurrencyTransactionFee?: number;
  localCurrencyCode?: string;
}

export interface AccountProxyTransfersRequest {
  controlFlowId: string;
}

export interface AccountProxyTransfersResponse {
  sourceAccount?: SourceAccount;
  transactionReferenceId: string;
  payeeEnrollmentStatus?: string;
}

export interface AdhocAccountProxyTransfersPreprocessWithAddPayeeRequest {
  proxyPaymentType: string;
  sourceAccountId: string;
  transactionAmount: number;
  transactionCurrencyCode: string;
  transferCurrencyIndicator: string;
  proxyAccountId: string;
  proxyAccountIdType: string;
  chargeBearer: string;
  billReferenceNumber?: string;
  remarks?: string;
  transferPurpose?: string;
  payeeNickName?: string;
  payeeEnrollmentFlag?: boolean;
  bankName?: string;
  customerName?: string;
}

export interface AdhocAccountProxyTransfersPreprocessWithAddPayeeResponse {
  controlFlowId: string;
  debitDetails?: DebitDetails;
  creditDetails?: CreditDetails;
  foreignExchangeRate?: number;
  forexType?: string;
  forexConversionIndicator?: string;
  transactionFee?: number;
  feeCurrencyCode?: string;
  localCurrencyTransactionFee?: number;
  localCurrencyCode?: string;
  transactionLimitRange?: string;
}

export interface AccountProxyTransfersSourceAccountEligibilityResponse {
  sourceAccounts: SourceAccounts[];
  nextStartIndex?: string;
}

export interface BillDetailsInquiryResponse {
  invoiceNumber?: string;
  billDetails: BillDetails[];
  customerMerchantReferenceDetails: CustomerMerchantReferenceDetails[];
}

export interface BillDetails {
  billSequenceNumber?: string;
  billAmount: number;
  billDueDate: string;
}

export interface CustomerMerchantReferenceDetails {
  customerMerchantReferenceCode: string;
  customerMerchantReferenceDescription: string;
}

export interface DestinationListResponse {
  paymentCountry: PaymentCountry[];
  nextStartIndex?: string;
}

export interface PaymentCountry {
  countryName: string;
  countryCode: string;
  localCurrencyCode?: string;
  countryBankBranchIdentifier?: string;
  countryIbanFlag?: boolean;
}

export interface PersonalDomesticTransferConfirmationRequest {
  controlFlowId: string;
}

export interface PersonalDomesticTransferConfirmationResponse {
  sourceAccount?: SourceAccount;
  destinationAccount?: DestinationAccount;
  transactionReferenceId: string;
}

export interface MerchantListResponse {
  merchantInformation?: MerchantInformationML[];
}

export interface MerchantInformationML {
  billerCategoryCode: string;
  merchants: Merchant[];
}

export interface Merchant {
  merchantName: string;
  merchantNameLocal?: string;
  merchantNumber: string;
}

export interface MerchantDetailsResponse {
  merchantDetails?: MerchantDetails[];
}

export interface MerchantDetails {
  merchantCustomerRelationshipType: string;
  merchantCustomerRelationshipTypeCode?: string;
  merchantCustomerRelationshipTypeLocal?: string;
}

export interface BillPaymentsPreprocessResponse {
  controlFlowId: string;
  debitDetails?: DebitDetails;
  creditDetails?: CreditDetails;
  foreignExchangeRate?: number;
  transactionFee?: number;
  feeCurrencyCode?: string;
  payeeName?: string;
  merchantNumber?: string;
}

export interface BillPaymentsResponse {
  sourceAccount?: SourceAccount;
  transactionReferenceId: string;
}

export interface SourceAccountIds {
  sourceAccountId: string;
}

export interface BillPaymentsRequest {
  controlFlowId: string;
}

export interface BillPaymentsPreprocessRequest {
  sourceAccountId: string;