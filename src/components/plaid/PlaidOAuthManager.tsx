import React, { useState, FC } from 'react';

interface CodeBlockProps {
  title: string;
  data: object | null;
}

const CodeBlock: FC<CodeBlockProps> = ({ title, data }) => {
  return (
    <div className="code-block-container">
      <h4>{title}</h4>
      <pre className="code-block">
        <code>
          {data ? JSON.stringify(data, null, 2) : 'No data yet...'}
        </code>
      </pre>
    </div>
  );
};

interface ApiState<TRequest, TResponse> {
  request: TRequest | null;
  response: TResponse | Error | null;
  loading: boolean;
}

const PlaidOAuthManager: FC = () => {
  // State for Token Exchange
  const [grantType, setGrantType] = useState<'authorization_code' | 'refresh_token'>('authorization_code');
  const [authCode, setAuthCode] = useState('');
  const [redirectUri, setRedirectUri] = useState('');
  const [refreshToken, setRefreshToken] = useState('');
  const [exchangeApiState, setExchangeApiState] = useState<ApiState<object, any>>({
    request: null,
    response: null,
    loading: false,
  });

  // State for Token Introspection
  const [introspectToken, setIntrospectToken] = useState('');
  const [introspectApiState, setIntrospectApiState] = useState<ApiState<object, any>>({
    request: null,
    response: null,
    loading: false,
  });

  // State for Token Revocation
  const [revokeToken, setRevokeToken] = useState('');
  const [revokeApiState, setRevokeApiState] = useState<ApiState<object, any>>({
    request: null,
    response: null,
    loading: false,
  });

  const handleApiCall = async (
    endpoint: string,
    body: object,
    setState: React.Dispatch<React.SetStateAction<ApiState<object, any>>>
  ) => {
    setState({ request: body, response: null, loading: true });
    try {
      const response = await fetch(`/api/oauth/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) {
        throw data;
      }
      setState({ request: body, response: data, loading: false });
      return data;
    } catch (error) {
      setState({ request: body, response: error as Error, loading: false });
      return null;
    }
  };

  const handleTokenExchange = async () => {
    const body =
      grantType === 'authorization_code'
        ? { grant_type: grantType, code: authCode, redirect_uri: redirectUri }
        : { grant_type: grantType, refresh_token: refreshToken };

    const data = await handleApiCall('token', body, setExchangeApiState);

    if (data?.access_token) {
      setIntrospectToken(data.access_token);
      setRevokeToken(data.access_token);
    }
    if (data?.refresh_token) {
      setRefreshToken(data.refresh_token);
    }
  };

  const handleIntrospect = async () => {
    const body = { token: introspectToken };
    await handleApiCall('introspect', body, setIntrospectApiState);
  };

  const handleRevoke = async () => {
    const body = { token: revokeToken };
    await handleApiCall('revoke', body, setRevokeApiState);
  };

  return (
    <div className="container">
      <style>{`
        .container {
          font-family: sans-serif;
          padding: 20px;
          max-width: 900px;
          margin: 0 auto;
        }
        .oauth-section {
          border: 1px solid #ccc;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 20px;
        }
        .oauth-section h2 {
          margin-top: 0;
          border-bottom: 1px solid #eee;
          padding-bottom: 10px;
        }
        .form-group {
          margin-bottom: 15px;
        }
        .form-group label {
          display: block;
          margin-bottom: 5px;
          font-weight: bold;
        }
        .form-group input, .form-group select {
          width: 100%;
          padding: 8px;
          border: 1px solid #ccc;
          border-radius: 4px;
          box-sizing: border-box;
        }
        .submit-btn {
          background-color: #007bff;
          color: white;
          padding: 10px 15px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 16px;
        }
        .submit-btn:disabled {
          background-color: #cccccc;
          cursor: not-allowed;
        }
        .api-display {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-top: 20px;
        }
        .code-block-container h4 {
          margin-bottom: 5px;
        }
        .code-block {
          background-color: #f5f5f5;
          border: 1px solid #ddd;
          border-radius: 4px;
          padding: 10px;
          white-space: pre-wrap;
          word-wrap: break-word;
          font-family: monospace;
          min-height: 100px;
        }
      `}</style>
      <h1>Plaid OAuth Manager</h1>
      <p>A developer utility for managing and testing Plaid's OAuth integration.</p>

      {/* Token Exchange Section */}
      <div className="oauth-section">
        <h2>1. Exchange Token (/oauth/token)</h2>
        <div className="form-group">
          <label htmlFor="grantType">Grant Type</label>
          <select
            id="grantType"
            value={grantType}
            onChange={(e) => setGrantType(e.target.value as 'authorization_code' | 'refresh_token')}
          >
            <option value="authorization_code">authorization_code</option>
            <option value="refresh_token">refresh_token</option>
          </select>
        </div>
        {grantType === 'authorization_code' ? (
          <>
            <div className="form-group">
              <label htmlFor="authCode">Authorization Code</label>
              <input
                id="authCode"
                type="text"
                value={authCode}
                onChange={(e) => setAuthCode(e.target.value)}
                placeholder="Enter the code from the OAuth redirect"
              />
            </div>
            <div className="form-group">
              <label htmlFor="redirectUri">Redirect URI</label>
              <input
                id="redirectUri"
                type="text"
                value={redirectUri}
                onChange={(e) => setRedirectUri(e.target.value)}
                placeholder="Enter your OAuth redirect URI"
              />
            </div>
          </>
        ) : (
          <div className="form-group">
            <label htmlFor="refreshToken">Refresh Token</label>
            <input
              id="refreshToken"
              type="text"
              value={refreshToken}
              onChange={(e) => setRefreshToken(e.target.value)}
              placeholder="Enter the refresh token"
            />
          </div>
        )}
        <button className="submit-btn" onClick={handleTokenExchange} disabled={exchangeApiState.loading}>
          {exchangeApiState.loading ? 'Loading...' : 'Exchange Token'}
        </button>
        <div className="api-display">
          <CodeBlock title="Request" data={exchangeApiState.request} />
          <CodeBlock title="Response" data={exchangeApiState.response} />
        </div>
      </div>

      {/* Token Introspection Section */}
      <div className="oauth-section">
        <h2>2. Introspect Token (/oauth/introspect)</h2>
        <div className="form-group">
          <label htmlFor="introspectToken">Access or Refresh Token</label>
          <input
            id="introspectToken"
            type="text"
            value={introspectToken}
            onChange={(e) => setIntrospectToken(e.target.value)}
            placeholder="Enter token to inspect"
          />
        </div>
        <button className="submit-btn" onClick={handleIntrospect} disabled={introspectApiState.loading}>
          {introspectApiState.loading ? 'Loading...' : 'Introspect Token'}
        </button>
        <div className="api-display">
          <CodeBlock title="Request" data={introspectApiState.request} />
          <CodeBlock title="Response" data={introspectApiState.response} />
        </div>
      </div>

      {/* Token Revocation Section */}
      <div className="oauth-section">
        <h2>3. Revoke Token (/oauth/revoke)</h2>
        <div className="form-group">
          <label htmlFor="revokeToken">Access or Refresh Token</label>
          <input
            id="revokeToken"
            type="text"
            value={revokeToken}
            onChange={(e) => setRevokeToken(e.target.value)}
            placeholder="Enter token to revoke"
          />
        </div>
        <button className="submit-btn" onClick={handleRevoke} disabled={revokeApiState.loading}>
          {revokeApiState.loading ? 'Loading...' : 'Revoke Token'}
        </button>
        <div className="api-display">
          <CodeBlock title="Request" data={revokeApiState.request} />
          <CodeBlock title="Response" data={revokeApiState.response} />
        </div>
      </div>
    </div>
  );
};

export default PlaidOAuthManager;