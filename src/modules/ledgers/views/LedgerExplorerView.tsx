import * as React from "react";
import { observer } from "mobx-react-lite";
import { useLayoutEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Button,
  Tooltip,
  Intent,
  Tag,
  Classes,
  Position,
  MenuItem,
  Menu,
  Popover,
} from "@blueprintjs/core";
import { IconNames } from "@blueprintjs/icons";
import {
  LedgerStore,
  LedgerAccountStore,
  LedgerTransactionStore,
} from "../../../stores";
import {
  Ledger,
  LedgerAccount,
  LedgerTransaction,
  LedgerEntry,
} from "../../../types";
import { formatCurrency, formatDateTime } from "../../../utils/formatters";
import { ExplorerBreadcrumbs } from "../components/ExplorerBreadcrumbs";
import { LedgerAccountFilter } from "../components/LedgerAccountFilter";
import { LedgerTransactionFilter } from "../components/LedgerTransactionFilter";
import { LedgerEntryTable } from "../components/LedgerEntryTable";
import { LedgerAccountTable } from "../components/LedgerAccountTable";
import { LedgerTransactionTable } from "../components/LedgerTransactionTable";

const PAGE_SIZE = 50;

interface Props {
  ledgerStore: LedgerStore;
  ledgerAccountStore: LedgerAccountStore;
  ledgerTransactionStore: LedgerTransactionStore;
}

export const LedgerExplorerView: React.FC<Props> = observer(
  ({ ledgerStore, ledgerAccountStore, ledgerTransactionStore }) => {
    const navigate = useNavigate();
    const [selectedLedgerId, setSelectedLedgerId] = useState<string | null>(null);
    const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
    const [view, setView] = useState<"ledgers" | "accounts" | "transactions">(
      "ledgers"
    );
    const [ledgerFilter, setLedgerFilter] = useState({});
    const [accountFilter, setAccountFilter] = useState({});
    const [transactionFilter, setTransactionFilter] = useState({});

    useLayoutEffect(() => {
      ledgerStore.fetchLedgers();
    }, [ledgerStore]);

    const ledgers = ledgerStore.ledgers;
    const ledgerMap = useMemo(
      () => new Map(ledgers.map((l) => [l.id, l])),
      [ledgers]
    );

    const accounts = ledgerAccountStore.accounts;
    const accountMap = useMemo(
      () => new Map(accounts.map((a) => [a.id, a])),
      [accounts]
    );

    const transactions = ledgerTransactionStore.transactions;

    const handleSelectLedger = (ledgerId: string) => {
      setSelectedLedgerId(ledgerId);
      ledgerAccountStore.setFilter({ ledger_id: ledgerId });
      ledgerTransactionStore.setFilter({ ledger_id: ledgerId });
      setView("accounts");
    };

    const handleSelectAccount = (accountId: string) => {
      setSelectedAccountId(accountId);
      ledgerTransactionStore.setFilter({ ledger_account_id: accountId });
      setView("transactions");
    };

    const handleBackToLedgers = () => {
      setSelectedLedgerId(null);
      setSelectedAccountId(null);
      ledgerAccountStore.setFilter({});
      ledgerTransactionStore.setFilter({});
      setView("ledgers");
    };

    const handleBackToAccounts = () => {
      setSelectedAccountId(null);
      ledgerTransactionStore.setFilter({ ledger_id: selectedLedgerId });
      setView("accounts");
    };

    const renderBreadcrumbs = () => {
      const breadcrumbs = [
        {
          text: "Ledgers",
          onClick: handleBackToLedgers,
          disabled: view === "ledgers",
        },
      ];

      if (selectedLedgerId) {
        const ledger = ledgerMap.get(selectedLedgerId);
        breadcrumbs.push({
          text: ledger?.name || selectedLedgerId,
          onClick: () => setView("accounts"),
          disabled: view === "accounts",
        });
      }

      if (selectedAccountId) {
        const account = accountMap.get(selectedAccountId);
        breadcrumbs.push({
          text: account?.name || selectedAccountId,
          onClick: () => setView("transactions"),
          disabled: view === "transactions",
        });
      }

      return <ExplorerBreadcrumbs items={breadcrumbs} />;
    };

    const renderContent = () => {
      switch (view) {
        case "ledgers":
          return (
            <LedgerTable
              ledgers={ledgers}
              onSelectLedger={handleSelectLedger}
              onFilterChange={setLedgerFilter}
              filter={ledgerFilter}
            />
          );
        case "accounts":
          return (
            <LedgerAccountTableContent
              selectedLedgerId={selectedLedgerId!}
              onSelectAccount={handleSelectAccount}
              onFilterChange={setAccountFilter}
              filter={accountFilter}
              ledgerAccountStore={ledgerAccountStore}
              ledgerMap={ledgerMap}
            />
          );
        case "transactions":
          return (
            <LedgerTransactionTableContent
              selectedAccountId={selectedAccountId!}
              onFilterChange={setTransactionFilter}
              filter={transactionFilter}
              ledgerTransactionStore={ledgerTransactionStore}
              accountMap={accountMap}
            />
          );
        default:
          return null;
      }
    };

    return (
      <div className="view-container">
        <div className="explorer-header">
          <h2>Ledger Explorer</h2>
          {renderBreadcrumbs()}
          <div className="explorer-actions">
            {selectedAccountId && (
              <Button
                icon={IconNames.ARROW_LEFT}
                text="Back to Accounts"
                onClick={handleBackToAccounts}
              />
            )}
            {selectedLedgerId && !selectedAccountId && (
              <Button
                icon={IconNames.ARROW_LEFT}
                text="Back to Ledgers"
                onClick={handleBackToLedgers}
              />
            )}
          </div>
        </div>
        <div className="explorer-content">{renderContent()}</div>
      </div>
    );
  }
);

