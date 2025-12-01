```typescript
import {
  AccountDetail,
  AccountDetailCreateRequest,
  Counterparty,
  CounterpartyCreateRequest,
  ExternalAccount,
  ExternalAccountCreateRequest,
  InternalAccount,
  InternalAccountCreateRequest,
  PaymentOrderCreateRequest,
  RoutingDetail,
  RoutingDetailCreateRequest,
  Transaction,
  LedgerAccountCreateRequest,
  LedgerAccountCategoryCreateRequest,
  LedgerTransactionCreateRequest,
  DocumentCreateRequest,
  ExpectedPaymentCreateRequest,
  ReturnCreateRequest,
  ReversalCreateRequest,
  VirtualAccountCreateRequest
} from '@moderntreasury/mod-api';
import { apiClient } from './apiClient'; // Assuming you have an API client
import { parseAmount } from './utils'; // Assuming you have utility functions

// Define a type for the context of the AI agent
export interface AiAgentContext {
    // Add any relevant context data here, such as user information, etc.
    // For example:
    userId?: string;
}

// Define a type for a parsed command
export interface ParsedCommand {
    action: string;
    entityType?: string;
    attributes?: { [key: string]: any };
    relatedEntityId?: string; // For commands like "add account detail to external account X"
}

// Helper function to parse natural language into a ParsedCommand
export const parseCommand = (command: string): ParsedCommand => {
    // This is a placeholder for the actual parsing logic.
    // You'll need a more sophisticated NLP approach, like using a library
    // such as Dialogflow, Rasa, or spaCy.  For now, provide basic examples.

    command = command.toLowerCase();
    const parsed: ParsedCommand = { action: '' };

    // --- Account Detail ---
    if (command.includes('create account detail')) {
        parsed.action = 'create';
        parsed.entityType = 'account_detail';
        // Extract attributes - simplistic example
        const accountNumberMatch = command.match(/account number (\d+)/);
        const accountNumberTypeMatch = command.match(/account number type (\w+)/);
        if (accountNumberMatch) {
            parsed.attributes = { ...parsed.attributes, account_number: accountNumberMatch[1] };
        }
        if (accountNumberTypeMatch) {
            parsed.attributes = { ...parsed.attributes, account_number_type: accountNumberTypeMatch[1] };
        }

    }
     // --- Routing Detail ---
     if (command.includes('create routing detail')) {
        parsed.action = 'create';
        parsed.entityType = 'routing_detail';
        const routingNumberMatch = command.match(/routing number (\d+)/);
        const routingNumberTypeMatch = command.match(/routing number type (\w+)/);
        if (routingNumberMatch) {
            parsed.attributes = { ...parsed.attributes, routing_number: routingNumberMatch[1] };
        }
        if (routingNumberTypeMatch) {
            parsed.attributes = { ...parsed.attributes, routing_number_type: routingNumberTypeMatch[1] };
        }
    }
     // --- Internal Account ---
     if (command.includes('create internal account')) {
        parsed.action = 'create';
        parsed.entityType = 'internal_account';
        // Extract attributes
        const nameMatch = command.match(/name (\w+)/);
        const partyNameMatch = command.match(/party name (\w+)/);
        const currencyMatch = command.match(/currency (\w+)/);

        if (nameMatch) parsed.attributes = { ...parsed.attributes, name: nameMatch[1] };
        if (partyNameMatch) parsed.attributes = { ...parsed.attributes, party_name: partyNameMatch[1] };
        if (currencyMatch) parsed.attributes = { ...parsed.attributes, currency: currencyMatch[1].toUpperCase() };
    }

    // --- External Account ---
    if (command.includes('create external account')) {
        parsed.action = 'create';
        parsed.entityType = 'external_account';
        const counterpartyMatch = command.match(/counterparty (\w+)/); //Very basic, assumes you'll pass id later.
        if(counterpartyMatch){
            parsed.attributes = { ...parsed.attributes, counterparty_id: counterpartyMatch[1] };
        }
        const nameMatch = command.match(/name (\w+)/);
        if (nameMatch) parsed.attributes = { ...parsed.attributes, name: nameMatch[1] };
    }

    // --- Counterparty ---
    if (command.includes('create counterparty')) {
        parsed.action = 'create';
        parsed.entityType = 'counterparty';
        const nameMatch = command.match(/name (\w+)/);
        const emailMatch = command.match(/email ([\w\d@\.]+)/);

        if (nameMatch) parsed.attributes = { ...parsed.attributes, name: nameMatch[1] };
        if (emailMatch) parsed.attributes = { ...parsed.attributes, email: emailMatch[1] };
    }
    if(command.includes("get counterparty")){
        parsed.action = "get";
        parsed.entityType = 'counterparty';
        const idMatch = command.match(/counterparty (\w+)/);
        if (idMatch) parsed.relatedEntityId = idMatch[1];
    }
    if(command.includes("list counterparties")){
        parsed.action = "list";
        parsed.entityType = "counterparty";
    }

     // --- Ledger Account ---
     if (command.includes('create ledger account')) {
        parsed.action = 'create';
        parsed.entityType = 'ledger_account';
        const nameMatch = command.match(/name (\w+)/);
        const descriptionMatch = command.match(/description ([\w\s]+)/);
        const normalBalanceMatch = command.match(/normal balance (\w+)/); // credit or debit
        const ledgerIdMatch = command.match(/ledger id (\w+)/);
        const currencyMatch = command.match(/currency (\w+)/);

        if (nameMatch) parsed.attributes = { ...parsed.attributes, name: nameMatch[1] };
        if (descriptionMatch) parsed.attributes = { ...parsed.attributes, description: descriptionMatch[1] };
        if (normalBalanceMatch) parsed.attributes = { ...parsed.attributes, normal_balance: normalBalanceMatch[1] };
        if (ledgerIdMatch) parsed.attributes = { ...parsed.attributes, ledger_id: ledgerIdMatch[1] };
        if (currencyMatch) parsed.attributes = { ...parsed.attributes, currency: currencyMatch[1].toUpperCase() };

    }
     // --- Ledger Account Category ---
     if (command.includes('create ledger account category')) {
        parsed.action = 'create';
        parsed.entityType = 'ledger_account_category';
        const nameMatch = command.match(/name (\w+)/);
        const descriptionMatch = command.match(/description ([\w\s]+)/);
        const normalBalanceMatch = command.match(/normal balance (\w+)/); // credit or debit
        const ledgerIdMatch = command.match(/ledger id (\w+)/);
        const currencyMatch = command.match(/currency (\w+)/);

        if (nameMatch) parsed.attributes = { ...parsed.attributes, name: nameMatch[1] };
        if (descriptionMatch) parsed.attributes = { ...parsed.attributes, description: descriptionMatch[1] };
        if (normalBalanceMatch) parsed.attributes = { ...parsed.attributes, normal_balance: normalBalanceMatch[1] };
        if (ledgerIdMatch) parsed.attributes = { ...parsed.attributes, ledger_id: ledgerIdMatch[1] };
        if (currencyMatch) parsed.attributes = { ...parsed.attributes, currency: currencyMatch[1].toUpperCase() };

    }
    if(command.includes("list ledger account categories")){
        parsed.action = "list";
        parsed.entityType = "ledger_account_category";
    }

     // --- Ledger Transaction ---
     if (command.includes('create ledger transaction')) {
        parsed.action = 'create';
        parsed.entityType = 'ledger_transaction';
        const descriptionMatch = command.match(/description ([\w\s]+)/);
        const effectiveDateMatch = command.match(/effective date (\d{4}-\d{2}-\d{2})/); // YYYY-MM-DD
        // Assuming you'll have a helper function to parse ledger entries separately
        if (descriptionMatch) parsed.attributes = { ...parsed.attributes, description: descriptionMatch[1] };
        if (effectiveDateMatch) parsed.attributes = { ...parsed.attributes, effective_date: effectiveDateMatch[1] };
    }

     // --- Payment Order ---
     if (command.includes('create payment order')) {
        parsed.action = 'create';
        parsed.entityType = 'payment_order';
        // Example: "create payment order for $10 to counterparty X"
        const amountMatch = command.match(/\$(\d+\.?\d*)/);
        const counterpartyMatch = command.match(/counterparty (\w+)/);  // Assuming you'll pass id later.
        const typeMatch = command.match(/type (\w+)/);
        const currencyMatch = command.match(/currency (\w+)/);
        const descriptionMatch = command.match(/description ([\w\s]+)/);
        const effectiveDateMatch = command.match(/effective date (\d{4}-\d{2}-\d{2})/);
        const originatingAccountIdMatch = command.match(/originating account (\w+)/);

        if (amountMatch) parsed.attributes = { ...parsed.attributes, amount: parseAmount(amountMatch[1]) };
        if (counterpartyMatch) parsed.attributes = { ...parsed.attributes, counterparty_id: counterpartyMatch[1] };
        if (typeMatch) parsed.attributes = { ...parsed.attributes, type: typeMatch[1] };
        if(currencyMatch) parsed.attributes = { ...parsed.attributes, currency: currencyMatch[1].toUpperCase() };
        if(descriptionMatch) parsed.attributes = { ...parsed.attributes, description: descriptionMatch[1] };
        if(effectiveDateMatch) parsed.attributes = { ...parsed.attributes, effective_date: effectiveDateMatch[1] };
        if(originatingAccountIdMatch) parsed.attributes = { ...parsed.attributes, originating_account_id: originatingAccountIdMatch[1] };

    }
    if(command.includes("list payment orders")){
        parsed.action = "list";
        parsed.entityType = "payment_order";
    }

    // --- Expected Payment ---
    if (command.includes('create expected payment')) {
        parsed.action = 'create';
        parsed.entityType = 'expected_payment';
        // Example: "create expected payment for $10 to counterparty X"
        const amountMatch = command.match(/\$(\d+\.?\d*)/);
        const counterpartyMatch = command.match(/counterparty (\w+)/);  // Assuming you'll pass id later.
        const typeMatch = command.match(/type (\w+)/);
        const currencyMatch = command.match(/currency (\w+)/);
        const descriptionMatch = command.match(/description ([\w\s]+)/);
        const dateLowerBoundMatch = command.match(/from (\d{4}-\d{2}-\d{2})/);
        const dateUpperBoundMatch = command.match(/to (\d{4}-\d{2}-\d{2})/);
        const internalAccountIdMatch = command.match(/account (\w+)/);

        if (amountMatch) parsed.attributes = { ...parsed.attributes, amount_lower_bound: parseAmount(amountMatch[1]), amount_upper_bound: parseAmount(amountMatch[1]) };
        if (counterpartyMatch) parsed.attributes = { ...parsed.attributes, counterparty_id: counterpartyMatch[1] };
        if (typeMatch) parsed.attributes = { ...parsed.attributes, type: typeMatch[1] };
        if(currencyMatch) parsed.attributes = { ...parsed.attributes, currency: currencyMatch[1].toUpperCase() };
        if(descriptionMatch) parsed.attributes = { ...parsed.attributes, description: descriptionMatch[1] };
        if(dateLowerBoundMatch) parsed.attributes = { ...parsed.attributes, date_lower_bound: dateLowerBoundMatch[1] };
        if(dateUpperBoundMatch) parsed.attributes = { ...parsed.attributes, date_upper_bound: dateUpperBoundMatch[1] };
        if(internalAccountIdMatch) parsed.attributes = { ...parsed.attributes, internal_account_id: internalAccountIdMatch[1] };
    }
    if(command.includes("list expected payments")){
        parsed.action = "list";
        parsed.entityType = "expected_payment";
    }

    // --- Return ---
    if (command.includes('create return')) {
        parsed.action = 'create';
        parsed.entityType = 'return';
        // Example: "create return for payment order X"
        const paymentOrderMatch = command.match(/payment order (\w+)/);  // Assuming you'll pass id later.
        const returnCodeMatch = command.match(/return code (\w+)/);
        if (paymentOrderMatch) parsed.attributes = { ...parsed.attributes, returnable_id: paymentOrderMatch[1], returnable_type: 'payment_order' };
        if (returnCodeMatch) parsed.attributes = { ...parsed.attributes, code: returnCodeMatch[1] };
    }
     // --- Reversal ---
     if (command.includes('create reversal')) {
        parsed.action = 'create';
        parsed.entityType = 'reversal';
        // Example: "create reversal for payment order X"
        const paymentOrderMatch = command.match(/payment order (\w+)/);
        if (paymentOrderMatch) parsed.relatedEntityId = paymentOrderMatch[1];
        const reasonMatch = command.match(/reason (\w+)/);

        if(reasonMatch) parsed.attributes = { ...parsed.attributes, reason: reasonMatch[1] };
    }

     // --- Document ---
     if (command.includes('create document')) {
        parsed.action = 'create';
        parsed.entityType = 'document';
         // Simplified for example - you'd need a file upload mechanism
         // "create document for payment order X with file Y"
        const entityMatch = command.match(/(payment_order|counterparty|transaction|expected_payment) (\w+)/);
        const fileMatch = command.match(/file (\w+\.\w+)/); //Very basic file match, could be improved

        if (entityMatch) {
            parsed.attributes = { ...parsed.attributes, documentable_type: entityMatch[1], documentable_id: entityMatch[2] };
        }
        if(fileMatch) {
            parsed.attributes = {...parsed.attributes, file: fileMatch[1]}  //Simplified, just filename
        }
    }

     // --- Virtual Account ---
     if (command.includes('create virtual account')) {
        parsed.action = 'create';
        parsed.entityType = 'virtual_account';
        const nameMatch = command.match(/name (\w+)/);
        const descriptionMatch = command.match(/description ([\w\s]+)/);
        const counterpartyMatch = command.match(/counterparty (\w+)/);
        const internalAccountMatch = command.match(/internal account (\w+)/);

        if (nameMatch) parsed.attributes = { ...parsed.attributes, name: nameMatch[1] };
        if (descriptionMatch) parsed.attributes = { ...parsed.attributes, description: descriptionMatch[1] };
        if (counterpartyMatch) parsed.attributes = { ...parsed.attributes, counterparty_id: counterpartyMatch[1] };
        if (internalAccountMatch) parsed.attributes = { ...parsed.attributes, internal_account_id: internalAccountMatch[1] };
    }


    return parsed;
};

// Main service function
export const aiOrchestratorService = async (command: string, context: AiAgentContext = {}): Promise<any> => {
    const parsedCommand = parseCommand(command);

    if (!parsedCommand.action || !parsedCommand.entityType) {
        return { error: 'Could not understand the command. Please try again.' };
    }

    try {
        switch (parsedCommand.entityType) {
            case 'account_detail':
                if (parsedCommand.action === 'create' && parsedCommand.attributes) {
                    // Assuming you have the account_id from the related entity
                    if (!parsedCommand.relatedEntityId) {
                        return { error: "account_id missing" };
                    }
                    const accountDetailCreateRequest: AccountDetailCreateRequest = {
                        account_number: parsedCommand.attributes.account_number,
                        account_number_type: parsedCommand.attributes.account_number_type
                    };
                    const createdAccountDetail = await apiClient.externalAccounts.createAccountDetail(
                        parsedCommand.relatedEntityId, // Assuming external_accounts
                        'external_accounts',
                        accountDetailCreateRequest,
                    );
                    return createdAccountDetail;
                }
                break;
            case 'routing_detail':
                if (parsedCommand.action === 'create' && parsedCommand.attributes) {
                    // Assuming you have the account_id from the related entity
                    if (!parsedCommand.relatedEntityId) {
                        return { error: "account_id missing" };
                    }
                    const routingDetailCreateRequest: RoutingDetailCreateRequest = {
                        routing_number: parsedCommand.attributes.routing_number,
                        routing_number_type: parsedCommand.attributes.routing_number_type,
                    };
                    const createdRoutingDetail = await apiClient.externalAccounts.createRoutingDetail(
                        parsedCommand.relatedEntityId,
                        'external_accounts',
                        routingDetailCreateRequest
                    );
                    return createdRoutingDetail;
                }
                break;
            case 'internal_account':
                if (parsedCommand.action === 'create' && parsedCommand.attributes) {
                    const internalAccountCreateRequest: InternalAccountCreateRequest = {
                        name: parsedCommand.attributes.name,
                        party_name: parsedCommand.attributes.party_name,
                        currency: parsedCommand.attributes.currency,
                    };
                    const createdInternalAccount = await apiClient.internalAccounts.create(internalAccountCreateRequest);
                    return createdInternalAccount;
                }
                break;
            case 'external_account':
                if (parsedCommand.action === 'create' && parsedCommand.attributes) {
                   const externalAccountCreateRequest: ExternalAccountCreateRequest = {
                        counterparty_id: parsedCommand.attributes.counterparty_id,
                        name: parsedCommand.attributes.name,
                   };

                    const createdExternalAccount = await apiClient.externalAccounts.create(externalAccountCreateRequest);
                    return createdExternalAccount;
                }
                break;
            case 'counterparty':
                if (parsedCommand.action === 'create' && parsedCommand.attributes) {
                    const counterpartyCreateRequest: CounterpartyCreateRequest = {
                        name: parsedCommand.attributes.name,
                        email: parsedCommand.attributes.email,
                    };
                    const createdCounterparty = await apiClient.counterparties.create(counterpartyCreateRequest);
                    return createdCounterparty;
                }
                if(parsedCommand.action === 'get' && parsedCommand.relatedEntityId){
                    const counterparty = await apiClient.counterparties.get(parsedCommand.relatedEntityId);
                    return counterparty;
                }
                if (parsedCommand.action === 'list') {
                    const counterparties = await apiClient.counterparties.list();
                    return counterparties;
                }
                break;
            case 'ledger_account':
                if (parsedCommand.action === 'create' && parsedCommand.attributes) {
                    const ledgerAccountCreateRequest: LedgerAccountCreateRequest = {
                        name: parsedCommand.attributes.name,
                        description: parsedCommand.attributes.description,
                        normal_balance: parsedCommand.attributes.normal_balance,
                        ledger_id: parsedCommand.attributes.ledger_id,
                        currency: parsedCommand.attributes.currency,
                    };
                    const createdLedgerAccount = await apiClient.ledgerAccounts.create(ledgerAccountCreateRequest);
                    return createdLedgerAccount;
                }
                break;
            case 'ledger_account_category':
                if (parsedCommand.action === 'create' && parsedCommand.attributes) {
                    const ledgerAccountCategoryCreateRequest: LedgerAccountCategoryCreateRequest = {
                        name: parsedCommand.attributes.name,
                        description: parsedCommand.attributes.description,
                        normal_balance: parsedCommand.attributes.normal_balance,
                        ledger_id: parsedCommand.attributes.ledger_id,
                        currency: parsedCommand.attributes.currency,
                    };
                    const createdLedgerAccountCategory = await apiClient.ledgerAccountCategories.create(ledgerAccountCategoryCreateRequest);
                    return createdLedgerAccountCategory;
                }
                if (parsedCommand.action === 'list') {
                    const ledgerAccountCategories = await apiClient.ledgerAccountCategories.list();
                    return ledgerAccountCategories;
                }
                break;
            case 'ledger_transaction':
                if (parsedCommand.action === 'create' && parsedCommand.attributes) {
                    const ledgerTransactionCreateRequest: LedgerTransactionCreateRequest = {
                        description: parsedCommand.attributes.description,
                        effective_date: parsedCommand.attributes.effective_date,
                        ledger_entries: [], // You'll need to handle parsing of ledger entries
                    };
                    //  Example:  You'd need to parse the entries out of the command somehow,
                    //           and create LedgerEntryCreateRequest objects.
                    //           This part is simplified:
                    const createdLedgerTransaction = await apiClient.ledgerTransactions.create(ledgerTransactionCreateRequest);
                    return createdLedgerTransaction;
                }
                break;
            case 'payment_order':
                if (parsedCommand.action === 'create' && parsedCommand.attributes) {
                    const paymentOrderCreateRequest: PaymentOrderCreateRequest = {
                        type: parsedCommand.attributes.type,
                        amount: parsedCommand.attributes.amount,
                        direction: parsedCommand.attributes.direction,
                        priority: 'normal', // default
                        originating_account_id: parsedCommand.attributes.originating_account_id,
                        receiving_account_id: parsedCommand.attributes.counterparty_id, // Or you could infer based on counterparty ID type
                        currency: parsedCommand.attributes.currency,
                        effective_date: parsedCommand.attributes.effective_date,
                        description: parsedCommand.attributes.description,
                    };
                    const createdPaymentOrder = await apiClient.paymentOrders.create(paymentOrderCreateRequest);
                    return createdPaymentOrder;
                }
                if (parsedCommand.action === 'list') {
                    const paymentOrders = await apiClient.paymentOrders.list();
                    return paymentOrders;
                }
                break;
             case 'expected_payment':
                if (parsedCommand.action === 'create' && parsedCommand.attributes) {
                    const expectedPaymentCreateRequest: ExpectedPaymentCreateRequest = {
                        amount_lower_bound: parsedCommand.attributes.amount_lower_bound,
                        amount_upper_bound: parsedCommand.attributes.amount_upper_bound,
                        direction: parsedCommand.attributes.direction,
                        internal_account_id: parsedCommand.attributes.internal_account_id,
                        type: parsedCommand.attributes.type,
                        currency: parsedCommand.attributes.currency,
                        date_lower_bound: parsedCommand.attributes.date_lower_bound,
                        date_upper_bound: parsedCommand.attributes.date_upper_bound,
                        description: parsedCommand.attributes.description,
                        counterparty_id: parsedCommand.attributes.counterparty_id,
                    };
                    const createdExpectedPayment = await apiClient.expectedPayments.create(expectedPaymentCreateRequest);
                    return createdExpectedPayment;
                }
                if(parsedCommand.action === 'list'){
                    const expectedPayments = await apiClient.expectedPayments.list();
                    return expectedPayments;
                }
                break;
            case 'return':
                if (parsedCommand.action === 'create' && parsedCommand.attributes) {
                    const returnCreateRequest: ReturnCreateRequest = {
                        returnable_id: parsedCommand.attributes.returnable_id,
                        returnable_type: 'incoming_payment_detail',
                        code: parsedCommand.attributes.code,
                    };
                    const createdReturn = await apiClient.returns.create(returnCreateRequest);
                    return createdReturn;
                }
                break;
            case 'reversal':
                if (parsedCommand.action === 'create' && parsedCommand.relatedEntityId && parsedCommand.attributes) {
                    const reversalCreateRequest: ReversalCreateRequest = {
                        reason: parsedCommand.attributes.reason,
                    };
                    const createdReversal = await apiClient.paymentOrders.createReversal(parsedCommand.relatedEntityId, reversalCreateRequest);
                    return createdReversal;
                }
                break;
            case 'document':
                if (parsedCommand.action === 'create' && parsedCommand.attributes) {
                    //  You need to implement a way to handle file uploads. This is a simplified example.
                    // Assuming you have a file in a format that apiClient can use.
                    const documentableType = parsedCommand.attributes.documentable_type;
                    const documentableId = parsedCommand.attributes.documentable_id;

                    if (!documentableType || !documentableId) {
                        return { error: 'documentable_type and documentable_id are required' };
                    }
                     if(!parsedCommand.attributes.file){
                        return { error: "file is required"};
                     }
                    const file = parsedCommand.attributes.file; //Simplified,  just the filename
                    const documentCreateRequest: DocumentCreateRequest = {
                      file,  //  Again, simplified.  Needs real file data.
                    };
                    const createdDocument = await apiClient.documents.create(documentableType, documentableId, documentCreateRequest);
                    return createdDocument;
                 }
                 break;
            case 'virtual_account':
                if (parsedCommand.action === 'create' && parsedCommand.attributes) {
                    const virtualAccountCreateRequest: VirtualAccountCreateRequest = {
                        name: parsedCommand.attributes.name,
                        description: parsedCommand.attributes.description,
                        counterparty_id: parsedCommand.attributes.counterparty_id,
                        internal_account_id: parsedCommand.attributes.internal_account_id,
                    };
                    const createdVirtualAccount = await apiClient.virtualAccounts.create(virtualAccountCreateRequest);
                    return createdVirtualAccount;
                }
                break;
            default:
                return { error: `Action "${parsedCommand.action}" on entity "${parsedCommand.entityType}" is not supported.` };
        }
    } catch (error: any) { // Consider more specific error typing.
        console.error('API Call Error:', error);
        return { error: error.message || 'An unexpected error occurred during the API call.' };
    }
    return { error: `Could not execute command.` };
};
```