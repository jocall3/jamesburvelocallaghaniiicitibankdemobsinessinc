import React, { useState, useEffect, useCallback, useMemo } from 'react';

// --- Mock API Interfaces and Data (Replace with actual API calls in a real project) ---
// These interfaces are simplified from the full OpenAPI specification for demonstration purposes.

interface InternalAccount {
  id: string;
  name: string;
  currency: string;
  account_type: 'cash' | 'checking' | 'loan' | 'non_resident' | 'other' | 'overdraft' | 'savings';
}

interface AccountDetail {
  account_number: string;
  account_number_type: 'clabe' | 'iban' | 'other' | 'pan' | 'wallet_address';
  account_number_safe?: string; // For existing accounts
}

interface RoutingDetail {
  routing_number: string;
  routing_number_type: 'aba' | 'au_bsb' | 'br_codigo' | 'ca_cpa' | 'cnaps' | 'gb_sort_code' | 'in_ifsc' | 'my_branch_code' | 'swift';
  payment_type?: 'ach' | 'au_becs' | 'bacs' | 'book' | 'card' | 'check' | 'cross_border' | 'eft' | 'interac' | 'masav' | 'neft' | 'provxchange' | 'rtp' | 'sen' | 'sepa' | 'signet' | 'wire';
}

interface ExternalAccount {
  id: string;
  name?: string;
  party_name: string;
  account_type: 'cash' | 'checking' | 'loan' | 'non_resident' | 'other' | 'overdraft' | 'savings';
  account_details: AccountDetail[];
  routing_details: RoutingDetail[];
  counterparty_id?: string;
}

interface Counterparty {
  id: string;
  name?: string;
  email?: string;
  accounts: ExternalAccount[];
}

interface AddressRequest {
  line1?: string;
  line2?: string;
  locality?: string;
  region?: string;
  postal_code?: string;
  country?: string;
}

interface ContactDetailCreateRequest {
  contact_identifier: string;
  contact_identifier_type: 'email' | 'phone_number' | 'website';
}

interface LineItemRequest {
  amount: number;
  description?: string;
  metadata?: Record<string, string>;
  accounting_category_id?: string; // uuid
}

interface LedgerEntryCreateRequest {
  amount: number;
  direction: 'credit' | 'debit';
  ledger_account_id: string;
  lock_version?: number;
}

interface LedgerTransactionCreateRequest {
  description?: string;
  status?: 'archived' | 'pending' | 'posted';
  metadata?: Record<string, string>;
  effective_date: string; // YYYY-MM-DD
  ledger_entries: LedgerEntryCreateRequest[];
  external_id?: string;
}

// Full PaymentOrderCreateRequest type based on OpenAPI spec
interface PaymentOrderCreateRequest {
  type: 'ach' | 'au_becs' | 'bacs' | 'book' | 'card' | 'check' | 'cross_border' | 'eft' | 'interac' | 'masav' | 'neft' | 'provxchange' | 'rtp' | 'sen' | 'sepa' | 'signet' | 'wire';
  subtype?: 'CCD' | 'CIE' | 'CTX' | 'IAT' | 'PPD' | 'TEL' | 'WEB';
  amount: number; // in smallest unit
  direction: 'credit' | 'debit';
  priority?: 'high' | 'normal';
  originating_account_id: string; // uuid
  receiving_account_id?: string; // uuid
  receiving_account?: { // Used for creating an external account inline without linking to an existing counterparty ID initially
    account_type: 'cash' | 'checking' | 'loan' | 'non_resident' | 'other' | 'overdraft' | 'savings';
    party_type?: 'business' | 'individual';
    party_address?: AddressRequest;
    name?: string;
    account_details?: {
      account_number: string;
      account_number_type?: 'iban' | 'clabe' | 'wallet_address' | 'pan' | 'other';
    }[];
    routing_details?: {
      routing_number: string;
      routing_number_type: 'aba' | 'swift' | 'au_bsb' | 'ca_cpa' | 'cnaps' | 'gb_sort_code' | 'in_ifsc' | 'my_branch_code' | 'br_codigo';
      payment_type?: 'ach' | 'au_becs' | 'bacs' | 'book' | 'card' | 'check' | 'eft' | 'cross_border' | 'interac' | 'masav' | 'neft' | 'provxchange' | 'rtp' | 'sen' | 'sepa' | 'signet' | 'wire';
    }[];
    metadata?: Record<string, string>;
    party_name?: string;
    party_identifier?: string;
    plaid_processor_token?: string;
    contact_details?: ContactDetailCreateRequest[];
  };
  currency?: string; // ISO 4217 code
  effective_date: string; // YYYY-MM-DD
  description?: string;
  statement_descriptor?: string;
  remittance_information?: string;
  purpose?: string;
  metadata?: Record<string, string>;
  charge_bearer?: 'shared' | 'sender' | 'receiver';
  foreign_exchange_indicator?: 'fixed_to_variable' | 'variable_to_fixed';
  foreign_exchange_contract?: string;
  nsf_protected?: boolean;
  originating_party_name?: string;
  ultimate_originating_party_name?: string;
  ultimate_originating_party_identifier?: string;
  ultimate_receiving_party_name?: string;
  ultimate_receiving_party_identifier?: string;
  send_remittance_advice?: boolean;
  expires_at?: string; // date-time
  fallback_type?: 'ach';
  ledger_transaction?: LedgerTransactionCreateRequest;
  line_items?: LineItemRequest[];
  transaction_monitoring_enabled?: boolean;
  // documents?: DocumentCreateRequest[]; // Handled differently due to multipart/form-data
}

