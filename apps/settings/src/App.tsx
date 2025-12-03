import React, { useState, useEffect, useMemo } from 'react';

// Define the shape of our settings
interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  notifications: {
    email: boolean;
    push: boolean;
  };
  language: string;
  autoSave: boolean;
}

// A self-contained component for styles. This avoids a separate CSS file,
// aligning with the "self contained and no dependencies" project goal.
const AppStyles = () => (
  <style>{`
    :root {
      --bg-color: #ffffff;
      --text-color: #1a1a1a;
      --border-color: #e0e0e0;
      --primary-color: #007bff;
      --primary-text-color: #ffffff;
      --secondary-bg-color: #f7f7f7;
      --secondary-text-color: #555555;
      --toggle-bg-off: #ccc;
      --toggle-bg-on: #007bff;
      --toggle-slider-color: #fff;
    }

    :root[data-theme='dark'] {
      --bg-color: #121212;
      --text-color: #e0e0e0;
      --border-color: #333333;
      --primary-color: #007bff;
      --primary-text-color: #ffffff;
      --secondary-bg-color: #1e1e1e;
      --secondary-text-color: #aaaaaa;
      --toggle-bg-off: #555;
      --toggle-bg-on: #007bff;
    }

    .settings-app {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: var(--bg-color);
      color: var(--text-color);
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      transition: background-color 0.3s, color 0.3s;
    }

    .settings-app header {
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 1rem;
      margin-bottom: 2rem;
    }

    .settings-app h1 {
      font-size: 2rem;
      margin: 0;
    }

    .settings-app header p {
      margin: 0.5rem 0 0;
      color: var(--secondary-text-color);
    }

    .settings-section {
      margin-bottom: 2.5rem;
    }

    .settings-section h2 {
      font-size: 1.5rem;
      margin-bottom: 1.5rem;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 0.5rem;
    }

    .setting-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 0;
    }

    .setting-item + .setting-item {
      border-top: 1px solid var(--border-color);
    }

    .setting-info {
      flex: 1;
      padding-right: 2rem;
    }

    .setting-info label {
      font-weight: 600;
      display: block;
      margin-bottom: 0.25rem;
    }

    .setting-info p {
      font-size: 0.9rem;
      color: var(--secondary-text-color);
      margin: 0;
    }

    .setting-control select, .setting-control input {
      font-size: 1rem;
      padding: 0.5rem 0.75rem;
      border-radius: 4px;
      border: 1px solid var(--border-color);
      background-color: var(--bg-color);
      color: var(--text-color);
      min-width: 200px;
    }

    .settings-app footer {
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border-color);
      text-align: right;
    }

    .settings-app footer button {
      font-size: 1rem;
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 4px;
      background-color: var(--primary-color);
      color: var(--primary-text-color);
      cursor: pointer;
      transition: background-color 0.2s, opacity 0.2s;
    }

    .settings-app footer button:hover {
      opacity: 0.9;
    }

    .settings-app footer button:disabled {
      background-color: var(--toggle-bg-off);
      cursor: not-allowed;
      opacity: 0.7;
    }

    /* Toggle Switch Styles */
    .toggle-switch {
      position: relative;
      display: inline-block;
      width: 50px;
      height: 28px;
    }

    .toggle-switch input {
      opacity: 0;
      width: 0;
      height: 0;
    }

    .slider {
      position: absolute;
      cursor: pointer;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: var(--toggle-bg-off);
      transition: .4s;
      border-radius: 28px;
    }

    .slider:before {
      position: absolute;
      content: "";
      height: 20px;
      width: 20px;
      left: 4px;
      bottom: 4px;
      background-color: var(--toggle-slider-color);
      transition: .4s;
      border-radius: 50%;
    }

    input:checked + .slider {
      background-color: var(--toggle-bg-on);
    }

    input:focus + .slider {
      box-shadow: 0 0 1px var(--toggle-bg-on);
    }

    input:checked + .slider:before {
      transform: translateX(22px);
    }
  `}</style>
);

// A simple, self-contained toggle switch component
const ToggleSwitch = ({ id, checked, onChange, label }: { id: string; checked: boolean; onChange: (checked: boolean) => void; label: string }) => (
  <label htmlFor={id} className="toggle-switch" aria-label={label}>
    <input
      type="checkbox"
      id={id}
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />
    <span className="slider"></span>
  </label>
);

