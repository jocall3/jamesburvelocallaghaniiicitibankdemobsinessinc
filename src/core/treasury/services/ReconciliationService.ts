import {
    ExpectedPayment,
    Transaction,
    TransactionLineItem,
} from '../data/models';

/**
 * Service containing core reconciliation logic.
 */
export class ReconciliationService {

    /**
     * Attempts to reconcile a list of incoming transactions against a list of expected payments.
     * This is a simplified, synchronous implementation based on basic criteria (amount, currency).
     *
     * @param transactions - List of incoming bank transactions.
     * @param expectedPayments - List of expected payment objects.
     * @returns A list of successfully reconciled transactions with associated expected payments.
     */
    public attemptReconciliation(
        transactions: Transaction[],
        expectedPayments: ExpectedPayment[],
    ): { transaction: Transaction, expectedPayment: ExpectedPayment }[] {
        const reconciledMatches: { transaction: Transaction, expectedPayment: ExpectedPayment }[] = [];
        const usedExpectedPaymentIds = new Set<string>();

        for (const transaction of transactions) {
            // Only attempt to reconcile transactions that are posted and not yet reconciled.
            if (transaction.posted && !transaction.reconciled) {
                for (const expectedPayment of expectedPayments) {
                    // Only use expected payments that haven't been used for reconciliation yet (in this batch)
                    // and are in an 'unreconciled' status.
                    if (expectedPayment.status === 'unreconciled' && !usedExpectedPaymentIds.has(expectedPayment.id)) {

                        // Basic matching criteria:
                        const amountMatches = transaction.amount >= expectedPayment.amount_lower_bound &&
                                              transaction.amount <= expectedPayment.amount_upper_bound;
                        const currencyMatches = transaction.currency === expectedPayment.currency;
                        const directionMatches = transaction.direction === expectedPayment.direction;
                        const internalAccountMatches = transaction.internal_account_id === expectedPayment.internal_account_id;

                        // Simplified: Check if type, counterparty, date constraints also align.
                        // In a real scenario, date checks would involve checking transaction date against
                        // expected payment bounds (date_lower_bound, date_upper_bound).
                        const typeMatch = expectedPayment.type ? transaction.type === expectedPayment.type : true;

                        // Note: Ignoring complex counterparty matching and metadata matching for this simple implementation.

                        if (amountMatches && currencyMatches && directionMatches && internalAccountMatches && typeMatch) {
                            reconciledMatches.push({ transaction, expectedPayment });
                            usedExpectedPaymentIds.add(expectedPayment.id);
                            
                            // Break inner loop after finding a match for this transaction
                            break;
                        }
                    }
                }
            }
        }
        return reconciledMatches;
    }

    /**
     * Applies the reconciliation match to update the state of the entities (in a transactional context).
     *
     * @param matches - The successful matches found.
     */
    public applyMatches(matches: { transaction: Transaction, expectedPayment: ExpectedPayment }[]): {
        updatedTransactions: Transaction[],
        updatedExpectedPayments: ExpectedPayment[],
        newLineItems: TransactionLineItem[]
    } {
        const updatedTransactions: Transaction[] = [];
        const updatedExpectedPayments: ExpectedPayment[] = [];
        const newLineItems: TransactionLineItem[] = [];

        for (const { transaction, expectedPayment } of matches) {
            // 1. Update Transaction status/fields
            transaction.reconciled = true;
            transaction.updated_at = new Date().toISOString();
            // Note: In a real system, we'd also link the expected payment ID back to the transaction,
            // but the provided schema doesn't have a direct field on Transaction for ExpectedPayment ID.
            updatedTransactions.push(transaction);

            // 2. Update Expected Payment status
            expectedPayment.status = 'reconciled';
            expectedPayment.reconciliation_method = 'automatic';
            expectedPayment.transaction_id = transaction.id; // Link to transaction
            expectedPayment.updated_at = new Date().toISOString();
            updatedExpectedPayments.push(expectedPayment);

            // 3. Create a Transaction Line Item (TLLI)
            // TLLIs link transactions (bank statements) to underlying business objects (ExpectedPayments/PaymentOrders).
            // This is crucial for granular ledger updates and reporting.
            const tlli: TransactionLineItem = {
                // Simplified mock data structure for TLLI since it wasn't explicitly defined in shared schemas:
                id: `tlli_${Math.random().toString(36).substring(2, 9)}`,
                object: 'transaction_line_item',
                live_mode: transaction.live_mode,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                amount: transaction.amount,
                transactable_id: expectedPayment.id,
                transactable_type: 'expected_payment',
                transaction_id: transaction.id,
                currency: transaction.currency,
                description: `Reconciliation match for EP ${expectedPayment.id}`,
            } as any; // Cast as any for missing fields not in spec structure
            
            newLineItems.push(tlli);
        }

        // Note: In a real application, this service would delegate actual database updates
        // to a repository layer, possibly within a single database transaction.

        return { updatedTransactions, updatedExpectedPayments, newLineItems };
    }
}