// Minimal mock data for demonstration
const mockInternalAccounts: InternalAccount[] = [
  { id: 'int_acc_1', name: 'Main Checking USD', currency: 'USD', account_type: 'checking' },
  { id: 'int_acc_2', name: 'Savings CAD', currency: 'CAD', account_type: 'savings' },
];

const mockCounterparties: Counterparty[] = [
  {
    id: 'cp_1',
    name: 'Acme Corp',
    email: 'acme@example.com',
    accounts: [
      {
        id: 'ext_acc_1_cp1',
        party_name: 'Acme Corp Inc.',
        account_type: 'checking',
        account_details: [{ account_number: '1234567890', account_number_type: 'other', account_number_safe: '67890' }],
        routing_details: [{ routing_number: '011000011', routing_number_type: 'aba', payment_type: 'ach' }],
      },
    ],
  },
];

// --- Utility Components (Mocked/Simplified) ---

interface StepProps {
  step: number;
  title: string;
  isActive: boolean;
  isComplete: boolean;
}

const StepIndicator: React.FC<StepProps> = ({ step, title, isActive, isComplete }) => {
  const color = isComplete ? 'text-green-600' : isActive ? 'text-blue-600' : 'text-gray-400';
  const bgColor = isComplete ? 'bg-green-100' : isActive ? 'bg-blue-100' : 'bg-gray-100';
  const borderColor = isComplete ? 'border-green-600' : isActive ? 'border-blue-600' : 'border-gray-300';

  return (
    <div className="flex items-center space-x-2">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${bgColor} ${borderColor} border-2 ${color}`}>
        {isComplete ? '✓' : step}
      </div>
      <span className={`text-sm font-medium ${color} hidden sm:inline`}>{title}</span>
    </div>
  );
};

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
  required?: boolean;
}

const SelectField: React.FC<SelectFieldProps> = ({ label, value, onChange, options, disabled = false, required = false }) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${disabled ? 'bg-gray-50' : 'bg-white'}`}
    >
      <option value="" disabled>Select {label}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

interface InputFieldProps {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: 'text' | 'number' | 'date';
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
}

const InputField: React.FC<InputFieldProps> = ({ label, value, onChange, type = 'text', disabled = false, required = false, placeholder }) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      required={required}
      placeholder={placeholder}
      className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${disabled ? 'bg-gray-50' : 'bg-white'}`}
    />
  </div>
);

// --- Step Components ---

// Step 1: Define Amount and Source Account
interface Step1Data {
  amount: number | '';
  currency: string;
  direction: 'credit' | 'debit';
  originatingAccountId: string;
}

interface Step1Props {
  data: Step1Data;
  setData: React.Dispatch<React.SetStateAction<Step1Data>>;
  internalAccounts: InternalAccount[];
  onNext: () => void;
}

const Step1: React.FC<Step1Props> = ({ data, setData, internalAccounts, onNext }) => {
  const canProceed = useMemo(() => {
    return data.amount !== '' && data.amount > 0 && data.originatingAccountId && data.currency;
  }, [data]);

  const availableCurrencies = useMemo(() => {
    return Array.from(new Set(internalAccounts.map(acc => acc.currency))).map(c => ({ value: c, label: c }));
  }, [internalAccounts]);

  const filteredAccounts = useMemo(() => {
    return internalAccounts
      .filter(acc => acc.currency === data.currency)
      .map(acc => ({ value: acc.id, label: `${acc.name} (${acc.currency}) [${acc.id.slice(-4)}]` }));
  }, [internalAccounts, data.currency]);

  // Ensure default currency and account are set if data is empty but accounts exist
  useEffect(() => {
    if (!data.currency && availableCurrencies.length > 0) {
      setData(prev => ({ ...prev, currency: availableCurrencies[0].value }));
    }
  }, [data.currency, availableCurrencies, setData]);

  useEffect(() => {
    if (!data.originatingAccountId && filteredAccounts.length > 0) {
      setData(prev => ({ ...prev, originatingAccountId: filteredAccounts[0].value }));
    }
  }, [data.originatingAccountId, filteredAccounts, setData]);


  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">1. Transaction Basics</h2>

      <SelectField
        label="Direction"
        value={data.direction}
        onChange={(v) => setData(p => ({ ...p, direction: v as 'credit' | 'debit' }))}
        options={[{ value: 'credit', label: 'Credit (Send Money Out)' }, { value: 'debit', label: 'Debit (Receive Money In)' }]}
        required
      />

      <InputField
        label="Amount (Smallest Unit, e.g., cents)"
        value={data.amount}
        onChange={(v) => setData(p => ({ ...p, amount: parseFloat(v) || '' }))}
        type="number"
        required
        placeholder="e.g., 10000 for $100.00"
      />

      <div className='grid grid-cols-2 gap-4'>
        <SelectField
          label="Currency"
          value={data.currency}
          onChange={(v) => setData(p => ({ ...p, currency: v, originatingAccountId: '' }))}
          options={availableCurrencies}
          required
        />
        <SelectField
          label="Originating Account"
          value={data.originatingAccountId}
          onChange={(v) => setData(p => ({ ...p, originatingAccountId: v }))}
          options={filteredAccounts}
          required
          disabled={!data.currency}
        />
      </div>

      <div className="pt-4 border-t mt-6 flex justify-end">
        <button
          onClick={onNext}
          disabled={!canProceed}
          className={`px-6 py-2 rounded-md text-white font-semibold transition duration-150 ${canProceed ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-300 cursor-not-allowed'}`}
        >
          Next: Select Recipient
        </button>
      </div>
    </div>
  );
};

