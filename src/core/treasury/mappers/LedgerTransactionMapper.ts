```typescript
import { LedgerTransaction } from "../../../domain/entities/LedgerTransaction";
import { LedgerTransaction as TreasuryLedgerTransaction } from "../../../infrastructure/treasury/types";
import { LedgerEntryMapper } from "./LedgerEntryMapper";

export class LedgerTransactionMapper {
  static toTreasury(
    ledgerTransaction: LedgerTransaction
  ): TreasuryLedgerTransaction {
    return {
      id: ledgerTransaction.id,
      object: "ledger_transaction",
      live_mode: false, // Assuming this is always false for internal mapping
      created_at: ledgerTransaction.createdAt.toISOString(),
      updated_at: ledgerTransaction.updatedAt.toISOString(),
      description: ledgerTransaction.description,
      status: ledgerTransaction.status,
      metadata: ledgerTransaction.metadata,
      effective_at: ledgerTransaction.effectiveAt.toISOString(),
      effective_date: ledgerTransaction.effectiveDate.toISOString().split("T")[0],
      ledger_entries: ledgerTransaction.ledgerEntries.map(
        LedgerEntryMapper.toTreasury
      ),
      ledger_id: ledgerTransaction.ledgerId,
      ledgerable_type: ledgerTransaction.ledgerableType,
      ledgerable_id: ledgerTransaction.ledgerableId,
      external_id: ledgerTransaction.externalId,
      posted_at: ledgerTransaction.postedAt ? ledgerTransaction.postedAt.toISOString() : null,
      version: ledgerTransaction.version,
      // Other fields not directly mapped or derived
      ledger_transaction_id: ledgerTransaction.id, // Assuming ledgerTransaction.id is the ledger_transaction_id
      ledger_account_currency: null, // Not directly available, might need context
      ledger_account_currency_exponent: null, // Not directly available, might need context
      ledger_account_id: null, // Not directly available, might need context
      ledger_account_lock_version: null, // Not directly available, might need context
      resulting_ledger_account_balances: {} as any, // Not directly available, might need context
    };
  }

  static fromTreasury(
    treasuryLedgerTransaction: TreasuryLedgerTransaction
  ): LedgerTransaction {
    return {
      id: treasuryLedgerTransaction.id,
      createdAt: new Date(treasuryLedgerTransaction.created_at),
      updatedAt: new Date(treasuryLedgerTransaction.updated_at),
      description: treasuryLedgerTransaction.description || "",
      status: treasuryLedgerTransaction.status,
      metadata: treasuryLedgerTransaction.metadata || {},
      effectiveAt: new Date(treasuryLedgerTransaction.effective_at),
      effectiveDate: new Date(treasuryLedgerTransaction.effective_date),
      ledgerEntries: treasuryLedgerTransaction.ledger_entries.map(
        LedgerEntryMapper.fromTreasury
      ),
      ledgerId: treasuryLedgerTransaction.ledger_id,
      ledgerableType: treasuryLedgerTransaction.ledgerable_type,
      ledgerableId: treasuryLedgerTransaction.ledgerable_id,
      externalId: treasuryLedgerTransaction.external_id,
      postedAt: treasuryLedgerTransaction.posted_at ? new Date(treasuryLedgerTransaction.posted_at) : null,
      version: treasuryLedgerTransaction.version,
      // Other fields not directly mapped
    };
  }
}
```