```typescript
import React, { useState, useCallback } from 'react';
import {
  AssetReportAuditCopyCreateRequest,
  AssetReportAuditCopyCreateResponse,
  AssetReportAuditCopyRemoveRequest,
  AssetReportAuditCopyRemoveResponse,
  PlaidError,
} from '../../types'; // Assuming types are defined here
import { PlaidApi } from '../../api/PlaidApi'; // Assuming PlaidApi is implemented
import { usePlaidClient } from '../../hooks/usePlaidClient'; // Assuming a hook for API client

// Define a type for the audit copy state
interface AuditCopy {
  token: string;
  auditorId: string;
  assetReportToken: string;
}

// Define the props for the component
interface PlaidAuditCopyManagerProps {
  initialAssetReportToken?: string;
}

const PlaidAuditCopyManager: React.FC<PlaidAuditCopyManagerProps> = ({
  initialAssetReportToken = '',
}) => {
  const { client } = usePlaidClient();
  const [assetReportToken, setAssetReportToken] = useState(initialAssetReportToken);
  const [auditorId, setAuditorId] = useState('');
  const [auditCopies, setAuditCopies] = useState<AuditCopy[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<PlaidError | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const clearMessages = useCallback(() => {
    setError(null);
    setSuccessMessage(null);
  }, []);

  const handleCreateAuditCopy = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    if (!client) return;

    if (!assetReportToken || !auditorId) {
      setError({
        error_type: 'INVALID_REQUEST',
        error_code: 'MISSING_FIELDS',
        error_message: 'Asset Report Token and Auditor ID are required.',
        display_message: 'Please fill in all required fields.',
        request_id: '',
        status: 400,
        causes: [],
        documentation_url: '',
      });
      return;
    }

    setLoading(true);

    try {
      const request: AssetReportAuditCopyCreateRequest = {
        asset_report_token: assetReportToken,
        auditor_id: auditorId,
      };

      const response: AssetReportAuditCopyCreateResponse = await (client as PlaidApi).assetReportAuditCopyCreate(request);

      if (response.audit_copy_token) {
        const newAuditCopy: AuditCopy = {
          token: response.audit_copy_token,
          auditorId: auditorId,
          assetReportToken: assetReportToken,
        };
        setAuditCopies((prev) => [...prev, newAuditCopy]);
        setSuccessMessage(`Audit Copy created successfully! Token: ${response.audit_copy_token}`);
        setAuditorId(''); // Clear auditor ID after successful creation
      }
    } catch (err) {
      console.error('Error creating audit copy:', err);
      setError(err as PlaidError);
    } finally {
      setLoading(false);
    }
  }, [client, assetReportToken, auditorId, clearMessages]);

  const handleRemoveAuditCopy = useCallback(async (auditCopyToken: string) => {
    clearMessages();
    if (!client) return;

    setLoading(true);

    try {
      const request: AssetReportAuditCopyRemoveRequest = {
        audit_copy_token: auditCopyToken,
      };

      const response: AssetReportAuditCopyRemoveResponse = await (client as PlaidApi).assetReportAuditCopyRemove(request);

      if (response.removed) {
        setAuditCopies((prev) => prev.filter(copy => copy.token !== auditCopyToken));
        setSuccessMessage(`Audit Copy ${auditCopyToken} removed successfully.`);
      } else {
        setError({
          error_type: 'API_ERROR',
          error_code: 'REMOVE_FAILED',
          error_message: 'Failed to remove audit copy.',
          display_message: 'Failed to remove audit copy.',
          request_id: response.request_id,
          status: 500,
          causes: [],
          documentation_url: '',
        });
      }
    } catch (err) {
      console.error('Error removing audit copy:', err);
      setError(err as PlaidError);
    } finally {
      setLoading(false);
    }
  }, [client, clearMessages]);

  return (
    <div className="p-6 bg-white shadow-lg rounded-lg">
      <h2 className="text-2xl font-semibold mb-4 text-gray-800">Asset Report Audit Copy Manager</h2>

      {/* Status Messages */}
      {loading && <p className="text-blue-500 mb-4">Processing request...</p>}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
          <strong className="font-bold">Error:</strong>
          <span className="block sm:inline"> {error.display_message || error.error_message} ({error.error_code})</span>
        </div>
      )}
      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4">
          <strong className="font-bold">Success:</strong>
          <span className="block sm:inline"> {successMessage}</span>
        </div>
      )}

      {/* Create Audit Copy Form */}
      <div className="mb-8 p-4 border rounded-md bg-gray-50">
        <h3 className="text-xl font-medium mb-3 text-gray-700">Create Audit Copy</h3>
        <form onSubmit={handleCreateAuditCopy} className="space-y-4">
          <div>
            <label htmlFor="assetReportToken" className="block text-sm font-medium text-gray-700">
              Asset Report Token
            </label>
            <input
              id="assetReportToken"
              type="text"
              value={assetReportToken}
              onChange={(e) => { clearMessages(); setAssetReportToken(e.target.value); }}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="assets-sandbox-..."
            />
          </div>
          <div>
            <label htmlFor="auditorId" className="block text-sm font-medium text-gray-700">
              Auditor ID (e.g., fannie_mae)
            </label>
            <input
              id="auditorId"
              type="text"
              value={auditorId}
              onChange={(e) => { clearMessages(); setAuditorId(e.target.value); }}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="fannie_mae"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !client}
            className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
              loading || !client
                ? 'bg-indigo-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
            }`}
          >
            {loading ? 'Creating...' : 'Create Audit Copy'}
          </button>
        </form>
      </div>

      {/* List of Audit Copies */}
      <div className="p-4 border rounded-md">
        <h3 className="text-xl font-medium mb-3 text-gray-700">Generated Audit Copies ({auditCopies.length})</h3>
        {auditCopies.length === 0 ? (
          <p className="text-gray-500">No audit copies created yet.</p>
        ) : (
          <ul className="space-y-3">
            {auditCopies.map((copy) => (
              <li key={copy.token} className="p-3 border rounded-md flex justify-between items-center bg-white">
                <div>
                  <p className="font-mono text-sm break-all">
                    <strong>Token:</strong> {copy.token}
                  </p>
                  <p className="text-xs text-gray-600">
                    <strong>Auditor:</strong> {copy.auditorId} | <strong>Source AR:</strong> {copy.assetReportToken.substring(0, 20)}...
                  </p>
                </div>
                <button
                  onClick={() => handleRemoveAuditCopy(copy.token)}
                  disabled={loading || !client}
                  className={`ml-4 py-1 px-3 border border-transparent rounded-md text-xs font-medium text-white ${
                    loading || !client
                      ? 'bg-red-300 cursor-not-allowed'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default PlaidAuditCopyManager;
```