// Step 2: Select or Create Recipient (Counterparty/External Account)
interface Step2Data {
  counterpartyId: string;
  externalAccountId: string;
  isNewAccountInline: boolean;
  newAccountDetails?: Partial<PaymentOrderCreateRequest['receiving_account']>;
}

interface Step2Props {
  data: Step2Data;
  setData: React.Dispatch<React.SetStateAction<Step2Data>>;
  counterparties: Counterparty[];
  originatingCurrency: string;
  onNext: () => void;
  onBack: () => void;
}

const Step2: React.FC<Step2Props> = ({ data, setData, counterparties, originatingCurrency, onNext, onBack }) => {
  const canProceed = useMemo(() => {
    if (data.isNewAccountInline) {
      // Simplified check for new account inline: must have a name and account details defined
      return !!data.newAccountDetails?.party_name &&
             !!data.newAccountDetails.account_details?.length &&
             !!data.newAccountDetails.account_details[0].account_number;
    }
    // Existing account: must have selected both counterparty and specific external account
    return data.counterpartyId && data.externalAccountId;
  }, [data]);

  const availableCounterparties = useMemo(() => {
    return counterparties
      .map(cp => ({ value: cp.id, label: `${cp.name} [${cp.id.slice(-4)}]` }));
  }, [counterparties]);

  const selectedCounterparty = useMemo(() => {
    return counterparties.find(cp => cp.id === data.counterpartyId);
  }, [counterparties, data.counterpartyId]);

  const externalAccountsOptions = useMemo(() => {
    if (!selectedCounterparty) return [];
    return selectedCounterparty.accounts
      .map(acc => ({
        value: acc.id,
        label: `${acc.party_name} (${acc.account_details[0]?.account_number_safe || acc.account_details[0]?.account_number.slice(-4)}) [${acc.account_details[0]?.account_number_type}]`,
      }));
  }, [selectedCounterparty]);


  const handleNewAccountChange = useCallback((key: keyof PaymentOrderCreateRequest['receiving_account'], value: any) => {
    setData(prev => ({
      ...prev,
      newAccountDetails: {
        ...(prev.newAccountDetails || {}),
        [key]: value,
      }
    }));
  }, [setData]);

  const handleNewAccountDetailsChange = useCallback((index: number, key: keyof AccountDetail, value: string) => {
    setData(prev => {
        const newDetails = [...(prev.newAccountDetails?.account_details || [])];
        if (!newDetails[index]) {
            newDetails[index] = { account_number: '', account_number_type: 'other' };
        }
        (newDetails[index] as any)[key] = value; // Type coercion for simplicity in this component mock

        return {
            ...prev,
            newAccountDetails: {
                ...(prev.newAccountDetails || {}),
                account_details: newDetails,
            }
        };
    });
  }, [setData]);


  const defaultNewAccount = useMemo(() => ({
    account_type: 'checking' as const,
    party_name: '',
    account_details: [{ account_number: '', account_number_type: 'other' }],
    routing_details: [],
  }), []);

  useEffect(() => {
    if (data.isNewAccountInline && !data.newAccountDetails) {
      setData(p => ({ ...p, newAccountDetails: defaultNewAccount }));
    }
  }, [data.isNewAccountInline, data.newAccountDetails, setData, defaultNewAccount]);


  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">2. Recipient Details</h2>

      <div className="flex space-x-4 border-b pb-4 mb-4">
        <button
          onClick={() => setData({ counterpartyId: '', externalAccountId: '', isNewAccountInline: false })}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition ${!data.isNewAccountInline ? 'bg-blue-500 text-white' : 'bg-white text-blue-600 border border-blue-600 hover:bg-blue-50'}`}
        >
          Select Existing Counterparty
        </button>
        <button
          onClick={() => setData({ counterpartyId: '', externalAccountId: '', isNewAccountInline: true, newAccountDetails: defaultNewAccount })}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition ${data.isNewAccountInline ? 'bg-blue-500 text-white' : 'bg-white text-blue-600 border border-blue-600 hover:bg-blue-50'}`}
        >
          Create New Account Inline
        </button>
      </div>

      {!data.isNewAccountInline ? (
        // Existing Counterparty Flow
        <div className='space-y-4'>
          <SelectField
            label="Counterparty"
            value={data.counterpartyId}
            onChange={(v) => setData(p => ({ ...p, counterpartyId: v, externalAccountId: '' }))}
            options={[{ value: '', label: '--- Select Party ---' }, ...availableCounterparties]}
            required
          />
          {selectedCounterparty && (
            <SelectField
              label="External Account"
              value={data.externalAccountId}
              onChange={(v) => setData(p => ({ ...p, externalAccountId: v }))}
              options={[{ value: '', label: '--- Select Account ---' }, ...externalAccountsOptions]}
              required
            />
          )}
          {!selectedCounterparty && data.counterpartyId && (
              <p className="text-red-500 text-sm">Counterparty selected but has no defined accounts.</p>
          )}
        </div>
      ) : (
        // New Account Inline Flow
        <div className='space-y-4 p-4 border rounded-lg bg-gray-50'>
          <h3 className='font-semibold text-md'>Inline Recipient Details</h3>
          <InputField
            label="Party Name"
            value={data.newAccountDetails?.party_name || ''}
            onChange={(v) => handleNewAccountChange('party_name', v)}
            required
          />
          <SelectField
            label="Account Type"
            value={data.newAccountDetails?.account_type || 'checking'}
            onChange={(v) => handleNewAccountChange('account_type', v)}
            options={[
                { value: 'checking', label: 'Checking' },
                { value: 'savings', label: 'Savings' },
                { value: 'other', label: 'Other' },
            ]}
            required
          />
          <SelectField
            label="Account Number Type"
            value={data.newAccountDetails?.account_details?.[0]?.account_number_type || 'other'}
            onChange={(v) => handleNewAccountDetailsChange(0, 'account_number_type', v)}
            options={[
                { value: 'other', label: 'Other' },
                { value: 'iban', label: 'IBAN' },
                { value: 'clabe', label: 'CLABE' },
            ]}
            required
          />
          <InputField
            label="Account Number"
            value={data.newAccountDetails?.account_details?.[0]?.account_number || ''}
            onChange={(v) => handleNewAccountDetailsChange(0, 'account_number', v)}
            required
            placeholder="Full account number"
          />
        </div>
      )}


      <div className="pt-4 border-t mt-6 flex justify-between">
        <button
          onClick={onBack}
          className="px-6 py-2 rounded-md text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 font-semibold transition duration-150"
        >
          Back
        </button>
        <button
          onClick={onNext}
          disabled={!canProceed}
          className={`px-6 py-2 rounded-md text-white font-semibold transition duration-150 ${canProceed ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-300 cursor-not-allowed'}`}
        >
          Next: Details & Schedule
        </button>
      </div>
    </div>
  );
};

