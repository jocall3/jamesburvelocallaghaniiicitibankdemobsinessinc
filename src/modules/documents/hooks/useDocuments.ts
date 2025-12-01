```typescript
import { useQuery } from 'react-query';
import { listDocuments } from '../api';
import { Document } from '../types';

interface UseDocumentsParams {
  documentableType: string;
  documentableId: string;
  enabled?: boolean;
}

const useDocuments = ({ documentableType, documentableId, enabled = true }: UseDocumentsParams) => {
  const queryKey = ['documents', documentableType, documentableId];

  const queryFn = async (): Promise<Document[]> => {
    try {
      const response = await listDocuments({
        documentableType,
        documentableId,
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching documents:', error);
      throw error;
    }
  };

  const { data: documents, isLoading, isError, error } = useQuery<Document[], Error>(queryKey, queryFn, {
    enabled: enabled && !!documentableType && !!documentableId,
    retry: false, // Prevents infinite retries
  });

  return {
    documents: documents || [],
    isLoading,
    isError,
    error,
  };
};

export default useDocuments;
```