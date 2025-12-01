```typescript
import React, { useState, useMemo, useCallback } from 'react';

// Define the Transaction interface based on the OpenAPI schema
interface Transaction {
    id: number;
    amount: number;
    accountId: number;
    customerId: number;
    status: 'active' | 'pending' | 'shadow';
    description: string;
    memo?: string;
    type?: string;
    transactionDate?: number; // Unix epoch time
    postedDate?: number; // Unix epoch time
    createdDate?: number; // Unix epoch time
    firstEffectiveDate?: number; // Unix epoch time
    effectiveDate?: number; // Unix epoch time
    optionExpireDate?: number; // Unix epoch time
    checkNum?: number;
    escrowAmount?: number;
    feeAmount?: number;
    suspenseAmount?: number;
    interestAmount?: number;
    principalAmount?: number;
    optionStrikePrice?: number;
    unitQuantity?: number;
    unitPrice?: number;
    categorization?: {
        normalizedPayeeName: string;
        category: string;
        city?: string;
        state?: string;
        postalCode?: string;
        country: string;
        bestRepresentation?: string;
    };
    runningBalanceAmount?: number;
    subaccountSecurityType?: string;
    commissionAmount?: number;
    ticker?: string;
    investmentTransactionType?: string;
    taxesAmount?: number;
    currencySymbol?: string;
    incomeType?: string;
    splitDenominator?: number;
    splitNumerator?: number;
    sharesPerContract?: number;
    subAccountFund?: string;
    securityId?: string;
    securityIdType?: string;
}

interface TransactionTableProps {
    transactions: Transaction[];
    loading: boolean;
    error: Error | null;
}

type SortColumn = keyof Transaction | 'category' | 'payee';
type SortDirection = 'asc' | 'desc';

const ITEMS_PER_PAGE_OPTIONS = [10, 20, 50, 100];

const formatDate = (epochTime?: number): string => {
    if (!epochTime) return '';
    return new Date(epochTime * 1000).toLocaleDateString();
};

const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(amount);
};

const getNestedValue = (obj: any, path: string) => {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
};

const TransactionTable: React.FC<TransactionTableProps> = ({ transactions, loading, error }) => {
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [itemsPerPage, setItemsPerPage] = useState<number>(ITEMS_PER_PAGE_OPTIONS[0]);
    const [sortColumn, setSortColumn] = useState<SortColumn>('postedDate');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

    const handleSort = useCallback((column: SortColumn) => {
        setSortDirection(prevDir =>
            prevDir === 'asc' && sortColumn === column ? 'desc' : 'asc'
        );
        setSortColumn(column);
    }, [sortColumn]);

    const sortedTransactions = useMemo(() => {
        if (!transactions || transactions.length === 0) return [];

        const sortableTransactions = [...transactions];

        sortableTransactions.sort((a, b) => {
            let aValue: any;
            let bValue: any;

            if (sortColumn === 'category') {
                aValue = a.categorization?.category;
                bValue = b.categorization?.category;
            } else if (sortColumn === 'payee') {
                aValue = a.categorization?.normalizedPayeeName;
                bValue = b.categorization?.normalizedPayeeName;
            } else {
                aValue = a[sortColumn as keyof Transaction];
                bValue = b[sortColumn as keyof Transaction];
            }

            // Handle undefined/null values for sorting
            if (aValue === undefined || aValue === null) return sortDirection === 'asc' ? 1 : -1;
            if (bValue === undefined || bValue === null) return sortDirection === 'asc' ? -1 : 1;

            let compareResult = 0;
            if (typeof aValue === 'number' && typeof bValue === 'number') {
                compareResult = aValue - bValue;
            } else if (typeof aValue === 'string' && typeof bValue === 'string') {
                compareResult = aValue.localeCompare(bValue);
            } else if (sortColumn === 'postedDate' || sortColumn === 'transactionDate' || sortColumn === 'createdDate') {
                // Assuming epoch times for date fields
                compareResult = (aValue as number) - (bValue as number);
            } else {
                // Fallback for other types, convert to string for comparison
                compareResult = String(aValue).localeCompare(String(bValue));
            }

            return sortDirection === 'asc' ? compareResult : -compareResult;
        });

        return sortableTransactions;
    }, [transactions, sortColumn, sortDirection]);

    const totalPages = useMemo(() => Math.ceil(sortedTransactions.length / itemsPerPage), [sortedTransactions.length, itemsPerPage]);

    const currentItems = useMemo(() => {
        const indexOfLastItem = currentPage * itemsPerPage;
        const indexOfFirstItem = indexOfLastItem - itemsPerPage;
        return sortedTransactions.slice(indexOfFirstItem, indexOfLastItem);
    }, [currentPage, itemsPerPage, sortedTransactions]);

    const paginate = useCallback((pageNumber: number) => {
        if (pageNumber > 0 && pageNumber <= totalPages) {
            setCurrentPage(pageNumber);
        }
    }, [totalPages]);

    const renderSortIcon = (column: SortColumn) => {
        if (sortColumn !== column) return null;
        return sortDirection === 'asc' ? ' â²' : ' â¼';
    };

    if (loading) {
        return <div className="p-4 text-center text-gray-500">Loading transactions...</div>;
    }

    if (error) {
        return <div className="p-4 text-center text-red-500">Error: {error.message}</div>;
    }

    if (!transactions || transactions.length === 0) {
        return <div className="p-4 text-center text-gray-500">No transactions to display.</div>;
    }

    return (
        <div className="transaction-table-container p-4 bg-white shadow-md rounded-lg">
            <h2 className="text-2xl font-bold mb-4">Transactions</h2>

            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center">
                    <label htmlFor="itemsPerPage" className="mr-2 text-gray-700">
                        Items per page:
                    </label>
                    <select
                        id="itemsPerPage"
                        value={itemsPerPage}
                        onChange={(e) => {
                            setItemsPerPage(Number(e.target.value));
                            setCurrentPage(1); // Reset to first page when items per page changes
                        }}
                        className="border border-gray-300 rounded-md p-1"
                    >
                        {ITEMS_PER_PAGE_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                onClick={() => handleSort('id')}
                            >
                                ID {renderSortIcon('id')}
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                onClick={() => handleSort('postedDate')}
                            >
                                Posted Date {renderSortIcon('postedDate')}
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                onClick={() => handleSort('description')}
                            >
                                Description {renderSortIcon('description')}
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                onClick={() => handleSort('amount')}
                            >
                                Amount {renderSortIcon('amount')}
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                onClick={() => handleSort('status')}
                            >
                                Status {renderSortIcon('status')}
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                onClick={() => handleSort('category')}
                            >
                                Category {renderSortIcon('category')}
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                onClick={() => handleSort('payee')}
                            >
                                Payee {renderSortIcon('payee')}
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {currentItems.map((transaction) => (
                            <tr key={transaction.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{transaction.id}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {formatDate(transaction.postedDate)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {transaction.description}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {formatCurrency(transaction.amount)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {transaction.status}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {transaction.categorization?.category || 'N/A'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {transaction.categorization?.normalizedPayeeName || 'N/A'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex justify-between items-center mt-4">
                    <button
                        onClick={() => paginate(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="px-4 py-2 bg-blue-500 text-white rounded-md disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <span>
                        Page {currentPage} of {totalPages}
                    </span>
                    <button
                        onClick={() => paginate(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 bg-blue-500 text-white rounded-md disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default TransactionTable;
```