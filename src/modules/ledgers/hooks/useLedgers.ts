```typescript
import { useQuery, UseQueryResult } from 'react-query';
import { ModernTreasury } from '../../../services/api';
import { Ledger } from '../../../services/models';
import { getQueryParams } from '../../../utils/queryParams';

interface ListLedgersQueryParams {
  after_cursor?: string;
  per_page?: number;
  metadata?: {
    [key: string]: string;
  };
  updated_at?: {
    gt?: string;
    gte?: string;
    lt?: string;
    lte?: string;
    eq?: string;
  };
}

const fetchLedgers = async (params: ListLedgersQueryParams): Promise<Ledger[]> => {
  const query = getQueryParams(params);
  const response = await ModernTreasury.get(`/api/ledgers${query}`);
  return response.data as Ledger[];
};

export const useLedgers = (
  params: ListLedgersQueryParams = {},
): UseQueryResult<Ledger[], Error> => {
  return useQuery<Ledger[], Error>(['ledgers', params], () => fetchLedgers(params));
};
```