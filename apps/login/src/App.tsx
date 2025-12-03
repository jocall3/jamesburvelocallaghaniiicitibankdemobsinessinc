import React, { useState, FormEvent, CSSProperties } from 'react';

// --- Type Definitions ---
type SsoProvider = 'google' | 'github' | 'microsoft';

// --- SVG Icon Components (Self-contained) ---
const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" style={{ marginRight: '10px' }}>
    <path fill="#4285F4" d="M21.35,11.1H12.18V13.83H18.69C18.36,17.64 15.19,19.27 12.19,19.27C8.36,19.27 5,16.25 5,12C5,7.9 8.2,4.73 12.19,4.73C14.03,4.73 15.69,5.36 16.95,6.58L19.35,4.18C17.39,2.36 14.94,1 12.19,1C6.92,1 2.73,5.09 2.73,12C2.73,18.91 6.92,23 12.19,23C17.62,23 21.5,18.81 21.5,12.33C21.5,11.76 21.45,11.43 21.35,11.1Z" />
  </svg>
);

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" style={{ marginRight: '10px' }}>
    <path fill="currentColor" d="M12,2A10,10 0 0,0 2,12C2,16.42 4.87,20.17 8.84,21.5C9.34,21.58 9.5,21.27 9.5,21C9.5,20.77 9.5,20.14 9.5,19.31C6.73,19.91 6.14,17.97 6.14,17.97C5.68,16.81 5.03,16.5 5.03,16.5C4.12,15.88 5.1,15.9 5.1,15.9C6.1,15.97 6.63,16.93 6.63,16.93C7.5,18.45 8.97,18 9.54,17.76C9.63,17.11 9.89,16.67 10.17,16.42C7.95,16.17 5.62,15.31 5.62,11.5C5.62,10.39 6,9.5 6.65,8.79C6.55,8.54 6.2,7.5 6.75,6.15C6.75,6.15 7.59,5.88 9.5,7.17C10.29,6.95 11.15,6.84 12,6.84C12.85,6.84 13.71,6.95 14.5,7.17C16.41,5.88 17.25,6.15 17.25,6.15C17.8,7.5 17.45,8.54 17.35,8.79C18,9.5 18.38,10.39 18.38,11.5C18.38,15.32 16.04,16.16 13.81,16.41C14.17,16.72 14.5,17.33 14.5,18.26C14.5,19.6 14.5,20.68 14.5,21C14.5,21.27 14.66,21.59 15.17,21.5C19.14,20.16 22,16.42 22,12A10,10 0 0,0 12,2Z" />
  </svg>
);

const MicrosoftIcon = () => (
    <svg viewBox="0 0 21 21" width="20" height="20" style={{ marginRight: '10px' }}>
        <path fill="#f25022" d="M1 1h9v9H1z"/>
        <path fill="#00a4ef" d="M1 11h9v9H1z"/>
        <path fill="#7fba00" d="M11 1h9v9h-9z"/>
        <path fill="#ffb900" d="M11 11h9v9h-9z"/>
    </svg>
);


