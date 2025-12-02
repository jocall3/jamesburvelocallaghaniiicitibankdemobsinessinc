```typescript
import React, { useState, Fragment } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'react-hot-toast';
import {
    HomeIcon,
    BanknotesIcon,
    ShieldCheckIcon,
    KeyIcon,
    DocumentChartBarIcon,
    Cog6ToothIcon,
    Bars3Icon,
    XMarkIcon,
    BellIcon,
    UserCircleIcon,
    ChevronDownIcon,
} from '@heroicons/react/24/outline';
import { Transition, Menu } from '@headlessui/react';
import clsx from 'clsx';

// Assume views are in their respective folders.
// LoanApplicationsView is the large component defined in the overall project goal.
import LoanApplicationsView from './views/loan-origination/LoanApplicationsView';

// --- Placeholder components for other views to make routing functional ---
const PlaceholderView: React.FC<{ title: string; children?: React.ReactNode }> = ({ title, children }) => (
    <div className="text-white">
        <h1 className="text-4xl font-bold mb-4 tracking-wider">{title}</h1>
        <div className="bg-gray-800/50 p-6 rounded-lg shadow-lg border border-gray-700">
            {children || (
                <>
                    <p className="text-gray-400">This is a placeholder view for the "{title}" module.</p>
                    <p className="text-gray-400 mt-2">Implementation for this feature is pending integration.</p>
                </>
            )}
        </div>
    </div>
);

const DashboardView = () => <PlaceholderView title="Dashboard">
    <p className="text-gray-300">Welcome to the AegisGuard™ Pro Console. This central dashboard will provide a holistic overview of all system activities, including cryptographic operations, key lifecycle events, compliance status, and application-specific metrics like loan processing throughput.</p>
</PlaceholderView>;

const ConsentManagementView = () => <PlaceholderView title="Consent Management" />;
const KeyManagementView = () => <PlaceholderView title="Key Management (KMS)" />;
const AuditComplianceView = () => <PlaceholderView title="Audit & Compliance" />;
const SettingsView = () => <PlaceholderView title="System Settings" />;


// --- Navigation and Layout Data ---
const navigation = [
    { name: 'Dashboard', href: '/', icon: HomeIcon },
    { name: 'Loan Origination', href: '/loan-origination', icon: BanknotesIcon },
    { name: 'Consent Management', href: '/consent-management', icon: ShieldCheckIcon },
    { name: 'Key Management', href: '/key-management', icon: KeyIcon },
    { name: 'Audit & Compliance', href: '/audit-compliance', icon: DocumentChartBarIcon },
];

const userNavigation = [
    { name: 'Your Profile', href: '#' },
    { name:ag-pro-console/src/views/settings/SettingsView.tsx"
        File's Purpose: "Provides a user interface for configuring the AegisGuard™ Pro system. This includes managing cryptographic policies, data retention rules, integration settings, and UI preferences. It's a critical component for administrators to tune the system's behavior."
    