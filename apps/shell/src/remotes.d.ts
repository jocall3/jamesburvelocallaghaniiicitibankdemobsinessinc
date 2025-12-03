/// <reference types="react" />

/**
 * @fileoverview
 * This file contains TypeScript declarations for remote modules that are
 * dynamically loaded into the shell application via Module Federation.
 *
 * Each 'declare module' block defines the shape of a module exposed by a
 * remote application. This provides type safety and autocompletion for
 * the dynamically imported modules in the shell's codebase.
 *
 * The module name should match the 'exposes' configuration in the remote's
 * webpack configuration file.
 *
 * @example
 * // In remote's webpack.config.js
 * exposes: {
 *   './MyComponent': './src/components/MyComponent',
 * }
 *
 * // In this file (remotes.d.ts)
 * declare module 'remoteName/MyComponent' {
 *   const MyComponent: React.ComponentType<{ prop1: string }>;
 *   export default MyComponent;
 * }
 */

// Example declarations for potential remote applications.
// Replace these with the actual remotes and exposed modules for your project.

declare module 'header/Header' {
  const Header: React.ComponentType;
  export default Header;
}

declare module 'footer/Footer' {
  const Footer: React.ComponentType;
  export default Footer;
}

declare module 'dashboard/Dashboard' {
  const Dashboard: React.ComponentType;
  export default Dashboard;
}

declare module 'profile/ProfilePage' {
  const ProfilePage: React.ComponentType;
  export default ProfilePage;
}

declare module 'settings/SettingsPage' {
  const SettingsPage: React.ComponentType;
  export default SettingsPage;
}

declare module 'utils/formatters' {
  export function formatDate(date: Date): string;
  export function formatCurrency(amount: number): string;
}