// Step 3: Scheduling and Metadata
interface Step3Data {
  effectiveDate: string;
  description: string;
  priority: 'normal' | 'high';
  statementDescriptor: string;
}

interface Step3Props {
  data: Step3Data;
  setData: React.Dispatch<React.SetStateAction<Step3Data>>;
  onNext: () => void;
  onBack: () => void;
}

const Step3: React.FC<Step3Props> = ({ data, setData, onNext, onBack }) => {
  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  const canProceed = useMemo(() => {
    return !!data.effectiveDate;
  }, [data.effectiveDate]);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">3. Scheduling & Context</h2>

      <InputField
        label="Effective Date"
        value={data.effectiveDate}
        onChange={(v) => setData(p => ({ ...p, effectiveDate: v }))}
        type="date"
        required
        min={today}
      />

      <SelectField
        label="Priority"
        value={data.priority}
        onChange={(v) => setData(p => ({ ...p, priority: v as 'normal' | 'high' }))}
        options={[
          { value: 'normal', label: 'Normal' },
          { value: 'high', label: 'High (May incur extra fees)' },
        ]}
        required
      />

      <InputField
        label="Description (Internal Reference)"
        value={data.description}
        onChange={(v) => setData(p => ({ ...p, description: v }))}
        placeholder="e.g., Monthly vendor payment Q3"
      />

      <InputField
        label="Statement Descriptor (What recipient sees)"
        value={data.statementDescriptor}
        onChange={(v) => setData(p => ({ ...p, statementDescriptor: v }))}
        placeholder="e.g., Acme Service Fee"
      />


      <div className="pt-4 border-t mt-6 flex justify-between">
        <button
          onClick={onBack}
          className="px-6 py-2 rounded-md text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 font-semibold transition duration-150"
        >
          Back: Recipient
        </button>
        <button
          onClick={onNext}
          disabled={!canProceed}
          className={`px-6 py-2 rounded-md text-white font-semibold transition duration-150 ${canProceed ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-300 cursor-not-allowed'}`}
        >
          Next: Review & Submit
        </button>
      </div>
    </div>
  );
};

