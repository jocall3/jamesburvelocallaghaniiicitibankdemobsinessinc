// data/mockData.ts

// Define a type for the navigation items
export interface NavItem {
  title: string;
  path: string;
  icon?: any; // Placeholder for potential icon component
  subItems?: NavItem[]; // For nested, self-contained apps
}

// Function to generate a URL-friendly path from a title
const toPath = (title: string): string => {
  return '/' + title
    .toLowerCase()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[()&]/g, '')    // Remove parentheses and ampersands
    .replace(/-+/g, '-');     // Replace multiple hyphens with a single one
};

// Ungrouped, primary navigation items
export const primaryNavItems: NavItem[] = [
  { title: 'Global Dashboard', path: toPath('Global Dashboard') },
  { title: 'Asset Matrix', path: toPath('Asset Matrix') },
  { title: 'Transactions Ledger', path: toPath('Transactions Ledger') },
  { title: 'Quantum Transfer', path: toPath('Quantum Transfer') },
  { title: 'AI Cashflow', path: toPath('AI Cashflow') },
  { title: 'Strategic Goals', path: toPath('Strategic Goals') },
  { title: 'Credit & Identity', path: toPath('Credit & Identity') },
  { title: 'Compliance Oracle', path: toPath('Compliance Oracle') },
];

