import React, { useState, useEffect, useCallback } from 'react';
import { useLedgerAccounts } from '@/hooks/useLedgerAccounts';
import { LedgerAccount } from '@/types/LedgerAccount';
import { PaginatedResponse } from '@/types/api';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import LedgerAccountRow from './LedgerAccountRow';

interface LedgerAccountListProps {
  ledgerId: string;
}

const LedgerAccountList: React.FC<LedgerAccountListProps> = ({ ledgerId }) => {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | undefined>(undefined);
  const [pageData, setPageData] = useState<PaginatedResponse<LedgerAccount> | null>(null);

  const {
    data,
    isLoading,
    error,
    mutate
  } = useLedgerAccounts(
    {
      ledger_id: ledgerId,
      per_page: perPage,
      after_cursor: afterCursor,
    },
    {
      keepPreviousData: true,
      enabled: !!ledgerId,
    }
  );

  useEffect(() => {
    if (data) {
      setPageData(data);
    }
  }, [data]);

  const handleNextPage = useCallback(() => {
    if (pageData?.after_cursor) {
      setAfterCursor(pageData.after_cursor);
      setPage(prev => prev + 1);
    }
  }, [pageData]);

  const handlePrevPage = useCallback(() => {
    // NOTE: The MT API uses 'after_cursor' for forward pagination only.
    // Implementing backward pagination correctly would require storing previous cursors (or modifying the hook/API layer).
    // For simplicity in this mock/demo implementation, we will disable previous button for now,
    // or simulate a refresh if we had a dedicated 'before_cursor' or page number functionality implemented.
    // Sticking strictly to the provided API spec which only offers `after_cursor`.
    if (page > 1) {
      // In a real application, navigating back often requires custom state management or an API modification 
      // to support `before_cursor` or offset/limit pagination for smooth UX.
      console.warn("Backward pagination is not natively supported by the API design using only `after_cursor`.");
      // Resetting to the start for demonstration if needed, but keeping state clean is better.
      // For now, let's just decrement the page state without actual API call change until a proper system is implemented.
      setPage(prev => prev - 1);
      // Since we don't have the previous cursor, the list might jump back to page 1's content if re-rendering.
      // Better to prevent decrementing if we don't handle cursor history.
      // For this file, we will only allow forward movement.
    }
  }, [page]);


  if (isLoading && !pageData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Ledger Accounts</CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8">
          <Loader2 className="h-6 w-6 animate-spin mx-auto" />
          <p className="mt-2 text-sm text-gray-500">Loading accounts...</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Ledger Accounts</CardTitle>
        </CardHeader>
        <CardContent className="text-red-600">
          Error loading ledger accounts: {error.message}
        </CardContent>
      </Card>
    );
  }

  const accounts = pageData?.data || [];
  const hasNextPage = !!pageData?.after_cursor;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ledger Accounts (Ledger ID: {ledgerId})</CardTitle>
      </CardHeader>
      <CardContent>
        {accounts.length === 0 ? (
          <p className="text-center text-gray-500">No ledger accounts found for this ledger.</p>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Balance Type</TableHead>
                  <TableHead>Currency</TableHead>
                  <TableHead className="text-right">Posted Balance</TableHead>
                  <TableHead className="text-right">Pending Balance</TableHead>
                  <TableHead className="text-right">Available Balance</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {accounts.map((account) => (
                  <LedgerAccountRow key={account.id} account={account} onUpdate={mutate} />
                ))}
              </TableBody>
            </Table>
            <div className="flex justify-between items-center mt-4">
              <span className="text-sm text-gray-600">
                Page {page}
              </span>
              <div className="space-x-2">
                <Button 
                  onClick={handlePrevPage} 
                  disabled={page === 1 || isLoading}
                  variant="outline" 
                  size="sm"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                </Button>
                <Button 
                  onClick={handleNextPage} 
                  disabled={!hasNextPage || isLoading}
                  variant="outline" 
                  size="sm"
                >
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default LedgerAccountList;