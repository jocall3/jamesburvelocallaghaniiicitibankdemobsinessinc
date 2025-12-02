// Copyright James Burvel O’Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

/**
 * @file This file is the main entry point for the AegisGuard™ Pro Console,
 * the primary user interface for managing the AegisGuard™ data protection platform.
 * It initializes the React application, sets up global providers for data fetching,
 * state management, and notification services, and renders the root application component.
 *
 * This console is the command and control center for the AegisGuard™ Security Suite,
 * empowering security administrators, compliance officers, and developers to manage
 * cryptographic policies, monitor security events, and orchestrate data protection
 * workflows across the enterprise.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import './index.css'; // Global styles, including Tailwind CSS base and custom themes.
import App from './App'; // The root component of the application.

// --- Initialize Global Services & Configuration ---

// 1. React Query Client for robust, enterprise-grade data fetching and caching.
// The AegisGuard™ Pro Console relies on this for all interactions with the backend API,
// ensuring a responsive, resilient, and performant user experience for managing
// critical security infrastructure.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // Data is considered fresh for 5 minutes.
      cacheTime: 1000 * 60 * 30, // Data is kept in cache for 30 minutes after being inactive.
      refetchOnWindowFocus: false, // Prevents excessive refetches, suitable for a professional dashboard.
      retry: (failureCount, error: any) => {
        // Do not retry on client-side errors (4xx), as they are typically permission or input issues.
        if (error.response?.status >= 400 && error.response?.status < 500) {
          return false;
        }
        // Retry up to 2 times for server-side or network errors.
        return failureCount < 2;
      },
    },
  },
});

// 2. Locate the root DOM element for rendering the React application.
// This is the standard entry point for modern single-page applications.
const rootElement = document.getElementById('root');
if (!rootElement) {
  // A critical failure at this stage indicates a fundamental misconfiguration of the deployment environment.
  console.error(
    '[FATAL] AegisGuard™ Pro Console failed to initialize: Could not find the root DOM element. Ensure an element with id="root" exists in the host HTML file.'
  );
  throw new Error(
    'AegisGuard™ Pro Console failed to initialize due to a missing root element.'
  );
}

const root = ReactDOM.createRoot(rootElement);

// --- Render the Application ---
// The entire application is rendered here, wrapped in the necessary providers
// to ensure global state, data fetching capabilities, and other services are
// available throughout the component tree. React.StrictMode is enabled to
// detect potential problems in the application during development.
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          // Define default options for all toasts
          className: 'aegis-toast',
          duration: 5000,
          style: {
            background: '#1F2937', // bg-gray-800
            color: '#F9FAFB', // text-gray-50
            border: '1px solid #4B5563', // border-gray-600
          },
          // Default options for specific toast types
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10B981', // emerald-500
              secondary: '#F9FAFB',
            },
          },
          error: {
            duration: 6000,
            iconTheme: {
              primary: '#EF4444', // red-500
              secondary: '#F9FAFB',
            },
          },
        }}
      />
    </QueryClientProvider>
  </React.StrictMode>
);