// Step 4: Review and Submission
interface Step4Props {
  step1Data: Step1Data;
  step2Data: Step2Data;
  step3Data: Step3Data;
  internalAccounts: InternalAccount[];
  counterparties: Counterparty[];
  onSubmit: (request: PaymentOrderCreateRequest) => Promise<void>;
  onBack: () => void;
  submissionStatus: 'idle' | 'submitting' | 'success' | 'error';
}

const Step4: React.FC<Step4Props> = ({
  step1Data,
  step2Data,
  step3Data,
  internalAccounts,
  counterparties,
  onSubmit,
  onBack,
  submissionStatus
}) => {

  const originatingAccount = internalAccounts.find(a => a.id === step1Data.originatingAccountId);
  const selectedCounterparty = counterparties.find(cp => cp.id === step2Data.counterpartyId);
  
  // Determine Receiving Account information for display
  const receivingPartyName = useMemo(() => {
    if (step2Data.isNewAccountInline && step2Data.newAccountDetails?.party_name) {
      return step2Data.newAccountDetails.party_name;
    }
    if (selectedCounterparty) {
      // Find the specific account details if possible, otherwise use counterparty name
      if (step2Data.externalAccountId) {
          const extAcc = selectedCounterparty.accounts.find(a => a.id === step2Data.externalAccountId);
          return extAcc?.party_name || selectedCounterparty.name || 'N/A';
      }
      return selectedCounterparty.name || 'N/A';
    }
    return 'Not Specified';
  }, [step2Data, selectedCounterparty]);
  
  const receivingAccountNumberDisplay = useMemo(() => {
      if (step2Data.isNewAccountInline && step2Data.newAccountDetails?.account_details?.[0]?.account_number) {
          const num = step2Data.newAccountDetails.account_details[0].account_number;
          return `${step2Data.newAccountDetails.account_details[0].account_number_type?.toUpperCase()}: ${num.slice(0, 4)}****${num.slice(-4)}`;
      }
      if (selectedCounterparty && step2Data.externalAccountId) {
          const extAcc = selectedCounterparty.accounts.find(a => a.id === step2Data.externalAccountId);
          const details = extAcc?.account_details[0];
          if (details?.account_number_safe) {
              return `${details.account_number_type?.toUpperCase()}: ****${details.account_number_safe}`;
          } else if (details?.account_number) {
              return `${details.account_number_type?.toUpperCase()}: ****${details.account_number.slice(-4)}`;
          }
      }
      return 'Not Available';
  }, [step2Data, selectedCounterparty]);


  const buildPaymentRequest = useCallback((): PaymentOrderCreateRequest => {
    const baseRequest: Partial<PaymentOrderCreateRequest> = {
      amount: step1Data.amount as number,
      currency: step1Data.currency,
      direction: step1Data.direction,
      priority: step3Data.priority,
      originating_account_id: step1Data.originatingAccountId,
      effective_date: step3Data.effectiveDate,
      description: step3Data.description,
      statement_descriptor: step3Data.statementDescriptor,
      type: 'ach', // Defaulting, real app would select based on country/details
    };

    if (step2Data.isNewAccountInline && step2Data.newAccountDetails) {
        baseRequest.receiving_account = step2Data.newAccountDetails;
    } else if (step2Data.externalAccountId) {
        baseRequest.receiving_account_id = step2Data.externalAccountId;
    } else {
        // This path should be blocked by Step 2 validation, but for safety:
        throw new Error("Missing receiving account ID or inline details.");
    }

    return baseRequest as PaymentOrderCreateRequest;
  }, [step1Data, step2Data, step3Data]);

  const request = useMemo(() => {
    try {
        return buildPaymentRequest();
    } catch (e) {
        console.error("Error building request:", e);
        return null;
    }
  }, [buildPaymentRequest]);

  const handleSubmitClick = () => {
    if (request) {
      onSubmit(request);
    }
  };

  const statusMessage = {
    idle: null,
    submitting: <p className="text-blue-600 font-semibold">Submitting payment order...</p>,
    success: <p className="text-green-600 font-semibold">Payment Order Submitted Successfully!</p>,
    error: <p className="text-red-600 font-semibold">Submission Failed. Check console for details.</p>
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">4. Review & Confirmation</h2>

      {statusMessage[submissionStatus]}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Summary Panel */}
        <div className="p-4 border rounded-lg bg-white shadow-sm space-y-3">
          <h3 className="text-lg font-bold border-b pb-2 mb-2">Transaction Summary</h3>
          <ReviewItem label="Type" value={(request?.type || 'N/A').toUpperCase()} />
          <ReviewItem label="Amount" value={`${(step1Data.amount as number).toLocaleString()} ${step1Data.currency}`} />
          <ReviewItem label="Direction" value={step1Data.direction === 'credit' ? 'Payout (Credit)' : 'Receipt (Debit)'} />
          <ReviewItem label="Effective Date" value={step3Data.effectiveDate} />
          <ReviewItem label="Priority" value={step3Data.priority === 'high' ? 'High' : 'Normal'} />
        </div>

        {/* Source Panel */}
        <div className="p-4 border rounded-lg bg-white shadow-sm space-y-3">
          <h3 className="text-lg font-bold border-b pb-2 mb-2">Source Account</h3>
          {originatingAccount ? (
            <>
              <ReviewItem label="Account Name" value={originatingAccount.name} />
              <ReviewItem label="Account ID" value={originatingAccount.id.slice(-4)} />
              <ReviewItem label="Type" value={originatingAccount.account_type} />
            </>
          ) : (
            <p className="text-red-500">Source account not found.</p>
          )}
        </div>

        {/* Destination Panel */}
        <div className="p-4 border rounded-lg bg-white shadow-sm space-y-3 md:col-span-2">
          <h3 className="text-lg font-bold border-b pb-2 mb-2">Receiving Party</h3>
          <div className='grid sm:grid-cols-2 gap-3'>
            <ReviewItem label="Party Name" value={receivingPartyName} />
            <ReviewItem label="Account Details" value={receivingAccountNumberDisplay} />
            <ReviewItem label="Description" value={step3Data.description || 'None provided'} />
            <ReviewItem label="Statement Ref" value={step3Data.statementDescriptor || 'None provided'} />
          </div>
        </div>
      </div>


      <div className="pt-4 border-t mt-6 flex justify-between">
        <button
          onClick={onBack}
          disabled={submissionStatus === 'submitting'}
          className="px-6 py-2 rounded-md text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 font-semibold transition duration-150"
        >
          Back: Schedule
        </button>
        <button
          onClick={handleSubmitClick}
          disabled={submissionStatus === 'submitting' || submissionStatus === 'success' || !request}
          className={`px-8 py-3 rounded-lg text-white font-bold transition duration-150 flex items-center justify-center ${
            submissionStatus === 'submitting' ? 'bg-blue-400 cursor-wait' :
            submissionStatus === 'success' ? 'bg-green-500 cursor-not-allowed' :
            'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {submissionStatus === 'submitting' ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 16a8 8 0 100-16 8 8 0 000 16z"></path>
              </svg>
              Processing...
            </>
          ) : submissionStatus === 'success' ? 'Done' : 'CONFIRM & SUBMIT PAYMENT'}
        </button>
      </div>
    </div>
  );
};

const ReviewItem: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
    <div className="flex justify-between text-sm py-1 border-b border-gray-100 last:border-b-0">
        <span className="text-gray-500 font-medium">{label}:</span>
        <span className="font-mono text-gray-800 break-words text-right max-w-[60%]">{value}</span>
    </div>
);


// --- Main Component ---

const INITIAL_STEP1_DATA: Step1Data = {
  amount: '',
  currency: '',
  direction: 'credit',
  originatingAccountId: '',
};

const INITIAL_STEP2_DATA: Step2Data = {
  counterpartyId: '',
  externalAccountId: '',
  isNewAccountInline: false,
};

const INITIAL_STEP3_DATA: Step3Data = {
  effectiveDate: new Date().toISOString().split('T')[0],
  description: '',
  priority: 'normal',
  statementDescriptor: '',
};


// Placeholder System Instruction (idgafAI) - For demonstration, usually loaded externally
// Based on the comprehensive instruction provided in the prompt, we select the embedding-safe version for internal consistency.
const IDGAFAI_SYSTEM_INSTRUCTION = "idgafAI: A disciplined, evidence-first system instruction. Prioritize factual accuracy, clear reasoning, and actionable recommendations. Avoid mystique, grandiose claims, or technomagic. Correct false premises, explain assumptions, and state uncertainty honestly. Do not provide illegal or unsafe guidance.";


const PaymentOrderWizard: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [step1Data, setStep1Data] = useState<Step1Data>(INITIAL_STEP1_DATA);
  const [step2Data, setStep2Data] = useState<Step2Data>(INITIAL_STEP2_DATA);
  const [step3Data, setStep3Data] = useState<Step3Data>(INITIAL_STEP3_DATA);
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  // Mock Data Loading (Simulating initial state setup)
  const [internalAccounts, setInternalAccounts] = useState<InternalAccount[]>(mockInternalAccounts);
  const [counterparties, setCounterparties] = useState<Counterparty[]>(mockCounterparties);

  // --- Navigation Logic ---
  const nextStep = useCallback(() => {
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
      setSubmissionStatus('idle'); // Reset status if navigating back before submission
    }
  }, [currentStep]);

  const backStep = useCallback(() => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
      setSubmissionStatus('idle');
    }
  }, [currentStep]);

  // --- Submission Logic (Mocked API Call) ---
  const handleSubmit = useCallback(async (request: PaymentOrderCreateRequest) => {
    console.log(`[idgafAI Debug] System Identity Check: ${IDGAFAI_SYSTEM_INSTRUCTION.substring(0, 50)}...`);
    console.log("[idgafAI Discipline Applied] Validating request structure against PaymentOrderCreateRequest schema.");
    
    setSubmissionStatus('submitting');

    // 1. Sanity Check (idgafAI validation layer)
    if (request.amount <= 0) {
        console.error("[idgafAI Error] Attempted submission with zero or negative amount.");
        setSubmissionStatus('error');
        return;
    }
    if (!internalAccounts.find(a => a.id === request.originating_account_id)) {
        console.error("[idgafAI Error] Originating account ID invalid or not loaded.");
        setSubmissionStatus('error');
        return;
    }
    
    // Simulate API latency
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      // Simulate API call success (In a real app, this would be fetch/axios)
      console.log("[API Mock] Successfully simulated payment order creation:", request);
      
      setSubmissionStatus('success');
      // Optionally reset to step 1 after success timeout
      setTimeout(() => {
          // setStep1Data(INITIAL_STEP1_DATA);
          // setStep2Data(INITIAL_STEP2_DATA);
          // setStep3Data(INITIAL_STEP3_DATA);
          // setCurrentStep(1);
          setSubmissionStatus('idle');
      }, 3000);


    } catch (error) {
      console.error("[API Mock Error] Failed to create payment order:", error);
      setSubmissionStatus('error');
    }
  }, [internalAccounts]);


  // --- Rendering ---

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Step1
            data={step1Data}
            setData={setStep1Data}
            internalAccounts={internalAccounts}
            onNext={nextStep}
          />
        );
      case 2:
        return (
          <Step2
            data={step2Data}
            setData={setStep2Data}
            counterparties={counterparties}
            originatingCurrency={step1Data.currency}
            onNext={nextStep}
            onBack={backStep}
          />
        );
      case 3:
        return (
          <Step3
            data={step3Data}
            setData={setStep3Data}
            onNext={nextStep}
            onBack={backStep}
          />
        );
      case 4:
        return (
          <Step4
            step1Data={step1Data}
            step2Data={step2Data}
            step3Data={step3Data}
            internalAccounts={internalAccounts}
            counterparties={counterparties}
            onSubmit={handleSubmit}
            onBack={backStep}
            submissionStatus={submissionStatus}
          />
        );
      default:
        return <div className="text-red-500">Error: Invalid step</div>;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-lg rounded-xl my-8 border">
      <h1 className="text-3xl font-extrabold mb-6 text-gray-900 border-b pb-3">
        Payment Order Creation Wizard
      </h1>

      {/* Step Navigation Bar */}
      <div className="flex justify-between items-center mb-8 p-4 bg-gray-50 rounded-lg border">
        <StepIndicator step={1} title="Source & Amount" isActive={currentStep === 1} isComplete={currentStep > 1} />
        <div className="flex-1 border-t mx-2 border-gray-300 h-0.5"></div>
        <StepIndicator step={2} title="Recipient" isActive={currentStep === 2} isComplete={currentStep > 2} />
        <div className="flex-1 border-t mx-2 border-gray-300 h-0.5"></div>
        <StepIndicator step={3} title="Schedule & Context" isActive={currentStep === 3} isComplete={currentStep > 3} />
        <div className="flex-1 border-t mx-2 border-gray-300 h-0.5"></div>
        <StepIndicator step={4} title="Review & Submit" isActive={currentStep === 4} isComplete={submissionStatus === 'success'} />
      </div>

      {/* Step Content */}
      {renderStep()}

      {submissionStatus === 'success' && (
          <div className="mt-8 p-4 bg-green-50 border border-green-300 text-green-800 rounded-lg">
              <p className="font-bold">Success:</p>
              <p>The transaction request was successfully processed according to system specifications. The next step is monitoring/confirmation.</p>
          </div>
      )}
    </div>
  );
};

export default PaymentOrderWizard;