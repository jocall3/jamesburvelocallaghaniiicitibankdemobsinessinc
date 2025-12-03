import React, { useState, useCallback, useMemo } from 'react';

// Helper to generate unique IDs for headers
let nextHeaderId = 0;
const generateId = () => `header-${nextHeaderId++}`;

const ApiPlaygroundView: React.FC = () => {
  // Request State
  const [url, setUrl] = useState<string>('https://jsonplaceholder.typicode.com/posts/1');
  const [method, setMethod] = useState<string>('GET');
  const [headers, setHeaders] = useState<{ id: string; key: string; value: string }[]>([
    { id: generateId(), key: 'Content-Type', value: 'application/json' },
  ]);
  const [body, setBody] = useState<string>('');
  const [authType, setAuthType] = useState<'none' | 'apiKey' | 'bearerToken'>('none');
  const [authValue, setAuthValue] = useState<string>('');

  // Response State
  const [responseStatus, setResponseStatus] = useState<string | null>(null);
  const [responseHeaders, setResponseHeaders] = useState<Record<string, string> | null>(null);
  const [responseBody, setResponseBody] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const httpMethods = useMemo(() => ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'], []);

  const handleAddHeader = useCallback(() => {
    setHeaders((prevHeaders) => [...prevHeaders, { id: generateId(), key: '', value: '' }]);
  }, []);

  const handleRemoveHeader = useCallback((idToRemove: string) => {
    setHeaders((prevHeaders) => prevHeaders.filter((header) => header.id !== idToRemove));
  }, []);

  const handleHeaderChange = useCallback(
    (id: string, field: 'key' | 'value', newValue: string) => {
      setHeaders((prevHeaders) =>
        prevHeaders.map((header) => (header.id === id ? { ...header, [field]: newValue } : header))
      );
    },
    []
  );

  const formatJson = useCallback((jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      return JSON.stringify(parsed, null, 2);
    } catch (e) {
      return jsonString; // Return original if not valid JSON
    }
  }, []);

  const handleSendRequest = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setResponseStatus(null);
    setResponseHeaders(null);
    setResponseBody(null);

    try {
      const requestHeaders: HeadersInit = {};
      headers.forEach((h) => {
        if (h.key) {
          requestHeaders[h.key] = h.value;
        }
      });

      if (authType === 'apiKey' && authValue) {
        // Common pattern for API Key, can be customized if needed
        requestHeaders['X-API-Key'] = authValue;
      } else if (authType === 'bearerToken' && authValue) {
        requestHeaders['Authorization'] = `Bearer ${authValue}`;
      }

      const requestOptions: RequestInit = {
        method: method,
        headers: requestHeaders,
      };

      if (method !== 'GET' && method !== 'HEAD' && body) {
        // Attempt to parse body as JSON if Content-Type is application/json
        const contentTypeHeader = Object.keys(requestHeaders).find(
          (key) => key.toLowerCase() === 'content-type'
        );
        if (contentTypeHeader && requestHeaders[contentTypeHeader]?.includes('application/json')) {
          try {
            requestOptions.body = JSON.stringify(JSON.parse(body));
          } catch (e) {
            setError('Request body is not valid JSON.');
            setIsLoading(false);
            return;
          }
        } else {
          requestOptions.body = body;
        }
      }

      const response = await fetch(url, requestOptions);

      setResponseStatus(`${response.status} ${response.statusText}`);

      const responseHeadersObj: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        responseHeadersObj[key] = value;
      });
      setResponseHeaders(responseHeadersObj);

      const responseText = await response.text();
      setResponseBody(formatJson(responseText));
    } catch (err) {
      console.error('API Request Error:', err);
      setError(`Network Error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsLoading(false);
    }
  }, [url, method, headers, body, authType, authValue, formatJson]);

  const styles: React.CSSProperties = {
    container: {
      fontFamily: 'Arial, sans-serif',
      padding: '20px',
      maxWidth: '1200px',
      margin: '0 auto',
      backgroundColor: '#f9f9f9',
      borderRadius: '8px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '20px',
    },
    section: {
      backgroundColor: '#fff',
      padding: '15px',
      borderRadius: '6px',
      border: '1px solid #eee',
    },
    sectionTitle: {
      fontSize: '1.2em',
      marginBottom: '10px',
      color: '#333',
      borderBottom: '1px solid #eee',
      paddingBottom: '5px',
    },
    inputGroup: {
      marginBottom: '15px',
    },
    label: {
      display: 'block',
      marginBottom: '5px',
      fontWeight: 'bold',
      color: '#555',
    },
    input: {
      width: 'calc(100% - 10px)',
      padding: '8px',
      border: '1px solid #ccc',
      borderRadius: '4px',
      fontSize: '1em',
    },
    select: {
      width: '100%',
      padding: '8px',
      border: '1px solid #ccc',
      borderRadius: '4px',
      fontSize: '1em',
      backgroundColor: '#fff',
    },
    textarea: {
      width: 'calc(100% - 10px)',
      padding: '8px',
      border: '1px solid #ccc',
      borderRadius: '4px',
      minHeight: '120px',
      fontFamily: 'monospace',
      fontSize: '0.9em',
      resize: 'vertical',
    },
    button: {
      padding: '10px 15px',
      backgroundColor: '#007bff',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '1em',
      marginRight: '10px',
    },
    buttonSecondary: {
      backgroundColor: '#6c757d',
    },
    buttonDanger: {
      backgroundColor: '#dc3545',
    },
    headerRow: {
      display: 'flex',
      gap: '10px',
      marginBottom: '8px',
      alignItems: 'center',
    },
    headerInput: {
      flex: '1',
      padding: '8px',
      border: '1px solid #ccc',
      borderRadius: '4px',
      fontSize: '1em',
    },
    responseArea: {
      backgroundColor: '#e9ecef',
      padding: '10px',
      borderRadius: '4px',
      minHeight: '150px',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-all',
      fontFamily: 'monospace',
      fontSize: '0.9em',
      overflowX: 'auto',
    },
    loading: {
      color: '#007bff',
      fontWeight: 'bold',
      textAlign: 'center',
      padding: '20px',
    },
    error: {
      color: '#dc3545',
      fontWeight: 'bold',
      textAlign: 'center',
      padding: '10px',
      backgroundColor: '#f8d7da',
      border: '1px solid #f5c6cb',
      borderRadius: '4px',
      marginBottom: '10px',
    },
    responseHeaderItem: {
      marginBottom: '5px',
      fontSize: '0.9em',
    },
    responseHeaderKey: {
      fontWeight: 'bold',
      marginRight: '5px',
    },
  };

  return (
    <div style={styles.container}>
      {/* Request Section */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Request</h2>

        <div style={styles.inputGroup}>
          <label htmlFor="url" style={styles.label}>
            URL:
          </label>
          <input
            id="url"
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            style={styles.input}
            placeholder="e.g., https://api.example.com/data"
          />
        </div>

        <div style={styles.inputGroup}>
          <label htmlFor="method" style={styles.label}>
            Method:
          </label>
          <select
            id="method"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            style={styles.select}
          >
            {httpMethods.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Headers:</label>
          {headers.map((header) => (
            <div key={header.id} style={styles.headerRow}>
              <input
                type="text"
                value={header.key}
                onChange={(e) => handleHeaderChange(header.id, 'key', e.target.value)}
                style={styles.headerInput}
                placeholder="Header Key"
              />
              <input
                type="text"
                value={header.value}
                onChange={(e) => handleHeaderChange(header.id, 'value', e.target.value)}
                style={styles.headerInput}
                placeholder="Header Value"
              />
              <button
                onClick={() => handleRemoveHeader(header.id)}
                style={{ ...styles.button, ...styles.buttonDanger, width: '40px', flexShrink: 0 }}
                title="Remove Header"
              >
                -
              </button>
            </div>
          ))}
          <button onClick={handleAddHeader} style={{ ...styles.button, ...styles.buttonSecondary }}>
            + Add Header
          </button>
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Authentication:</label>
          <select
            value={authType}
            onChange={(e) => setAuthType(e.target.value as 'none' | 'apiKey' | 'bearerToken')}
            style={{ ...styles.select, marginBottom: '10px' }}
          >
            <option value="none">No Auth</option>
            <option value="apiKey">API Key (X-API-Key)</option>
            <option value="bearerToken">Bearer Token (Authorization)</option>
          </select>
          {(authType === 'apiKey' || authType === 'bearerToken') && (
            <input
              type="text"
              value={authValue}
              onChange={(e) => setAuthValue(e.target.value)}
              style={styles.input}
              placeholder={authType === 'apiKey' ? 'Your API Key' : 'Your Bearer Token'}
            />
          )}
        </div>

        <div style={styles.inputGroup}>
          <label htmlFor="body" style={styles.label}>
            Request Body (JSON):
          </label>
          <textarea
            id="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            style={styles.textarea}
            placeholder="Enter JSON request body here..."
          />
        </div>

        <button onClick={handleSendRequest} disabled={isLoading} style={styles.button}>
          {isLoading ? 'Sending...' : 'Send Request'}
        </button>
      </div>

      {/* Response Section */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Response</h2>

        {isLoading && <div style={styles.loading}>Loading...</div>}
        {error && <div style={styles.error}>Error: {error}</div>}

        {responseStatus && (
          <div style={styles.inputGroup}>
            <label style={styles.label}>Status:</label>
            <div style={styles.responseArea}>{responseStatus}</div>
          </div>
        )}

        {responseHeaders && Object.keys(responseHeaders).length > 0 && (
          <div style={styles.inputGroup}>
            <label style={styles.label}>Headers:</label>
            <div style={styles.responseArea}>
              {Object.entries(responseHeaders).map(([key, value]) => (
                <div key={key} style={styles.responseHeaderItem}>
                  <span style={styles.responseHeaderKey}>{key}:</span> {value}
                </div>
              ))}
            </div>
          </div>
        )}

        {responseBody && (
          <div style={styles.inputGroup}>
            <label style={styles.label}>Body:</label>
            <textarea
              readOnly
              value={responseBody}
              style={{ ...styles.textarea, minHeight: '250px', backgroundColor: '#e9ecef' }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ApiPlaygroundView;