function App() {
  const defaultSettings: AppSettings = {
    theme: 'system',
    notifications: {
      email: true,
      push: false,
    },
    language: 'en-US',
    autoSave: true,
  };

  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Load settings from localStorage on initial render
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('app-settings');
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
    } catch (error) {
      console.error("Failed to load settings from localStorage", error);
    }
  }, []);

  // Save settings to localStorage whenever they change, if autoSave is on
  useEffect(() => {
    if (settings.autoSave) {
      try {
        localStorage.setItem('app-settings', JSON.stringify(settings));
      } catch (error) {
        console.error("Failed to auto-save settings to localStorage", error);
      }
    }
  }, [settings]);

  // Handler for changing a top-level setting value
  const handleSettingChange = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  // Handler for changing a nested setting value (e.g., notifications)
  const handleNestedSettingChange = <K extends keyof AppSettings, NK extends keyof AppSettings[K]>(
    key: K,
    nestedKey: NK,
    value: AppSettings[K][NK]
  ) => {
    setSettings(prev => ({
      ...prev,
      [key]: {
        ...(prev[key] as object),
        [nestedKey]: value,
      },
    }));
  };

  // Manual save function
  const handleSave = () => {
    if (settings.autoSave) return;
    setSaveStatus('saving');
    try {
      localStorage.setItem('app-settings', JSON.stringify(settings));
      // Simulate a network request delay
      setTimeout(() => {
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 2000);
      }, 1000);
    } catch (error) {
      console.error("Failed to save settings", error);
      setSaveStatus('idle');
    }
  };

  // Apply theme to the root element for global styling and listen for OS changes
  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = (theme: AppSettings['theme']) => {
      if (theme === 'system') {
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        root.setAttribute('data-theme', systemPrefersDark ? 'dark' : 'light');
      } else {
        root.setAttribute('data-theme', theme);
      }
    };

    applyTheme(settings.theme);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (settings.theme === 'system') {
        applyTheme('system');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [settings.theme]);

  return (
    <>
      <AppStyles />
      <div className="settings-app">
        <header>
          <h1>Settings</h1>
          <p>Manage your application preferences.</p>
        </header>
        <main>
          {/* Appearance Section */}
          <section className="settings-section">
            <h2>Appearance</h2>
            <div className="setting-item">
              <div className="setting-info">
                <label htmlFor="theme-select">Theme</label>
                <p>Choose how the application looks. 'System' will match your OS preference.</p>
              </div>
              <div className="setting-control">
                <select
                  id="theme-select"
                  value={settings.theme}
                  onChange={(e) => handleSettingChange('theme', e.target.value as AppSettings['theme'])}
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="system">System</option>
                </select>
              </div>
            </div>
          </section>

          {/* Notifications Section */}
          <section className="settings-section">
            <h2>Notifications</h2>
            <div className="setting-item">
              <div className="setting-info">
                <label htmlFor="email-notifications">Email Notifications</label>
                <p>Receive important updates via email.</p>
              </div>
              <div className="setting-control">
                <ToggleSwitch
                  id="email-notifications"
                  label="Email Notifications"
                  checked={settings.notifications.email}
                  onChange={(checked) => handleNestedSettingChange('notifications', 'email', checked)}
                />
              </div>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <label htmlFor="push-notifications">Push Notifications</label>
                <p>Get real-time alerts in your browser.</p>
              </div>
              <div className="setting-control">
                <ToggleSwitch
                  id="push-notifications"
                  label="Push Notifications"
                  checked={settings.notifications.push}
                  onChange={(checked) => handleNestedSettingChange('notifications', 'push', checked)}
                />
              </div>
            </div>
          </section>

          {/* General Section */}
          <section className="settings-section">
            <h2>General</h2>
            <div className="setting-item">
              <div className="setting-info">
                <label htmlFor="language-select">Language</label>
                <p>Select your preferred language for the interface.</p>
              </div>
              <div className="setting-control">
                <select
                  id="language-select"
                  value={settings.language}
                  onChange={(e) => handleSettingChange('language', e.target.value)}
                >
                  <option value="en-US">English (United States)</option>
                  <option value="es-ES">Español (España)</option>
                  <option value="fr-FR">Français (France)</option>
                  <option value="de-DE">Deutsch (Deutschland)</option>
                </select>
              </div>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <label htmlFor="auto-save">Auto-Save</label>
                <p>Automatically save changes as you make them.</p>
              </div>
              <div className="setting-control">
                <ToggleSwitch
                  id="auto-save"
                  label="Auto-Save"
                  checked={settings.autoSave}
                  onChange={(checked) => handleSettingChange('autoSave', checked)}
                />
              </div>
            </div>
          </section>
        </main>
        <footer>
          <button onClick={handleSave} disabled={settings.autoSave || saveStatus !== 'idle'}>
            {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? 'Saved!' : 'Save Changes'}
          </button>
        </footer>
      </div>
    </>
  );
}

export default App;