// --- Main Application Component ---
const App = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCredentialsLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setError(null);
    setIsLoading(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Dummy validation logic
    if (email === 'user@example.com' && password === 'password123') {
      console.log('Login successful!');
      alert('Login Successful!');
      // In a real app, you'd handle the successful login state
      // (e.g., store token, redirect to a dashboard)
    } else {
      setError('Invalid email or password.');
    }

    setIsLoading(false);
  };

  const handleSsoLogin = (provider: SsoProvider) => {
    setIsLoading(true);
    setError(null);
    console.log(`Initiating SSO login with ${provider}...`);
    
    // Simulate redirection and response
    setTimeout(() => {
      alert(`Simulating SSO login with ${provider}. In a real app, you would be redirected to the provider's authentication page.`);
      setIsLoading(false);
    }, 1000);
  };

  // --- Styles (CSS-in-JS for self-containment) ---
  const styles: { [key: string]: CSSProperties } = {
    container: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#121212',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      color: '#e0e0e0',
    },
    loginBox: {
      backgroundColor: '#1e1e1e',
      padding: '40px',
      borderRadius: '8px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
      width: '100%',
      maxWidth: '400px',
      textAlign: 'center',
    },
    title: {
      margin: '0 0 10px 0',
      fontSize: '28px',
      fontWeight: 600,
    },
    subtitle: {
      margin: '0 0 30px 0',
      color: '#a0a0a0',
      fontSize: '16px',
    },
    error: {
      backgroundColor: 'rgba(255, 82, 82, 0.1)',
      color: '#ff5252',
      padding: '10px',
      borderRadius: '4px',
      marginBottom: '20px',
      fontSize: '14px',
      border: '1px solid rgba(255, 82, 82, 0.3)',
    },
    formGroup: {
      marginBottom: '20px',
      textAlign: 'left',
    },
    label: {
      display: 'block',
      marginBottom: '8px',
      fontSize: '14px',
      fontWeight: 500,
      color: '#c0c0c0',
    },
    input: {
      width: '100%',
      padding: '12px',
      backgroundColor: '#2a2a2a',
      border: '1px solid #444',
      borderRadius: '4px',
      color: '#e0e0e0',
      fontSize: '16px',
      boxSizing: 'border-box',
      transition: 'border-color 0.2s, box-shadow 0.2s',
    },
    button: {
      width: '100%',
      padding: '12px',
      backgroundColor: '#6200ea',
      border: 'none',
      borderRadius: '4px',
      color: 'white',
      fontSize: '16px',
      fontWeight: 'bold',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonDisabled: {
      backgroundColor: '#333',
      cursor: 'not-allowed',
    },
    separator: {
      display: 'flex',
      alignItems: 'center',
      textAlign: 'center',
      color: '#666',
      margin: '30px 0',
    },
    separatorLine: {
      flex: 1,
      borderBottom: '1px solid #444',
    },
    separatorText: {
      padding: '0 15px',
      fontSize: '12px',
      fontWeight: 'bold',
    },
    ssoContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: '15px',
    },
    ssoButton: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '12px',
      borderRadius: '4px',
      fontSize: '14px',
      fontWeight: 500,
      cursor: 'pointer',
      border: '1px solid #444',
      transition: 'background-color 0.2s',
      backgroundColor: '#2a2a2a',
      color: '#e0e0e0',
    },
  };

  // --- Dynamic Styles ---
  const inputFocusStyle = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = '#6200ea';
    e.target.style.boxShadow = '0 0 0 3px rgba(98, 0, 234, 0.2)';
  };
  const inputBlurStyle = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = '#444';
    e.target.style.boxShadow = 'none';
  };
  const buttonHoverStyle = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!isLoading) e.currentTarget.style.backgroundColor = '#7e3ff2';
  };
  const buttonLeaveStyle = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.backgroundColor = '#6200ea';
  };
  const ssoButtonHoverStyle = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.backgroundColor = '#3a3a3a';
  };
  const ssoButtonLeaveStyle = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.backgroundColor = '#2a2a2a';
  };

  return (
    <div style={styles.container}>
      <div style={styles.loginBox}>
        <h1 style={styles.title}>Welcome Back</h1>
        <p style={styles.subtitle}>Sign in to your account to continue</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleCredentialsLogin} noValidate>
          <div style={styles.formGroup}>
            <label htmlFor="email" style={styles.label}>Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={inputFocusStyle}
              onBlur={inputBlurStyle}
              style={styles.input}
              required
              disabled={isLoading}
            />
          </div>
          <div style={styles.formGroup}>
            <label htmlFor="password" style={styles.label}>Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={inputFocusStyle}
              onBlur={inputBlurStyle}
              style={styles.input}
              required
              disabled={isLoading}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            style={{ ...styles.button, ...(isLoading ? styles.buttonDisabled : {}) }}
            onMouseEnter={buttonHoverStyle}
            onMouseLeave={buttonLeaveStyle}
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div style={styles.separator}>
          <div style={styles.separatorLine}></div>
          <span style={styles.separatorText}>OR</span>
          <div style={styles.separatorLine}></div>
        </div>

        <div style={styles.ssoContainer}>
          <button
            onClick={() => handleSsoLogin('google')}
            disabled={isLoading}
            style={{ ...styles.ssoButton, ...(isLoading ? styles.buttonDisabled : {}) }}
            onMouseEnter={ssoButtonHoverStyle}
            onMouseLeave={ssoButtonLeaveStyle}
          >
            <GoogleIcon />
            Continue with Google
          </button>
          <button
            onClick={() => handleSsoLogin('github')}
            disabled={isLoading}
            style={{ ...styles.ssoButton, ...(isLoading ? styles.buttonDisabled : {}) }}
            onMouseEnter={ssoButtonHoverStyle}
            onMouseLeave={ssoButtonLeaveStyle}
          >
            <GithubIcon />
            Continue with GitHub
          </button>
          <button
            onClick={() => handleSsoLogin('microsoft')}
            disabled={isLoading}
            style={{ ...styles.ssoButton, ...(isLoading ? styles.buttonDisabled : {}) }}
            onMouseEnter={ssoButtonHoverStyle}
            onMouseLeave={ssoButtonLeaveStyle}
          >
            <MicrosoftIcon />
            Continue with Microsoft
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;