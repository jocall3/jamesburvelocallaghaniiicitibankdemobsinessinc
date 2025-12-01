```typescript
import React, { useState, useEffect, useMemo } from 'react';

// #region Type Definitions
// Based on the Plaid OpenAPI spec for /consent/events/get

/**
 * Represents a consented account associated with a consent event.
 */
type ConsentedAccount = {
  account_id: string;
  mask: string | null;
  name: string;
  official_name: string | null;
  type: string;
  subtype: string | null;
};

/**
 * Represents a single consent event in the history of a Plaid Item.
 */
type ConsentEvent = {
  item_id: string;
  event_type: 'CONSENT_GRANTED' | 'CONSENT_REVOKED' | string;
  event_code: string;
  institution_id: string;
  institution_name: string;
  initiator: 'END_USER' | 'DEVELOPER' | string;
  created_at: string; // ISO 8601 date-time string
  consented_use_cases: string[];
  consented_data_scopes: string[];
  consented_accounts: ConsentedAccount[];
};

/**
 * The expected response structure from the backend endpoint that proxies the
 * Plaid /consent/events/get API call.
 */
type ConsentEventsGetResponse = {
  request_id: string;
  consent_events: ConsentEvent[];
  // Include potential error fields for better handling
  error_type?: string;
  error_code?: string;
  error_message?: string;
};

// #endregion

// #region Component Props
/**
 * Props for the PlaidConsentHistoryView component.
 */
interface PlaidConsentHistoryViewProps {
  /**
   * The access_token for the Plaid Item whose consent history is to be displayed.
   */
  accessToken: string;
}
// #endregion

// #region Helper Components

/**
 * A helper component to render the details of a consent event.
 * This improves readability of the main component's render logic.
 */
const ConsentEventDetails: React.FC<{ event: ConsentEvent }> = ({ event }) => {
  const hasDetails =
    event.consented_use_cases.length > 0 ||
    event.consented_data_scopes.length > 0 ||
    event.consented_accounts.length > 0;

  if (!hasDetails) {
    return <span>-</span>;
  }

  return (
    <div className="plaid-consent-history__details">
      {event.consented_use_cases.length > 0 && (
        <div className="plaid-consent-history__details-section">
          <strong>Use Cases:</strong>
          <ul>
            {event.consented_use_cases.map((useCase) => (
              <li key={useCase}>{useCase}</li>
            ))}
          </ul>
        </div>
      )}
      {event.consented_data_scopes.length > 0 && (
        <div className="plaid-consent-history__details-section">
          <strong>Data Scopes:</strong>
          <ul>
            {event.consented_data_scopes.map((scope) => (
              <li key={scope}>{scope}</li>
            ))}
          </ul>
        </div>
      )}
      {event.consented_accounts.length > 0 && (
        <div className="plaid-consent-history__details-section">
          <strong>Accounts:</strong>
          <ul>
            {event.consented_accounts.map((account) => (
              <li key={account.account_id}>
                {account.name} (...{account.mask})
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

// #endregion

/**
 * A view for displaying the historical log of consent events for a Plaid Item.
 * It fetches data from a backend endpoint that proxies Plaid's `/consent/events/get` API.
 * The history is presented in a clear, reverse-chronological table.
 */
const PlaidConsentHistoryView: React.FC<PlaidConsentHistoryViewProps> = ({ accessToken }) => {
  const [consentEvents, setConsentEvents] = useState<ConsentEvent[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!accessToken) {
      setError('An access token is required to view consent history.');
      setIsLoading(false);
      return;
    }

    const fetchConsentHistory = async () => {
      setIsLoading(true);
      setError(null);
      setConsentEvents([]);

      try {
        // This fetch call should target a secure backend endpoint in your application.
        // This backend endpoint will then securely call the Plaid API with your credentials.
        const response = await fetch('/api/plaid/consent/get', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ accessToken }),
        });

        const data: ConsentEventsGetResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.error_message || `HTTP error! Status: ${response.status}`);
        }

        setConsentEvents(data.consent_events);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred while fetching consent history.';
        setError(errorMessage);
        console.error('Failed to fetch Plaid consent history:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchConsentHistory();
  }, [accessToken]);

  const sortedEvents = useMemo(() => {
    // Sort events in reverse chronological order (newest first)
    return [...consentEvents].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [consentEvents]);

  const renderContent = () => {
    if (isLoading) {
      return <div className="plaid-consent-history__state plaid-consent-history__loading">Loading consent history...</div>;
    }

    if (error) {
      return <div className="plaid-consent-history__state plaid-consent-history__error">Error: {error}</div>;
    }

    if (sortedEvents.length === 0) {
      return <div className="plaid-consent-history__state plaid-consent-history__empty">No consent history found for this item.</div>;
    }

    return (
      <div className="plaid-consent-history__table-container">
        <table className="plaid-consent-history__table">
          <thead>
            <tr>
              <th scope="col">Timestamp</th>
              <th scope="col">Event Type</th>
              <th scope="col">Event Code</th>
              <th scope="col">Initiator</th>
              <th scope="col">Details</th>
            </tr>
          </thead>
          <tbody>
            {sortedEvents.map((event) => (
              <tr key={`${event.created_at}-${event.event_code}`}>
                <td>{new Date(event.created_at).toLocaleString()}</td>
                <td>
                  <span className={`plaid-consent-history__badge plaid-consent-history__badge--${event.event_type.toLowerCase()}`}>
                    {event.event_type.replace(/_/g, ' ')}
                  </span>
                </td>
                <td>{event.event_code.replace(/_/g, ' ')}</td>
                <td>{event.initiator.replace(/_/g, ' ')}</td>
                <td>
                  <ConsentEventDetails event={event} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="plaid-consent-history">
      <h2 className="plaid-consent-history__title">Item Consent History</h2>
      <p className="plaid-consent-history__subtitle">
        A log of all consent-related events for this connection.
      </p>
      {renderContent()}
    </div>
  );
};

export default PlaidConsentHistoryView;
```