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
  {
    group: 'Bio-Synthetic & Longevity',
    items: [
      { title: 'Genomic Portfolio Manager', path: toPath('Genomic Portfolio Manager') },
      { title: 'Bio-Synthetic Asset Exchange', path: toPath('Bio-Synthetic Asset Exchange') },
      { title: 'Longevity Arbitrage Fund', path: toPath('Longevity Arbitrage Fund') },
      { title: 'Neural Lace Interface', path: toPath('Neural Lace Interface') },
      { title: 'Cryo-Stasis Vault', path: toPath('Cryo-Stasis Vault') },
      { title: 'Cloning Rights Ledger', path: toPath('Cloning Rights Ledger') },
      { title: 'Personalized Medicine Futures', path: toPath('Personalized Medicine Futures') },
      { title: 'Bio-Data Marketplace', path: toPath('Bio-Data Marketplace') },
    ],
  },
  {
    group: 'Exo-Planetary & Space Economy',
    items: [
      { title: 'Asteroid Mining Futures', path: toPath('Asteroid Mining Futures') },
      { title: 'Lunar Real Estate Registry', path: toPath('Lunar Real Estate Registry') },
      { title: 'Martian Colonization Bonds', path: toPath('Martian Colonization Bonds') },
      { title: 'Orbital Infrastructure Fund', path: toPath('Orbital Infrastructure Fund') },
      { title: 'Satellite Bandwidth Trading', path: toPath('Satellite Bandwidth Trading') },
      { title: 'Exo-Solar Prospecting', path: toPath('Exo-Solar Prospecting') },
      { title: 'Terraforming Derivatives', path: toPath('Terraforming Derivatives') },
      { title: 'Space Debris Cleanup Ventures', path: toPath('Space Debris Cleanup Ventures') },
    ],
  },
  {
    group: 'Cognitive & Consciousness Markets',
    items: [
      { title: 'Dream Weaving Futures', path: toPath('Dream Weaving Futures') },
      { title: 'Collective Consciousness Index', path: toPath('Collective Consciousness Index') },
      { title: 'Cognitive Enhancement Marketplace', path: toPath('Cognitive Enhancement Marketplace') },
      { title: 'Memory Trading Desk', path: toPath('Memory Trading Desk') },
      { title: 'IQ Point Swaps', path: toPath('IQ Point Swaps') },
      { title: 'Emotional Spectrum Derivatives', path: toPath('Emotional Spectrum Derivatives') },
      { title: 'Subconscious Influence Monitor', path: toPath('Subconscious Influence Monitor') },
      { title: 'Shared Reality Platforms', path: toPath('Shared Reality Platforms') },
    ],
  },
  {
    group: 'Temporal Mechanics & Chrono-Finance',
    items: [
      { title: 'Temporal Arbitrage Desk', path: toPath('Temporal Arbitrage Desk') },
      { title: 'Causal Loop Insurance', path: toPath('Causal Loop Insurance') },
      { title: 'Pre-Cognitive Market Analysis', path: toPath('Pre-Cognitive Market Analysis') },
      { title: 'Historical Event Futures', path: toPath('Historical Event Futures') },
      { title: 'Timeline Variance Swaps', path: toPath('Timeline Variance Swaps') },
      { title: 'Paradox Hedging Instruments', path: toPath('Paradox Hedging Instruments') },
      { title: 'Chrono-Asset Vault', path: toPath('Chrono-Asset Vault') },
      { title: 'Time Dilation Contracts', path: toPath('Time Dilation Contracts') },
    ],
  },
  {
    group: 'Advanced Risk & Simulation',
    items: [
      { title: 'Global Simulation Engine', path: toPath('Global Simulation Engine') },
      { title: 'Black Swan Event Hedging', path: toPath('Black Swan Event Hedging') },
      { title: 'Existential Risk Bonds', path: toPath('Existential Risk Bonds') },
      { title: 'Reality Stress Testing', path: toPath('Reality Stress Testing') },
      { title: 'Multi-Verse Portfolio Analysis', path: toPath('Multi-Verse Portfolio Analysis') },
      { title: 'Synthetic Society Modeler', path: toPath('Synthetic Society Modeler') },
      { title: 'Catastrophe Modeling AI', path: toPath('Catastrophe Modeling AI') },
      { title: 'Ontological Risk Desk', path: toPath('Ontological Risk Desk') },
    ],
  },
  {
    group: 'Energy & Matter Transmutation',
    items: [
      { title: 'Antimatter Futures', path: toPath('Antimatter Futures') },
      { title: 'Dyson Sphere Energy Credits', path: toPath('Dyson Sphere Energy Credits') },
      { title: 'Zero-Point Energy Trading', path: toPath('Zero-Point Energy Trading') },
      { title: 'Matter Replication Services', path: toPath('Matter Replication Services') },
      { title: 'Alchemical Derivatives', path: toPath('Alchemical Derivatives') },
      { title: 'Fusion Power Plant Bonds', path: toPath('Fusion Power Plant Bonds') },
      { title: 'Dark Matter Speculation', path: toPath('Dark Matter Speculation') },
      { title: 'Vacuum Energy Tapping', path: toPath('Vacuum Energy Tapping') },
    ],
  },
  {
    group: 'Cultural & Memetic Engineering',
    items: [
      { title: 'Meme Stock Forecaster', path: toPath('Meme Stock Forecaster') },
      { title: 'Cultural Trend Futures', path: toPath('Cultural Trend Futures') },
      { title: 'Narrative Warfare Defense', path: toPath('Narrative Warfare Defense') },
      { title: 'Virality-as-a-Service (VaaS)', path: toPath('Virality-as-a-Service (VaaS)') },
      { title: 'Ideological Hedge Funds', path: toPath('Ideological Hedge Funds') },
      { title: 'Social Credit Arbitrage', path: toPath('Social Credit Arbitrage') },
      { title: 'Reputation Management AI', path: toPath('Reputation Management AI') },
      { title: 'Consensus Forging', path: toPath('Consensus Forging') },
    ],
  },
  {
    group: 'Next-Gen Governance & Law',
    items: [
      { title: 'DAO Operations Suite', path: toPath('DAO Operations Suite') },
      { title: 'AI Adjudicator Network', path: toPath('AI Adjudicator Network') },
      { title: 'Predictive Justice System', path: toPath('Predictive Justice System') },
      { title: 'Smart Law Contracts', path: toPath('Smart Law Contracts') },
      { title: 'Algorithmic Legislation', path: toPath('Algorithmic Legislation') },
      { title: 'Global Citizen Registry', path: toPath('Global Citizen Registry') },
      { title: 'Digital Sovereignty Vault', path: toPath('Digital Sovereignty Vault') },
      { title: 'Liquid Democracy Platform', path: toPath('Liquid Democracy Platform') },
    ],
  },
  {
    group: 'Hyper-Personalization Suite',
    items: [
      { title: 'Digital Ghost (Post-mortem AI)', path: toPath('Digital Ghost (Post-mortem AI)') },
      { title: 'Life Path Optimizer', path: toPath('Life Path Optimizer') },
      { title: 'Relationship Contract Manager', path: toPath('Relationship Contract Manager') },
      { title: 'Personal Reality Curator', path: toPath('Personal Reality Curator') },
      { title: 'Genetic Trait Marketplace', path: toPath('Genetic Trait Marketplace') },
      { title: 'Bespoke Sensory Experiences', path: toPath('Bespoke Sensory Experiences') },
      { title: 'Cognitive Load Balancer', path: toPath('Cognitive Load Balancer') },
      { title: 'Personalized Chrono-Pacing', path: toPath('Personalized Chrono-Pacing') },
    ],
  },
  {
    group: 'Metaverse & Digital Reality',
    items: [
      { title: 'Virtual Land & Real Estate', path: toPath('Virtual Land & Real Estate') },
      { title: 'Digital Asset Forging', path: toPath('Digital Asset Forging') },
      { title: 'Avatar & Identity Marketplace', path: toPath('Avatar & Identity Marketplace') },
      { title: 'Cross-Verse Asset Bridge', path: toPath('Cross-Verse Asset Bridge') },
      { title: 'Virtual Economy Stabilizer', path: toPath('Virtual Economy Stabilizer') },
      { title: 'Augmented Reality Overlays', path: toPath('Augmented Reality Overlays') },
      { title: 'Haptic Feedback Markets', path: toPath('Haptic Feedback Markets') },
      { title: 'Digital Physics Engine', path: toPath('Digital Physics Engine') },
    ],
  },
  {
    group: 'Advanced Materials & Manufacturing',
    items: [
      { title: 'Programmable Matter Exchange', path: toPath('Programmable Matter Exchange') },
      { title: 'Graphene & Nanotube Futures', path: toPath('Graphene & Nanotube Futures') },
      { title: '3D Printing & Fabrication', path: toPath('3D Printing & Fabrication') },
      { title: 'Molecular Assembler', path: toPath('Molecular Assembler') },
      { title: 'Metamaterials Desk', path: toPath('Metamaterials Desk') },
      { title: 'Smart Dust Trading', path: toPath('Smart Dust Trading') },
      { title: 'Utility Fog Contracts', path: toPath('Utility Fog Contracts') },
      { title: 'Self-Healing Materials', path: toPath('Self-Healing Materials') },
    ],
  },
  {
    group: 'Climate & Geo-Engineering',
    items: [
      { title: 'Carbon Sequestration Credits', path: toPath('Carbon Sequestration Credits') },
      { title: 'Atmospheric Shielding Bonds', path: toPath('Atmospheric Shielding Bonds') },
      { title: 'Weather Derivatives Market', path: toPath('Weather Derivatives Market') },
      { title: 'Ocean De-acidification Fund', path: toPath('Ocean De-acidification Fund') },
      { title: 'Biodiversity & Rewilding', path: toPath('Biodiversity & Rewilding') },
      { title: 'Volcanic Eruption Hedging', path: toPath('Volcanic Eruption Hedging') },
      { title: 'Polar Ice Cap Futures', path: toPath('Polar Ice Cap Futures') },
      { title: 'Planetary Albedo Control', path: toPath('Planetary Albedo Control') },
      { title: 'Aquaculture Automation', path: toPath('Aquaculture Automation') },
      { title: 'Vertical Farming Yields', path: toPath('Vertical Farming Yields') },
      { title: 'Managed Retreat Insurance', path: toPath('Managed Retreat Insurance') },
      { title: 'Solar Radiation Management', path: toPath('Solar Radiation Management') },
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

// --- NEW MOCK DATA FOR VIEWS ---

// AI-Powered Due Diligence
export const mockAIDueDiligenceData = [
  { id: 'DD-001', target: 'Andromeda Robotics', status: 'Completed', riskScore: 2.5, summary: 'Strong IP portfolio, moderate market risk.' },
  { id: 'DD-002', target: 'Helios Fusion', status: 'In Progress', riskScore: 7.8, summary: 'High potential, significant technical hurdles.' },
  { id: 'DD-003', target: 'Oceanic Farms', status: 'Pending', riskScore: 4.1, summary: 'Awaiting regulatory review on offshore operations.' },
  { id: 'DD-004', target: 'Cyberia NeuroTech', status: 'Flagged', riskScore: 9.2, summary: 'Ethical concerns and potential for data misuse.' },
];

// Automated Cap Table
export const mockCapTableData = [
  { id: 1, holder: 'Dr. Evelyn Reed', type: 'Founder', shares: 5000000, percentage: 50.00 },
  { id: 2, holder: 'Quantum Ventures', type: 'Series A Investor', shares: 2000000, percentage: 20.00 },
  { id: 3, holder: 'Employee Stock Option Pool', type: 'ESOP', shares: 1500000, percentage: 15.00 },
  { id: 4, holder: 'Kenji Tanaka', type: 'Angel Investor', shares: 1000000, percentage: 10.00 },
  { id: 5, holder: 'Aria Chen', type: 'Key Employee', shares: 500000, percentage: 5.00 },
];

// Biometric Vault
export const mockBiometricData = [
  { id: 'bio-1', type: 'Fingerprint (Right Index)', status: 'Verified', lastVerified: '2024-07-20T10:30:00Z', hash: '0x...a1b2' },
  { id: 'bio-2', type: 'Retinal Scan (Left Eye)', status: 'Verified', lastVerified: '2024-07-19T18:00:00Z', hash: '0x...c3d4' },
  { id: 'bio-3', type: 'Voiceprint', status: 'Pending Verification', lastVerified: null, hash: '0x...e5f6' },
  { id: 'bio-4', type: 'Gait Analysis', status: 'Active', lastVerified: '2024-07-20T14:05:00Z', hash: '0x...g7h8' },
];

// DAO Operations Suite
export const mockDAOProposals = [
  { id: 'QWP-042', title: 'Invest in Asteroid Mining Consortium', status: 'Active', votesFor: 1250000, votesAgainst: 340000, endDate: '2024-08-01T23:59:59Z' },
  { id: 'QWP-041', title: 'Upgrade Quantum Network Protocol', status: 'Passed', votesFor: 2100000, votesAgainst: 50000, endDate: '2024-07-15T23:59:59Z' },
  { id: 'QWP-040', title: 'Establish Lunar Research Outpost', status: 'Failed', votesFor: 800000, votesAgainst: 950000, endDate: '2024-07-10T23:59:59Z' },
];

// Decentralized Identity
export const mockDecentralizedID = {
  did: 'did:ethr:0x1234...abcd',
  controller: "James B. O'Callaghan III",
  status: 'Active',
  credentials: [
    { type: 'Proof of Humanity', issuer: 'did:kilt:123...', status: 'Valid' },
    { type: 'Verified Investor', issuer: 'did:ion:456...', status: 'Valid' },
    { type: 'Global Citizen', issuer: 'did:sov:789...', status: 'Expired' },
  ]
};

// Exocortex Integration
export const mockExocortexData = [
  { id: 'exo-mem', module: 'Memory Augmentation', status: 'Online', syncStatus: '99.8% Synced', lastSync: '2024-07-20T14:00:00Z' },
  { id: 'exo-lang', module: 'Real-time Language Translation', status: 'Online', syncStatus: '100% Synced', lastSync: '2024-07-20T14:02:00Z' },
  { id: 'exo-calc', module: 'Quantum Computation', status: 'Standby', syncStatus: 'Paused', lastSync: '2024-07-18T11:00:00Z' },
];

// Geopolitical Risk Map
export const mockGeopoliticalData = [
  { region: 'North America', riskLevel: 'Low', stabilityIndex: 8.5, keyFactors: ['Stable governance', 'Strong economy'] },
  { region: 'East Asia', riskLevel: 'Medium', stabilityIndex: 6.2, keyFactors: ['Trade tensions', 'Regional disputes'] },
  { region: 'Eastern Europe', riskLevel: 'High', stabilityIndex: 4.1, keyFactors: ['Military conflict', 'Energy insecurity'] },
];

// Modern Treasury (Global Treasury)
export const mockGlobalTreasuryData = [
  { asset: 'Gold Bullion', type: 'Commodity', amount: '10,000 oz', valueUSD: 23300000, location: 'Zurich Vault' },
  { asset: 'Bitcoin (BTC)', type: 'Cryptocurrency', amount: '500', valueUSD: 32500000, location: 'Cold Storage' },
  { asset: 'US Treasury Bonds', type: 'Fixed Income', amount: '50,000,000', valueUSD: 50000000, location: 'Digital Custody' },
  { asset: 'Carbon Credits', type: 'Environmental', amount: '1,000,000', valueUSD: 7500000, location: 'Verra Registry' },
];

// Longevity Arbitrage Fund
export const mockLongevityFundData = [
  { investment: 'Senolytic Therapies Inc.', category: 'Cellular Rejuvenation', stage: 'Phase II Trials', valuation: 500000000, status: 'Active' },
  { investment: 'GenePrint Diagnostics', category: 'Genomic Sequencing', stage: 'Commercial', valuation: 1200000000, status: 'Active' },
  { investment: 'CryoGen', category: 'Cryopreservation', stage: 'Seed', valuation: 50000000, status: 'Watching' },
];

// Neural Lace Interface / Analytics
export const mockNeuralAnalyticsData = [
  { metric: 'Cognitive Load', value: '35%', trend: 'down', status: 'Optimal' },
  { metric: 'Focus Level', value: '92%', trend: 'stable', status: 'High' },
  { metric: 'Emotional State', value: 'Calm', trend: 'stable', status: 'Balanced' },
  { metric: 'Neural Latency', value: '2ms', trend: 'up', status: 'Warning' },
];

// Personal AI Twin
export const mockAITwinData = {
  syncStatus: '98.7% Synced',
  lastSync: '2024-07-20T14:15:00Z',
  parameters: [
    { parameter: 'Risk Tolerance', value: 'Aggressive Growth', source: 'Behavioral Analysis' },
    { parameter: 'Investment Horizon', value: '30+ Years', source: 'Stated Goals' },
    { parameter: 'Ethical Framework', value: 'Utilitarian', source: 'Simulated Scenarios' },
    { parameter: 'Primary Goal', value: 'Achieve Financial Singularity', source: 'Manual Input' },
  ]
};

// Smart Contract Auditor
export const mockSmartContracts = [
  { name: 'QuantumWealth Treasury', address: '0xAb...123', status: 'Verified', lastAudit: '2024-06-01', auditor: 'CertiK' },
  { name: 'DeFi Yield Aggregator', address: '0xCd...456', status: 'Needs Review', lastAudit: '2023-11-15', auditor: 'ConsenSys Diligence' },
  { name: 'Identity Oracle', address: '0xEf...789', status: 'Verified', lastAudit: '2024-07-10', auditor: 'Trail of Bits' },
];

// Bio-Synthetic Asset Exchange
export const mockSyntheticAssets = [
  { name: 'Global GDP Future (2050)', symbol: 'sGDP50', underlying: 'Global GDP Index', price: 125.4, marketCap: 5000000000 },
  { name: 'Human Longevity Index', symbol: 'sHLI', underlying: 'Average Global Lifespan', price: 95.2, marketCap: 2300000000 },
  { name: 'Mars Colonization Progress', symbol: 'sMARS', underlying: 'Composite index of key milestones', price: 15.8, marketCap: 850000000 },
];