// Grouped navigation items for more complex sections
export const groupedNavItems: { group: string; items: NavItem[] }[] = [
  {
    group: 'Quantum & HFT',
    items: [
      { title: 'HFT Command Center', path: toPath('HFT Command Center') },
      { title: 'Quantum Algo Forge', path: toPath('Quantum Algo Forge') },
      { title: 'Latency Arbitrage', path: toPath('Latency Arbitrage') },
      { title: 'Market Microstructure', path: toPath('Market Microstructure') },
      { title: 'Predictive Analytics', path: toPath('Predictive Analytics') },
      { title: 'Global Order Book', path: toPath('Global Order Book') },
      { title: 'Dark Pool Navigator', path: toPath('Dark Pool Navigator') },
      { title: 'Co-location Manager', path: toPath('Co-location Manager') },
    ],
  },
  {
    group: 'Decentralized Finance & Web3',
    items: [
      { title: 'Crypto Portfolio', path: toPath('Crypto Portfolio') },
      { title: 'DeFi Yield Farming', path: toPath('DeFi Yield Farming') },
      { title: 'Liquidity Pool Ops', path: toPath('Liquidity Pool Ops') },
      { title: 'Staking & Governance', path: toPath('Staking & Governance') },
      { title: 'Decentralized Identity', path: toPath('Decentralized Identity') },
      { title: 'NFT Minting & Vault', path: toPath('NFT Minting & Vault') },
      { title: 'Smart Contract Auditor', path: toPath('Smart Contract Auditor') },
      { title: 'Cross-Chain Bridge', path: toPath('Cross-Chain Bridge') },
    ],
  },
  {
    group: 'Global Macro & Alternatives',
    items: [
      { title: 'Forex Arena', path: toPath('Forex Arena') },
      { title: 'Commodities Exchange', path: toPath('Commodities Exchange') },
      { title: 'Real Estate Empire', path: toPath('Real Estate Empire') },
      { title: 'Art & Collectibles', path: toPath('Art & Collectibles') },
      { title: 'Derivatives Desk', path: toPath('Derivatives Desk') },
      { title: 'Venture Capital', path: toPath('Venture Capital') },
      { title: 'Private Equity', path: toPath('Private Equity') },
      { title: 'Sovereign Wealth Sim', path: toPath('Sovereign Wealth Sim') },
      { title: 'Geopolitical Risk Map', path: toPath('Geopolitical Risk Map') },
    ],
  },
  {
    group: 'Corporate & Enterprise Suite',
    items: [
      { title: 'Corporate Command', path: toPath('Corporate Command') },
      { title: 'Modern Treasury', path: toPath('Modern Treasury') },
      { title: 'Supply Chain Finance', path: toPath('Supply Chain Finance') },
      { title: 'M&A Deal Room', path: toPath('M&A Deal Room') },
      { title: 'Automated Cap Table', path: toPath('Automated Cap Table') },
      { title: 'Investor Relations', path: toPath('Investor Relations') },
      { title: 'Global Payroll', path: toPath('Global Payroll') },
      { title: 'ESG Reporting', path: toPath('ESG Reporting') },
    ],
  },
  {
    group: 'Wealth, Legacy & Philanthropy',
    items: [
      { title: 'Tax Optimization AI', path: toPath('Tax Optimization AI') },
      { title: 'Legacy Builder', path: toPath('Legacy Builder') },
      { title: 'Trust & Estate Planning', path: toPath('Trust & Estate Planning') },
      { title: 'Philanthropy Hub', path: toPath('Philanthropy Hub') },
      { title: 'Impact Investing', path: toPath('Impact Investing') },
      { title: 'Family Office Dashboard', path: toPath('Family Office Dashboard') },
    ],
  },
  {
    group: 'Artificial Intelligence',
    items: [
      { title: 'AI Financial Advisor', path: toPath('AI Financial Advisor') },
      { title: 'Quantum Weaver AI', path: toPath('Quantum Weaver AI') },
      { title: 'Agent Marketplace', path: toPath('Agent Marketplace') },
      { title: 'AI-Powered Due Diligence', path: toPath('AI-Powered Due Diligence') },
      { title: 'Sentiment Analysis Feeds', path: toPath('Sentiment Analysis Feeds') },
      { title: 'Personal AI Twin', path: toPath('Personal AI Twin') },
    ],
  },
  {
    group: 'Platform & Ecosystem',
    items: [
      { title: 'Card Programs (Marqeta)', path: toPath('Card Programs (Marqeta)') },
      { title: 'Data Network (Plaid)', path: toPath('Data Network (Plaid)') },
      { title: 'Payments (Stripe)', path: toPath('Payments (Stripe)') },
      { title: 'Open Banking API', path: toPath('Open Banking API') },
      { title: 'Developer Sandbox', path: toPath('Developer Sandbox') },
      { title: 'App Marketplace', path: toPath('App Marketplace') },
      { title: 'Integration Studio', path: toPath('Integration Studio') },
      { title: 'Single Sign-On (SSO)', path: toPath('Single Sign-On (SSO)') },
    ],
  },
  {
    group: 'Security & Personalization',
    items: [
      { title: 'Security Center', path: toPath('Security Center') },
      { title: 'Biometric Vault', path: toPath('Biometric Vault') },
      { title: 'Threat Intelligence', path: toPath('Threat Intelligence') },
      { title: 'Privacy Command', path: toPath('Privacy Command') },
      { title: 'Card Customization', path: toPath('Card Customization') },
      { title: 'Personalization Engine', path: toPath('Personalization Engine') },
    ],
  },
  {
    group: 'System & Vision',
    items: [
      { title: 'The Vision', path: toPath('The Vision') },
      { title: 'Project Singularity', path: toPath('Project Singularity') },
      { title: 'Global Consciousness Index', path: toPath('Global Consciousness Index') },
      { title: 'Exocortex Integration', path: toPath('Exocortex Integration') },
      { title: 'World Records Ledger', path: toPath('World Records Ledger') },
      { title: 'The Genesis Block', path: toPath('The Genesis Block') },
    ],
  },
];

// Mock user profile data to make the profile section interactive
export interface UserProfile {
  name: string;
  email: string;
  avatarUrl: string;
  accountProvider: 'Google' | 'Email' | 'Web3';
  profilePath: string;
}

export const userProfileData: UserProfile = {
  name: "James B. O'Callaghan III",
  email: "jbo3@quantum-wealth.io",
  // Using a placeholder avatar service that generates initials
  avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=James%20O'Callaghan",
  accountProvider: 'Web3',
  profilePath: '/profile/settings', // A clickable path to user settings
};