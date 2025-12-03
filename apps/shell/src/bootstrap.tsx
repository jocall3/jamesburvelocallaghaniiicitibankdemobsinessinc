import React from 'react';
import { createRoot } from 'react-dom/client';
import { ShellApp } from './ShellApp';

/**
 * The main bootstrap function for the shell application.
 * It initializes the React application and mounts it to the DOM.
 */
const bootstrap = () => {
  const container = document.getElementById('app-root');

  if (!container) {
    console.error('Failed to find the root element with ID "app-root".');
    return;
  }

  try {
    const root = createRoot(container);
    root.render(
      <React.StrictMode>
        <ShellApp />
      </React.StrictMode>
    );
    console.log('Shell application successfully bootstrapped.');
  } catch (error) {
    console.error('Error during React application rendering:', error);
  }
};

// Execute the bootstrap function immediately upon script loading.
bootstrap();