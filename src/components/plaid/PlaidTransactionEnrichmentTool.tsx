```typescript
"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, AlertCircle, ArrowRight } from "lucide-react";

// Define types for the transaction data for better type safety
type RawTransaction = {
  id: string;
  description: string;
  amount: number;
  direction: 'INFLOW' | 'OUTFLOW';
  iso_currency_code: string;
};

type EnrichedTransaction = RawTransaction & {
  enrichments: Record<string, any>;
};

type EnrichApiResponse = {
  enriched_transactions: EnrichedTransaction[];
  request_id?: string;
};

// Example data to pre-populate the text area, guiding the user
const placeholderTransactions = `[
  {
    "id": "txn_1",
    "description": "AMZN Mktp US*A1B2C3D4E Amzn.com/bill WA",
    "amount": 42.99,
    "direction": "OUTFLOW",
    "iso_currency_code": "USD"
  },
  {
    "id": "txn_2",
    "description": "UBER   *TRIP",
    "amount": 15.45,
    "direction": "OUTFLOW",
    "iso_currency_code": "USD"
  },
  {
    "id": "txn_3",
    "description": "ACH Electronic CreditGUSTO PAY 123456",
    "amount": 2100.50,
    "direction": "INFLOW",
    "iso_currency_code": "USD"
  },
  {
    "id": "txn_4",
    "description": "STARBUCKS STORE #12345",
    "amount": 5.75,
    "direction": "OUTFLOW",
    "iso_currency_code": "USD"
  }
]`;

/**
 * A developer utility component for testing Plaid's /transactions/enrich endpoint.
 * It allows pasting raw transaction data, sends it to a backend endpoint,
 * and displays the original and enriched data side-by-side.
 */
export function PlaidTransactionEnrichmentTool() {
  const [inputText, setInputText] = useState(placeholderTransactions);
  const [enrichedData, setEnrichedData] = useState<EnrichApiResponse | null>(null);
  const [rawTransactions, setRawTransactions] = useState<RawTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEnrich = async () => {
    setIsLoading(true);
    setError(null);
    setEnrichedData(null);
    setRawTransactions([]);

    try {
      let transactions: RawTransaction[];
      try {
        transactions = JSON.parse(inputText);
      } catch (e) {
        throw new Error("Invalid JSON format. Please provide a valid JSON array.");
      }

      if (!Array.isArray(transactions) || transactions.length === 0) {
        throw new Error("Input must be a non-empty array of transaction objects.");
      }
      
      // Store the parsed transactions for later comparison
      setRawTransactions(transactions);

      // The backend API route that will proxy the call to Plaid
      const response = await fetch('/api/plaid/transactions/enrich', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          account_type: 'depository', // A required field for the endpoint
          transactions,
        }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.error?.error_message || responseData.message || `API request failed with status ${response.status}`);
      }

      setEnrichedData(responseData);

    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-5xl mx-auto my-8">
      <CardHeader>
        <CardTitle className="text-2xl">Plaid Transaction Enrichment Tool</CardTitle>
        <CardDescription>
          Paste an array of raw transaction objects, click "Enrich", and see the enriched data from Plaid.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <label htmlFor="transactions-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Raw Transaction JSON Array
          </label>
          <Textarea
            id="transactions-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste your transaction JSON array here..."
            rows={15}
            className="font-mono text-xs bg-gray-50 dark:bg-gray-800"
            disabled={isLoading}
          />
        </div>
        
        <div className="flex items-center">
          <Button onClick={handleEnrich} disabled={isLoading || !inputText.trim()}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Enriching...
              </>
            ) : (
              'Enrich Transactions'
            )}
          </Button>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>An Error Occurred</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {enrichedData && (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold border-b pb-2">Enrichment Results</h3>
            {enrichedData.enriched_transactions.map((enrichedTx) => {
              const originalTx = rawTransactions.find(t => t.id === enrichedTx.id);
              return (
                <Card key={enrichedTx.id} className="overflow-hidden">
                  <CardHeader>
                    <CardTitle className="text-base">
                      <span className="font-normal text-gray-500">ID:</span> {enrichedTx.id}
                    </CardTitle>
                    <CardDescription>
                      Original Description: "{originalTx?.description}"
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <h4 className="font-semibold mb-2 text-sm">Original Data</h4>
                      <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md text-xs overflow-x-auto">
                        <code>{JSON.stringify(originalTx, null, 2)}</code>
                      </pre>
                    </div>
                    <div className="relative">
                       <ArrowRight className="absolute top-1/2 -left-8 hidden md:block text-gray-400" size={20} />
                      <h4 className="font-semibold mb-2 text-sm text-green-600 dark:text-green-400">Enrichments Added</h4>
                      <pre className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-3 rounded-md text-xs overflow-x-auto">
                        <code>{JSON.stringify(enrichedTx.enrichments, null, 2)}</code>
                      </pre>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
```