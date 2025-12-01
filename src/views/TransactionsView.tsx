```typescript
import React, 'use'
import {
  useState,
  useEffect,
  useCallback
} from 'react';

// --- Interfaces based on OpenAPI specification ---
interface Transaction {
  id: number;
  amount: number;
  accountId: number;
  customerId: number;
  status: 'active' | 'pending' | 'shadow';
  description: string;
  memo ? : string;
  type ? : string; // Corresponds to TransactionType schema
  transactionDate ? : number; // Unix epoch in seconds
  postedDate: number; // Unix epoch in seconds, required for sorting/filtering
  createdDate ? : number; // Unix epoch in seconds
  categorization ? : {
    normalizedPayeeName: string;
    category: string; // Corresponds to Categories schema
    city ? : string;
    state ? : string;
    postalCode ? : string;
    country: string;
    bestRepresentation ? : string;
  };
}

interface TransactionsResponse {
  found: number;
  displaying: number;
  moreAvailable: boolean;
  fromDate: number;
  toDate: number;
  sort: string;
  transactions: Transaction[];
}

interface FinicityApi {
  getTransactions(
    customerId: string,
    params: {
      fromDate: number; // Unix epoch
      toDate: number; // Unix epoch
      start ? : number; // Offset for pagination
      limit ? : number; // Page size
      sort ? : 'asc' | 'desc'; // Sort order by postedDate
      includePending ? : boolean;
      accountId ? : string; // Optional account ID for filtering
    }
  ): Promise < TransactionsResponse > ;
}

// --- Mock Finicity API (replace with actual client in a real project) ---
const mockTransactions: Transaction[] = [{
    id: 1001,
    amount: -50.25,
    accountId: 5011648377,
    customerId: 1005061234,
    status: 'active',
    description: 'Grocery Store Purchase',
    postedDate: Math.floor(Date.now() / 1000) - 86400 * 5,
    categorization: {
      normalizedPayeeName: 'Grocery Mart',
      category: 'Groceries',
      country: 'US'
    },
    type: 'debit'
  },
  {
    id: 1002,
    amount: 1200.00,
    accountId: 5011648377,
    customerId: 1005061234,
    status: 'active',
    description: 'Salary Deposit',
    postedDate: Math.floor(Date.now() / 1000) - 86400 * 10,
    categorization: {
      normalizedPayeeName: 'Employer Co',
      category: 'Paycheck',
      country: 'US'
    },
    type: 'directDeposit'
  },
  {
    id: 1003,
    amount: -25.50,
    accountId: 5011648377,
    customerId: 1005061234,
    status: 'pending',
    description: 'Online Subscription',
    postedDate: Math.floor(Date.now() / 1000) - 86400 * 1,
    categorization: {
      normalizedPayeeName: 'Streaming Service',
      category: 'Streaming Services',
      country: 'US'
    },
    type: 'debit'
  },
  {
    id: 1004,
    amount: -15.00,
    accountId: 5011648378,
    customerId: 1005061234,
    status: 'active',
    description: 'Coffee Shop',
    postedDate: Math.floor(Date.now() / 1000) - 86400 * 3,
    categorization: {
      normalizedPayeeName: 'Starbucks',
      category: 'Coffee Shops',
      country: 'US'
    },
    type: 'pointOfSale'
  },
  {
    id: 1005,
    amount: -75.00,
    accountId: 5011648378,
    customerId: 1005061234,
    status: 'active',
    description: 'Gas Station',
    postedDate: Math.floor(Date.now() / 1000) - 86400 * 7,
    categorization: {
      normalizedPayeeName: 'Chevron',
      category: 'Gas & Fuel',
      country: 'US'
    },
    type: 'debit'
  },
  {
    id: 1006,
    amount: 200.00,
    accountId: 5011648377,
    customerId: 1005061234,
    status: 'active',
    description: 'Refund from Retailer',
    postedDate: Math.floor(Date.now() / 1000) - 86400 * 2,
    categorization: {
      normalizedPayeeName: 'Retailer',
      category: 'Shopping',
      country: 'US'
    },
    type: 'credit'
  },
  {
    id: 1007,
    amount: -30.00,
    accountId: 5011648379,
    customerId: 1005061234,
    status: 'active',
    description: 'Internet Bill',
    postedDate: Math.floor(Date.now() / 1000) - 86400 * 15,
    categorization: {
      normalizedPayeeName: 'Internet Provider',
      category: 'Internet',
      country: 'US'
    },
    type: 'payment'
  },
  {
    id: 1008,
    amount: -150.00,
    accountId: 5011648377,
    customerId: 1005061234,
    status: 'active',
    description: 'Car Payment',
    postedDate: Math.floor(Date.now() / 1000) - 86400 * 20,
    categorization: {
      normalizedPayeeName: 'Auto Finance',
      category: 'Auto Payment',
      country: 'US'
    },
    type: 'payment'
  },
  {
    id: 1009,
    amount: 50.00,
    accountId: 5011648377,
    customerId: 1005061234,
    status: 'active',
    description: 'Gift from Friend',
    postedDate: Math.floor(Date.now() / 1000) - 86400 * 6,
    categorization: {
      normalizedPayeeName: 'Friend',
      category: 'Gift',
      country: 'US'
    },
    type: 'deposit'
  },
  {
    id: 1010,
    amount: -10.00,
    accountId: 5011648378,
    customerId: 1005061234,
    status: 'pending',
    description: 'App Store Purchase',
    postedDate: Math.floor(Date.now() / 1000) - 86400 * 0.5,
    categorization: {
      normalizedPayeeName: 'Apple',
      category: 'Electronics & Software',
      country: 'US'
    },
    type: 'debit'
  },
];


const finicityApi: FinicityApi = {
  getTransactions: async (customerId, params) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const filteredTransactions = mockTransactions.filter(t => {
          const transactionPostedDate = t.postedDate;
          const fromDateMatch = transactionPostedDate >= params.fromDate;
          const toDateMatch = transactionPostedDate <= params.toDate;
          const customerMatch = t.customerId.toString() === customerId;
          // If accountId is provided, filter by it. Otherwise, include all accounts for the customer.
          const accountMatch = params.accountId ? t.accountId.toString() === params.accountId : true;
          // If includePending is false, only show 'active' transactions
          const statusMatch = params.includePending ? true : t.status === 'active';
          return fromDateMatch && toDateMatch && customerMatch && accountMatch && statusMatch;
        });

        const sortedTransactions = [...filteredTransactions].sort((a, b) => {
          if (params.sort === 'asc') {
            return a.postedDate - b.postedDate;
          }
          return b.postedDate - a.postedDate;
        });

        const start = params.start || 0;
        const limit = params.limit || 25;
        const paginatedTransactions = sortedTransactions.slice(start, start + limit);

        resolve({
          found: sortedTransactions.length,
          displaying: paginatedTransactions.length,
          moreAvailable: sortedTransactions.length > (start + limit),
          fromDate: params.fromDate,
          toDate: params.toDate,
          sort: params.sort || 'desc',
          transactions: paginatedTransactions,
        });
      }, 500); // Simulate network delay
    });
  }
};

// --- Helper Functions for Date Conversion ---
const toUnixEpochSeconds = (dateString: string): number => {
  const date = new Date(dateString);
  date.setUTCHours(0, 0, 0, 0); // Set to start of the day in UTC
  return Math.floor(date.getTime() / 1000);
};

const fromUnixEpochSeconds = (unixEpochSeconds: number): string => {
  const date = new Date(unixEpochSeconds * 1000);
  return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
};

const getTodayDateString = (): string => {
  return new Date().toISOString().split('T')[0];
};

const getThirtyDaysAgoDateString = (): string => {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  return d.toISOString().split('T')[0];
};

const TransactionsView: React.FC = () => {
  const [customerId, setCustomerId] = useState < string > ('1005061234'); // Default customer ID
  const [accountId, setAccountId] = useState < string > (''); // Optional account ID
  const [fromDate, setFromDate] = useState < string > (getThirtyDaysAgoDateString());
  const [toDate, setToDate] = useState < string > (getTodayDateString());
  const [transactions, setTransactions] = useState < Transaction[] > ([]);
  const [loading, setLoading] = useState < boolean > (false);
  const [error, setError] = useState < string | null > (null);
  const [currentPage, setCurrentPage] = useState < number > (1);
  const [limit, setLimit] = useState < number > (10);
  const [sortOrder, setSortOrder] = useState < 'asc' | 'desc' > ('desc');
  const [includePending, setIncludePending] = useState < boolean > (true);
  const [totalRecords, setTotalRecords] = useState < number > (0);
  const [totalPages, setTotalPages] = useState < number > (0);

  const fetchTransactions = useCallback(async () => {
    if (!customerId) {
      setError('Customer ID is required.');
      setTransactions([]);
      setTotalRecords(0);
      setTotalPages(0);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const fromEpoch = toUnixEpochSeconds(fromDate);
      // Add 1 day (86400 seconds) and subtract 1 second to include the entire `toDate`
      const toEpoch = toUnixEpochSeconds(toDate) + 86400 - 1;

      const params = {
        fromDate: fromEpoch,
        toDate: toEpoch,
        start: (currentPage - 1) * limit,
        limit: limit,
        sort: sortOrder,
        includePending: includePending,
        ...(accountId && {
          accountId: accountId
        }) // Only add accountId if it's not empty
      };

      const response = await finicityApi.getTransactions(customerId, params);
      setTransactions(response.transactions);
      setTotalRecords(response.found);
      setTotalPages(Math.ceil(response.found / limit));
    } catch (err) {
      console.error('Error fetching transactions:', err);
      setError('Failed to fetch transactions. Please try again.');
      setTransactions([]);
      setTotalRecords(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [customerId, accountId, fromDate, toDate, currentPage, limit, sortOrder, includePending]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Trigger refetch when filters change, resetting to the first page
  const handleApplyFilters = () => {
    setCurrentPage(1); // Reset to first page
    fetchTransactions(); // Fetch with new filters
  };

  return ( <
    div style = {
      {
        padding: '20px',
        fontFamily: 'Arial, sans-serif'
      }
    } >
    <
    h1 > Transaction History < /h1>

    <
    div style = {
      {
        marginBottom: '20px',
        border: '1px solid #ccc',
        padding: '15px',
        borderRadius: '8px'
      }
    } >
    <
    h3 style = {
      {
        marginTop: '0'
      }
    } > Filters < /h3> <
    div style = {
      {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '15px'
      }
    } >
    <
    div >
    <
    label htmlFor = "customerId"
    style = {
      {
        display: 'block',
        marginBottom: '5px'
      }
    } > Customer ID: < /label> <
    input id = "customerId"
    type = "text"
    value = {
      customerId
    }
    onChange = {
      (e) => setCustomerId(e.target.value)
    }
    style = {
      {
        width: '100%',
        padding: '8px',
        borderRadius: '4px',
        border: '1px solid #ddd'
      }
    }
    placeholder = "Enter Customer ID" /
    >
    <
    /div> <
    div >
    <
    label htmlFor = "accountId"
    style = {
      {
        display: 'block',
        marginBottom: '5px'
      }
    } > Account ID(Optional): < /label> <
    input id = "accountId"
    type = "text"
    value = {
      accountId
    }
    onChange = {
      (e) => setAccountId(e.target.value)
    }
    placeholder = "All Accounts"
    style = {
      {
        width: '100%',
        padding: '8px',
        borderRadius: '4px',
        border: '1px solid #ddd'
      }
    }
    /> <
    /div> <
    div >
    <
    label htmlFor = "fromDate"
    style = {
      {
        display: 'block',
        marginBottom: '5px'
      }
    } > From Date: < /label> <
    input id = "fromDate"
    type = "date"
    value = {
      fromDate
    }
    onChange = {
      (e) => setFromDate(e.target.value)
    }
    style = {
      {
        width: '100%',
        padding: '8px',
        borderRadius: '4px',
        border: '1px solid #ddd'
      }
    }
    /> <
    /div> <
    div >
    <
    label htmlFor = "toDate"
    style = {
      {
        display: 'block',
        marginBottom: '5px'
      }
    } > To Date: < /label> <
    input id = "toDate"
    type = "date"
    value = {
      toDate
    }
    onChange = {
      (e) => setToDate(e.target.value)
    }
    style = {
      {
        width: '100%',
        padding: '8px',
        borderRadius: '4px',
        border: '1px solid #ddd'
      }
    }
    /> <
    /div> <
    div >
    <
    label htmlFor = "limit"
    style = {
      {
        display: 'block',
        marginBottom: '5px'
      }
    } > Items per page: < /label> <
    select id = "limit"
    value = {
      limit
    }
    onChange = {
      (e) => setLimit(Number(e.target.value))
    }
    style = {
      {
        width: '100%',
        padding: '8px',
        borderRadius: '4px',
        border: '1px solid #ddd'
      }
    } >
    <
    option value = {
      10
    } > 10 < /option> <
    option value = {
      25
    } > 25 < /option> <
    option value = {
      50
    } > 50 < /option> <
    option value = {
      100
    } > 100 < /option> <
    /select> <
    /div> <
    div >
    <
    label htmlFor = "sortOrder"
    style = {
      {
        display: 'block',
        marginBottom: '5px'
      }
    } > Sort Order: < /label> <
    select id = "sortOrder"
    value = {
      sortOrder
    }
    onChange = {
      (e) => setSortOrder(e.target.value as 'asc' | 'desc')
    }
    style = {
      {
        width: '100%',
        padding: '8px',
        borderRadius: '4px',
        border: '1px solid #ddd'
      }
    } >
    <
    option value = "desc" > Newest First < /option> <
    option value = "asc" > Oldest First < /option> <
    /select> <
    /div> <
    div style = {
      {
        display: 'flex',
        alignItems: 'flex-end',
        paddingBottom: '8px'
      }
    } >
    <
    input id = "includePending"
    type = "checkbox"
    checked = {
      includePending
    }
    onChange = {
      (e) => setIncludePending(e.target.checked)
    }
    style = {
      {
        marginRight: '5px'
      }
    }
    /> <
    label htmlFor = "includePending" > Include Pending < /label> <
    /div> <
    div style = {
      {
        display: 'flex',
        alignItems: 'flex-end',
        paddingBottom: '8px'
      }
    } >
    <
    button onClick = {
      handleApplyFilters
    }
    style = {
      {
        padding: '10px 15px',
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
      }
    } >
    Apply Filters <
    /button> <
    /div> <
    /div> <
    /div>

    {
      loading && < p > Loading transactions... < /p>} {
        error && < p style = {
            {
              color: 'red'
            }
          } > Error: {
            error
          } < /p>}

        {
          !loading && !error && transactions.length === 0 && < p > No transactions found
          for the selected criteria. < /p>}

          {
            !loading && transactions.length > 0 && ( <
              div >
              <
              h3 style = {
                {
                  marginTop: '20px'
                }
              } > Transactions({
                totalRecords
              }
              records found) < /h3> <
              div style = {
                {
                  overflowX: 'auto'
                }
              } >
              <
              table style = {
                {
                  width: '100%',
                  borderCollapse: 'collapse',
                  marginTop: '15px'
                }
              } >
              <
              thead >
              <
              tr style = {
                {
                  backgroundColor: '#f2f2f2'
                }
              } >
              <
              th style = {
                tableHeaderStyle
              } > ID < /th> <
              th style = {
                tableHeaderStyle
              } > Description < /th> <
              th style = {
                tableHeaderStyle
              } > Category < /th> <
              th style = {
                tableHeaderStyle
              } > Amount < /th> <
              th style = {
                tableHeaderStyle
              } > Posted Date < /th> <
              th style = {
                tableHeaderStyle
              } > Status < /th> <
              th style = {
                tableHeaderStyle
              } > Account ID < /th> <
              /tr> <
              /thead> <
              tbody > {
                transactions.map((tx) => ( <
                  tr key = {
                    tx.id
                  }
                  style = {
                    {
                      borderBottom: '1px solid #eee'
                    }
                  } >
                  <
                  td style = {
                    tableCellStyle
                  } > {
                    tx.id
                  } < /td> <
                  td style = {
                    tableCellStyle
                  } > {
                    tx.description
                  } < /td> <
                  td style = {
                    tableCellStyle
                  } > {
                    tx.categorization ? .category || 'N/A'
                  } < /td> <
                  td style = {
                    {
                      ...tableCellStyle,
                      color: tx.amount < 0 ? 'red' : 'green'
                    }
                  } > {
                    tx.amount.toFixed(2)
                  } <
                  /td> <
                  td style = {
                    tableCellStyle
                  } > {
                    fromUnixEpochSeconds(tx.postedDate)
                  } < /td> <
                  td style = {
                    tableCellStyle
                  } > {
                    tx.status
                  } < /td> <
                  td style = {
                    tableCellStyle
                  } > {
                    tx.accountId
                  } < /td> <
                  /tr>
                ))
              } <
              /tbody> <
              /table> <
              /div>

              <
              div style = {
                {
                  marginTop: '20px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '10px'
                }
              } >
              <
              button onClick = {
                () => handlePageChange(currentPage - 1)
              }
              disabled = {
                currentPage === 1 || loading
              }
              style = {
                paginationButtonStyle
              } >
              Previous <
              /button> <
              span > Page {
                currentPage
              }
              of {
                totalPages
              } < /span> <
              button onClick = {
                () => handlePageChange(currentPage + 1)
              }
              disabled = {
                currentPage === totalPages || loading
              }
              style = {
                paginationButtonStyle
              } >
              Next <
              /button> <
              /div> <
              /div>
            )
          } <
          /div>
      );
    };

    const tableHeaderStyle: React.CSSProperties = {
      padding: '10px',
      textAlign: 'left',
      borderBottom: '2px solid #ddd',
    };

    const tableCellStyle: React.CSSProperties = {
      padding: '10px',
      textAlign: 'left',
    };

    const paginationButtonStyle: React.CSSProperties = {
      padding: '8px 15px',
      backgroundColor: '#007bff',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      minWidth: '80px',
    };

    export default TransactionsView;
```