interface LedgerTableProps {
  ledgers: Ledger[];
  onSelectLedger: (id: string) => void;
  onFilterChange: (filter: any) => void;
  filter: any;
}

const LedgerTable: React.FC<LedgerTableProps> = ({
  ledgers,
  onSelectLedger,
  onFilterChange,
  filter,
}) => {
  const [pagination, setPagination] = useState({ after: "", page: 1 });

  useLayoutEffect(() => {
    LedgerStore.fetchLedgers(PAGE_SIZE, filter, pagination.after);
  }, [filter, pagination.after]);

  const handleNextPage = () => {
    if (LedgerStore.hasMore) {
      setPagination((prev) => ({
        ...prev,
        after: LedgerStore.cursors.next,
        page: prev.page + 1,
      }));
    }
  };

  const handlePrevPage = () => {
    if (pagination.page > 1) {
      // In a real app, you'd need a way to fetch the previous page specifically,
      // which often requires tracking previous cursors or relying on an API that supports pagination backwards.
      // For this simulation, we'll just reset to page 1 if not on page 1.
      setPagination({ after: "", page: 1 });
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    const newFilter = { ...filter, [key]: value };
    onFilterChange(newFilter);
    setPagination({ after: "", page: 1 });
  };

  return (
    <div className="table-container">
      <h3>Ledgers</h3>
      <LedgerFilterComponent onFilterChange={handleFilterChange} filter={filter} />
      <table className={Classes.HTML_TABLE + " " + Classes.HTML_TABLE_BORDERED}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Description</th>
            <th>Created At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {ledgers.map((ledger) => (
            <tr key={ledger.id}>
              <td>{ledger.id.substring(0, 8)}</td>
              <td>{ledger.name}</td>
              <td>{ledger.description}</td>
              <td>{formatDateTime(ledger.created_at)}</td>
              <td>
                <Button
                  icon={IconNames.EYE_OPEN}
                  text="View Accounts"
                  onClick={() => onSelectLedger(ledger.id)}
                  small
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="table-footer">
        <Button
          onClick={handlePrevPage}
          disabled={pagination.page === 1 || !LedgerStore.hasMore}
          icon={IconNames.ARROW_LEFT}
          text="Previous"
          small
        />
        <span>
          Page: {pagination.page}
          {LedgerStore.hasMore && "..."}
        </span>
        <Button
          onClick={handleNextPage}
          disabled={!LedgerStore.hasMore}
          icon={IconNames.ARROW_RIGHT}
          text="Next"
          iconPosition="right"
          small
        />
      </div>
    </div>
  );
};

interface LedgerFilterComponentProps {
  onFilterChange: (key: string, value: any) => void;
  filter: any;
}

const LedgerFilterComponent: React.FC<LedgerFilterComponentProps> = ({
  onFilterChange,
  filter,
}) => {
  const [name, setName] = useState(filter.name || "");

  const applyFilters = () => {
    onFilterChange("name", name);
  };

  return (
    <div style={{ marginBottom: "15px", display: "flex", gap: "10px" }}>
      <input
        className={Classes.INPUT}
        type="text"
        placeholder="Filter by Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") applyFilters();
        }}
        style={{ width: "250px" }}
      />
      <Button onClick={applyFilters} icon={IconNames.FILTER_TROPHY} text="Apply" />
      {filter.name && (
        <Button
          onClick={() => {
            onFilterChange("name", undefined);
            setName("");
          }}
          icon={IconNames.TRASH}
          text="Clear"
        />
      )}
    </div>
  );
};

interface LedgerAccountTableContentProps {
  selectedLedgerId: string;
  onSelectAccount: (id: string) => void;
  onFilterChange: (filter: any) => void;
  filter: any;
  ledgerAccountStore: LedgerAccountStore;
  ledgerMap: Map<string, Ledger>;
}

const LedgerAccountTableContent: React.FC<LedgerAccountTableContentProps> = ({
  selectedLedgerId,
  onSelectAccount,
  onFilterChange,
  filter,
  ledgerAccountStore,
  ledgerMap,
}) => {
  const [pagination, setPagination] = useState({ after: "", page: 1 });

  useLayoutEffect(() => {
    ledgerAccountStore.fetchAccounts(
      PAGE_SIZE,
      { ...filter, ledger_id: selectedLedgerId },
      pagination.after
    );
  }, [
    ledgerAccountStore,
    selectedLedgerId,
    filter,
    pagination.after,
  ]);

  const handleNextPage = () => {
    if (ledgerAccountStore.hasMore) {
      setPagination((prev) => ({
        ...prev,
        after: ledgerAccountStore.cursors.next,
        page: prev.page + 1,
      }));
    }
  };

  const handlePrevPage = () => {
    if (pagination.page > 1) {
      setPagination({ after: "", page: 1 });
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    const newFilter = { ...filter, [key]: value };
    onFilterChange(newFilter);
    setPagination({ after: "", page: 1 });
  };

  const currentLedger = ledgerMap.get(selectedLedgerId);

  return (
    <div className="table-container">
      <h3>Accounts for Ledger: {currentLedger?.name || selectedLedgerId.substring(0, 8)}</h3>
      <LedgerAccountFilterComponent
        onFilterChange={handleFilterChange}
        filter={filter}
        ledgerId={selectedLedgerId}
      />
      <LedgerAccountTable
        accounts={ledgerAccountStore.accounts}
        onAccountSelect={onSelectAccount}
        onNextPage={handleNextPage}
        onPrevPage={handlePrevPage}
        hasMore={ledgerAccountStore.hasMore}
        page={pagination.page}
      />
    </div>
  );
};

interface LedgerAccountFilterComponentProps {
  onFilterChange: (key: string, value: any) => void;
  filter: any;
  ledgerId: string;
}

const LedgerAccountFilterComponent: React.FC<LedgerAccountFilterComponentProps> = ({
  onFilterChange,
  filter,
  ledgerId,
}) => {
  const [name, setName] = useState(filter.name || "");
  const [normalBalance, setNormalBalance] = useState(filter.normal_balance || "");

  const applyFilters = () => {
    onFilterChange("name", name);
    onFilterChange("normal_balance", normalBalance);
  };

  return (
    <div style={{ marginBottom: "15px", display: "flex", gap: "10px", flexWrap: 'wrap' }}>
      <input
        className={Classes.INPUT}
        type="text"
        placeholder="Filter by Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{ width: "200px" }}
      />
      <select
        className={Classes.SELECT}
        value={normalBalance}
        onChange={(e) => setNormalBalance(e.target.value)}
      >
        <option value="">All Normal Balances</option>
        <option value="credit">Credit</option>
        <option value="debit">Debit</option>
      </select>
      <Button onClick={applyFilters} icon={IconNames.FILTER_TROPHY} text="Apply" />
      {(filter.name || filter.normal_balance) && (
        <Button
          onClick={() => {
            onFilterChange("name", undefined);
            onFilterChange("normal_balance", undefined);
            setName("");
            setNormalBalance("");
          }}
          icon={IconNames.TRASH}
          text="Clear"
        />
      )}
    </div>
  );
};

interface LedgerTransactionTableContentProps {
  selectedAccountId: string;
  onFilterChange: (filter: any) => void;
  filter: any;
  ledgerTransactionStore: LedgerTransactionStore;
  accountMap: Map<string, LedgerAccount>;
}

const LedgerTransactionTableContent: React.FC<LedgerTransactionTableContentProps> = ({
  selectedAccountId,
  onFilterChange,
  filter,
  ledgerTransactionStore,
  accountMap,
}) => {
  const [pagination, setPagination] = useState({ after: "", page: 1 });

  useLayoutEffect(() => {
    ledgerTransactionStore.fetchTransactions(
      PAGE_SIZE,
      { ...filter, ledger_account_id: selectedAccountId },
      pagination.after
    );
  }, [
    ledgerTransactionStore,
    selectedAccountId,
    filter,
    pagination.after,
  ]);

  const handleNextPage = () => {
    if (ledgerTransactionStore.hasMore) {
      setPagination((prev) => ({
        ...prev,
        after: ledgerTransactionStore.cursors.next,
        page: prev.page + 1,
      }));
    }
  };

  const handlePrevPage = () => {
    if (pagination.page > 1) {
      setPagination({ after: "", page: 1 });
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    const newFilter = { ...filter, [key]: value };
    onFilterChange(newFilter);
    setPagination({ after: "", page: 1 });
  };

  const currentAccount = accountMap.get(selectedAccountId);

  return (
    <div className="table-container">
      <h3>Transactions for Account: {currentAccount?.name || selectedAccountId.substring(0, 8)}</h3>
      <LedgerTransactionFilterComponent
        onFilterChange={handleFilterChange}
        filter={filter}
        accountId={selectedAccountId}
      />
      <LedgerTransactionTable
        transactions={ledgerTransactionStore.transactions}
        onNextPage={handleNextPage}
        onPrevPage={handlePrevPage}
        hasMore={ledgerTransactionStore.hasMore}
        page={pagination.page}
        onTransactionSelect={(txId) => navigate(`/transactions/${txId}`)}
      />
    </div>
  );
};

interface LedgerTransactionFilterComponentProps {
  onFilterChange: (key: string, value: any) => void;
  filter: any;
  accountId: string;
}

const LedgerTransactionFilterComponent: React.FC<LedgerTransactionFilterComponentProps> = ({
  onFilterChange,
  filter,
  accountId,
}) => {
  const [externalId, setExternalId] = useState(filter.external_id || "");
  const [status, setStatus] = useState(filter.status || "");

  const applyFilters = () => {
    onFilterChange("external_id", externalId);
    onFilterChange("status", status);
  };

  return (
    <div style={{ marginBottom: "15px", display: "flex", gap: "10px", flexWrap: 'wrap' }}>
      <input
        className={Classes.INPUT}
        type="text"
        placeholder="Filter by External ID"
        value={externalId}
        onChange={(e) => setExternalId(e.target.value)}
        style={{ width: "200px" }}
      />
      <select
        className={Classes.SELECT}
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        <option value="">All Statuses</option>
        <option value="posted">Posted</option>
        <option value="pending">Pending</option>
        <option value="archived">Archived</option>
      </select>
      <Button onClick={applyFilters} icon={IconNames.FILTER_TROPHY} text="Apply" />
      {(filter.external_id || filter.status) && (
        <Button
          onClick={() => {
            onFilterChange("external_id", undefined);
            onFilterChange("status", undefined);
            setExternalId("");
            setStatus("");
          }}
          icon={IconNames.TRASH}
          text="Clear"
        />
      )}
    </div>
  );
};

// --- Mocked/Simplified Component Implementations for Raw Code Return ---

const ExplorerBreadcrumbs: React.FC<{ items: { text: string; onClick: () => void; disabled?: boolean }[] }> = ({ items }) => (
  <div style={{ display: "flex", gap: "5px", alignItems: "center", margin: "10px 0" }}>
    {items.map((item, index) => (
      <React.Fragment key={index}>
        <Button
          text={item.text}
          onClick={item.onClick}
          disabled={item.disabled}
          minimal
          small
          style={{ color: item.disabled ? "gray" : "inherit" }}
        />
        {index < items.length - 1 && <span>/</span>}
      </React.Fragment>
    ))}
  </div>
);

const LedgerAccountTable: React.FC<{
  accounts: LedgerAccount[];
  onAccountSelect: (id: string) => void;
  onNextPage: () => void;
  onPrevPage: () => void;
  hasMore: boolean;
  page: number;
}> = ({ accounts, onAccountSelect, onNextPage, onPrevPage, hasMore, page }) => (
  <>
    <table className={Classes.HTML_TABLE + " " + Classes.HTML_TABLE_BORDERED}>
      <thead>
        <tr>
          <th>ID</th>
          <th>Name</th>
          <th>Normal Balance</th>
          <th>Currency</th>
          <th>Lock Version</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {accounts.map((account) => (
          <tr key={account.id}>
            <td>{account.id.substring(0, 8)}</td>
            <td>{account.name}</td>
            <td>
              <Tag intent={account.normal_balance === 'credit' ? Intent.PRIMARY : Intent.WARNING}>
                {account.normal_balance}
              </Tag>
            </td>
            <td>{account.currency}</td>
            <td>{account.lock_version}</td>
            <td>
              <Button
                icon={IconNames.EYE_OPEN}
                text="View Transactions"
                onClick={() => onAccountSelect(account.id)}
                small
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    <div className="table-footer">
      <Button onClick={onPrevPage} disabled={page === 1} icon={IconNames.ARROW_LEFT} text="Previous" small />
      <span>Page: {page} {hasMore && "..."}</span>
      <Button
        onClick={onNextPage}
        disabled={!hasMore}
        icon={IconNames.ARROW_RIGHT}
        iconPosition="right"
        text="Next"
        small
      />
    </div>
  </>
);

const LedgerTransactionTable: React.FC<{
  transactions: LedgerTransaction[];
  onTransactionSelect: (txId: string) => void;
  onNextPage: () => void;
  onPrevPage: () => void;
  hasMore: boolean;
  page: number;
}> = ({ transactions, onTransactionSelect, onNextPage, onPrevPage, hasMore, page }) => (
  <>
    <table className={Classes.HTML_TABLE + " " + Classes.HTML_TABLE_BORDERED}>
      <thead>
        <tr>
          <th>ID</th>
          <th>Description</th>
          <th>Effective Date</th>
          <th>Status</th>
          <th>Total Amount</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((tx) => (
          <tr key={tx.id}>
            <td>{tx.id.substring(0, 8)}</td>
            <td>{tx.description || "No Description"}</td>
            <td>{tx.effective_date}</td>
            <td>
              <Tag intent={tx.status === 'posted' ? Intent.SUCCESS : Intent.PRIMARY}>
                {tx.status}
              </Tag>
            </td>
            <td>
                {/* Summing up entries for total amount visualization */}
                {tx.ledger_entries.length > 0 ? (
                    tx.ledger_entries.reduce((sum, entry) => {
                        const amountValue = entry.amount;
                        if (entry.direction === 'credit') {
                            return sum + amountValue;
                        } else if (entry.direction === 'debit') {
                            return sum - amountValue;
                        }
                        return sum;
                    }, 0)
                ) : (
                    0
                )}
            </td>
            <td>
              <Button
                icon={IconNames.INFO_SIGN}
                text="Details"
                onClick={() => onTransactionSelect(tx.id)}
                small
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    <div className="table-footer">
      <Button onClick={onPrevPage} disabled={page === 1} icon={IconNames.ARROW_LEFT} text="Previous" small />
      <span>Page: {page} {hasMore && "..."}</span>
      <Button
        onClick={onNextPage}
        disabled={!hasMore}
        icon={IconNames.ARROW_RIGHT}
        iconPosition="right"
        text="Next"
        small
      />
    </div>
  </>
);
// End of Mocked/Simplified Component Implementations
