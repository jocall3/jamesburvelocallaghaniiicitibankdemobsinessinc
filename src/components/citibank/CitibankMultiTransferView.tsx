```typescript
import React, { useState, useEffect, useCallback } from 'react';
import { useMoneyMovement } from './MoneyMovementContext';
import {
  SourceAccounts,
  PayeeSourceAccountCombinations,
  InternalDomesticPayments,
  ExternalDomesticPayments,
  ExecutePaymentInitiationTransactionMultipleTransfersAsyncResponse,
  ExecutePaymentInitiationTransactionMultipleTransfersConfirmationAsyncResponse,
} from './models'; // Assuming models are in a separate file

type TransferInstruction = (InternalDomesticPayments | ExternalDomesticPayments) & {
  payeeNickName: string;
  isExternal: boolean;
  uniqueId: number; // For React key prop
};

const CitibankMultiTransferView: React.FC = () => {
  const { api, accessToken, uuid, generateNewUuid } = useMoneyMovement();

  // Component State
  const [sourceAccounts, setSourceAccounts] = useState<SourceAccounts[]>([]);
  const [payees, setPayees] = useState<PayeeSourceAccountCombinations[]>([]);
  const [selectedSourceAccountId, setSelectedSourceAccountId] = useState<string>('');
  
  // Form state for adding a new transfer
  const [selectedPayeeId, setSelectedPayeeId] = useState<string>('');
  const [transferAmount, setTransferAmount] = useState<string>('');

  // Bundle state
  const [transferBundle, setTransferBundle] = useState<TransferInstruction[]>([]);
  const [totalAmount, setTotalAmount] = useState<number>(0);

  // API flow state
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [executionResponse, setExecutionResponse] = useState<ExecutePaymentInitiationTransactionMultipleTransfersAsyncResponse | null>(null);
  const [confirmationResponse, setConfirmationResponse] = useState<ExecutePaymentInitiationTransactionMultipleTransfersConfirmationAsyncResponse | null>(null);

  // Fetch initial data for dropdowns
  const fetchEligibilityData = useCallback(async () => {
    if (!api || !accessToken) return;
    setIsLoading(true);
    setError(null);
    try {
      generateNewUuid();
      const response = await api.retrievePaymentInitiationTransactionBulkSourceAccountAndPayeeEligibility(accessToken, uuid);
      
      const allSourceAccounts: SourceAccounts[] = [];
      const allPayees: PayeeSourceAccountCombinations[] = [];

      response.sourceAccountAndPayee?.forEach(group => {
        if (group.sourceAccounts) {
          allSourceAccounts.push(...group.sourceAccounts);
        }
        if (group.payeeSourceAccountCombinations) {
          allPayees.push(...group.payeeSourceAccountCombinations);
        }
      });

      setSourceAccounts(allSourceAccounts);
      setPayees(allPayees);

      if (allSourceAccounts.length > 0) {
        setSelectedSourceAccountId(allSourceAccounts[0].sourceAccountId);
      }
      if (allPayees.length > 0) {
        setSelectedPayeeId(allPayees[0].payeeId);
      }

    } catch (err: any) {
      setError(`Failed to fetch eligibility data: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [api, accessToken, uuid, generateNewUuid]);

  useEffect(() => {
    fetchEligibilityData();
  }, [fetchEligibilityData]);

  useEffect(() => {
    const newTotal = transferBundle.reduce((sum, item) => sum + (Number(item.transactionAmount) || 0), 0);
    setTotalAmount(newTotal);
  }, [transferBundle]);

  const handleAddTransfer = () => {
    const amount = parseFloat(transferAmount);
    if (!selectedPayeeId || isNaN(amount) || amount <= 0) {
      setError("Please select a valid payee and enter a positive amount.");
      return;
    }
    setError(null);

    const payee = payees.find(p => p.payeeId === selectedPayeeId);
    if (!payee) {
      setError("Selected payee not found.");
      return;
    }

    // Determine if it's an external transfer.
    // Assumption: If paymentMethods are specified and not empty, it's external.
    const isExternal = payee.paymentMethods && payee.paymentMethods.length > 0 && payee.paymentMethods[0].paymentMethod !== null;
    
    const newInstruction: TransferInstruction = {
      uniqueId: Date.now(),
      payeeId: payee.payeeId,
      payeeNickName: payee.payeeNickName,
      transactionAmount: amount,
      transferCurrencyIndicator: 'SOURCE_ACCOUNT_CURRENCY',
      chargeBearer: 'SHARED', // Common default
      isExternal,
      ...(isExternal && { paymentMethod: payee.paymentMethods[0].paymentMethod || 'ACH' }) // Use first available payment method
    };

    setTransferBundle(prev => [...prev, newInstruction]);
    setTransferAmount(''); // Reset form
  };

  const handleRemoveTransfer = (uniqueId: number) => {
    setTransferBundle(prev => prev.filter(item => item.uniqueId !== uniqueId));
  };

  const handleExecuteBundle = async () => {
    if (!api || !accessToken || transferBundle.length === 0 || !selectedSourceAccountId) {
      setError("Cannot execute. Missing API client, token, source account, or transfers in the bundle.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setExecutionResponse(null);
    setConfirmationResponse(null);

    const internalPayments: InternalDomesticPayments[] = transferBundle
      .filter(t => !t.isExternal)
      .map(({ payeeNickName, isExternal, uniqueId, ...rest }) => rest);

    const externalPayments: ExternalDomesticPayments[] = transferBundle
      .filter(t => t.isExternal)
      .map(({ payeeNickName, isExternal, uniqueId, ...rest }) => rest as ExternalDomesticPayments);

    try {
      generateNewUuid();
      const response = await api.executePaymentInitiationTransactionMultipleTransfersAsync(accessToken, uuid, {
        sourceAccountId: selectedSourceAccountId,
        totalTransferAmount: totalAmount,
        typeOfTransfers: 'INTERNAL_AND_EXTERNAL_DOMESTIC', // Adjust if only one type is supported
        internalDomesticPayments: internalPayments.length > 0 ? internalPayments : undefined,
        externalDomesticPayments: externalPayments.length > 0 ? externalPayments : undefined,
      });
      setExecutionResponse(response);
    } catch (err: any) {
      setError(`Execution failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmBundle = async () => {
    if (!api || !accessToken || !executionResponse?.tppBundleId) {
      setError("Cannot confirm. Missing API client, token, or bundle ID from execution step.");
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      generateNewUuid();
      // Assumption: The tppBundleId from the execution step is the controlFlowId for confirmation.
      const response = await api.executePaymentInitiationTransactionMultipleTransfersConfirmationAsync(accessToken, uuid, {
        controlFlowId: executionResponse.tppBundleId,
      });
      setConfirmationResponse(response);
      setTransferBundle([]); // Clear bundle on success
    } catch (err: any) {
      setError(`Confirmation failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const resetFlow = () => {
    setTransferBundle([]);
    setTotalAmount(0);
    setError(null);
    setExecutionResponse(null);
    setConfirmationResponse(null);
  };

  return (
    <div className="p-4 bg-gray-50 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">Multiple Transfers Execution</h2>

      {isLoading && <div className="text-center p-4">Loading...</div>}
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">{error}</div>}

      {!executionResponse && !confirmationResponse && (
        <>
          {/* Step 1: Build the Bundle */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="sourceAccount" className="block text-sm font-medium text-gray-700">Source Account</label>
              <select
                id="sourceAccount"
                value={selectedSourceAccountId}
                onChange={(e) => setSelectedSourceAccountId(e.target.value)}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                disabled={sourceAccounts.length === 0}
              >
                {sourceAccounts.map(acc => (
                  <option key={acc.sourceAccountId} value={acc.sourceAccountId}>
                    {acc.accountNickName || acc.productName} - {acc.displaySourceAccountNumber} (Balance: {acc.availableBalance?.toFixed(2)} {acc.sourceAccountCurrencyCode})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-700 mb-3">Add Transfer to Bundle</h3>
            <div className="flex flex-wrap items-end gap-4">
              <div className="flex-grow">
                <label htmlFor="payee" className="block text-sm font-medium text-gray-700">Payee</label>
                <select
                  id="payee"
                  value={selectedPayeeId}
                  onChange={(e) => setSelectedPayeeId(e.target.value)}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                  disabled={payees.length === 0}
                >
                  {payees.map(p => (
                    <option key={p.payeeId} value={p.payeeId}>{p.payeeNickName} - {p.displayPayeeAccountNumber}</option>
                  ))}
                </select>
              </div>
              <div className="flex-grow">
                <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Amount</label>
                <input
                  type="number"
                  id="amount"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  placeholder="e.g., 150.00"
                  className="mt-1 block w-full pl-3 pr-3 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                />
              </div>
              <button
                onClick={handleAddTransfer}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                disabled={isLoading}
              >
                Add to Bundle
              </button>
            </div>
          </div>

          {/* Current Bundle */}
          <div className="mt-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-3">Current Bundle</h3>
            {transferBundle.length === 0 ? (
              <p className="text-gray-500">No transfers added yet.</p>
            ) : (
              <div className="space-y-2">
                {transferBundle.map((t) => (
                  <div key={t.uniqueId} className="flex justify-between items-center bg-gray-100 p-3 rounded-md">
                    <div>
                      <p className="font-medium">{t.payeeNickName}</p>
                      <p className="text-sm text-gray-600">{t.isExternal ? 'External' : 'Internal'} Transfer</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-lg">{Number(t.transactionAmount).toFixed(2)}</p>
                      <button onClick={() => handleRemoveTransfer(t.uniqueId)} className="text-red-500 hover:text-red-700 text-sm">Remove</button>
                    </div>
                  </div>
                ))}
                <div className="flex justify-between items-center bg-gray-200 p-3 rounded-md mt-4 font-bold text-lg">
                  <span>Total ({transferBundle.length} transfers)</span>
                  <span>{totalAmount.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 text-right">
            <button
              onClick={handleExecuteBundle}
              disabled={isLoading || transferBundle.length === 0}
              className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400"
            >
              Execute Bundle
            </button>
          </div>
        </>
      )}

      {/* Step 2: Confirmation */}
      {executionResponse && !confirmationResponse && (
        <div className="bg-yellow-50 border border-yellow-300 p-6 rounded-lg mt-6">
          <h3 className="text-xl font-semibold text-yellow-800">Awaiting Confirmation</h3>
          <p className="mt-2 text-gray-700">The transfer bundle has been submitted for processing. Please review the details and confirm.</p>
          <div className="mt-4 space-y-2 bg-white p-4 rounded">
            <p><strong>Status:</strong> <span className="font-mono bg-gray-100 px-2 py-1 rounded">{executionResponse.transactionStatus}</span></p>
            <p><strong>TPP Bundle ID:</strong> <span className="font-mono bg-gray-100 px-2 py-1 rounded">{executionResponse.tppBundleId}</span></p>
            <p><strong>Citi Bundle ID:</strong> <span className="font-mono bg-gray-100 px-2 py-1 rounded">{executionResponse.citiBundleId}</span></p>
          </div>
          <div className="mt-6 text-right">
            <button
              onClick={handleConfirmBundle}
              disabled={isLoading}
              className="bg-yellow-500 text-white px-6 py-3 rounded-md hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:bg-gray-400"
            >
              Confirm Bundle
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Final Result */}
      {confirmationResponse && (
        <div className="bg-green-50 border border-green-300 p-6 rounded-lg mt-6">
          <h3 className="text-xl font-semibold text-green-800">Bundle Confirmed Successfully!</h3>
          <div className="mt-4 space-y-2 bg-white p-4 rounded">
            <p><strong>Final Status:</strong> <span className="font-mono bg-gray-100 px-2 py-1 rounded">{confirmationResponse.transactionStatus}</span></p>
            <p><strong>TPP Bundle ID:</strong> <span className="font-mono bg-gray-100 px-2 py-1 rounded">{confirmationResponse.tppBundleId}</span></p>
            <p><strong>Citi Bundle ID:</strong> <span className="font-mono bg-gray-100 px-2 py-1 rounded">{confirmationResponse.citiBundleId}</span></p>
          </div>
          <div className="mt-6 text-right">
            <button
              onClick={resetFlow}
              className="bg-indigo-600 text-white px-6 py-3 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Start New Bundle
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CitibankMultiTransferView;
```