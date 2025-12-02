/**
 * Represents a document attached to a deal, update, or communication.
 * @typedef {Object} Document
 * @property {string} id - Unique identifier for the document.
 * @property {string} name - The display name of the document.
 * @property {string} url - A secure URL to access the document.
 * @property {'Pitch Deck' | 'Financials' | 'Investor Update' | 'Legal' | 'Other'} type - The category of the document.
 * @property {string} uploadedAt - ISO date string of when the document was uploaded.
 */
export type Document = {
    id: string;
    name: string;
    url: string;
    type: 'Pitch Deck' | 'Financials' | 'Investor Update' | 'Legal' | 'Other';
    uploadedAt: string; // ISO date string
};

/**
 * Represents the detailed analysis of an investment opportunity by the syndicate lead.
 * @typedef {Object} InvestorMemo
 * @property {string} summary - A high-level summary of the investment thesis.
 * @property {string} teamAnalysis - Analysis of the founding team.
 * @property {string} productAnalysis - Analysis of the company's product or service.
 * @property {string} marketAnalysis - Analysis of the market opportunity and competitive landscape.
 * @property {string} risks - Identified risks and potential mitigations.
 * @property {string} conclusion - The final recommendation and conclusion.
 * @property {string} authorId - The ID of the syndicate member who wrote the memo (usually the lead).
 * @property {string} lastUpdatedAt - ISO date string of the last update.
 */
export type InvestorMemo = {
    summary: string;
    teamAnalysis: string;
    productAnalysis: string;
    marketAnalysis: string;
    risks: string;
    conclusion: string;
    authorId: string;
    lastUpdatedAt: string; // ISO date string
};

/**
 * Represents an investment opportunity (a deal) available to the syndicate.
 * @typedef {Object} InvestmentOpportunity
 * @property {string} id - Unique identifier for the opportunity.
 * @property {string} companyName - Name of the startup/company.
 * @property {string} [logoUrl] - URL for the company's logo.
 * @property {string} tagline - A short, catchy phrase describing the company.
 * @property {string} industry - The primary industry of the company (e.g., 'Fintech', 'SaaS').
 * @property {'Pre-Seed' | 'Seed' | 'Series A' | 'Series B+'} stage - The current funding stage.
 * @property {string} description - A detailed description of the company and its mission.
 * @property {string} teamDescription - Information about the founding team's background and expertise.
 * @property {string} problem - The problem the company is aiming to solve.
 * @property {string} solution - How the company's product/service solves the problem.
 * @property {number} marketSize - The total addressable market size in USD.
 * @property {string} businessModel - How the company makes money (e.g., 'B2B SaaS', 'Marketplace').
 * @property {string} traction - Key metrics demonstrating progress (e.g., MRR, user growth).
 * @property {number} fundingAsk - The total amount the company is raising in this round.
 * @property {number} valuationCap - The valuation cap for the investment.
 * @property {number} [discount] - The discount percentage on a future priced round (if applicable).
 * @property {'SAFE' | 'Priced Round' | 'Convertible Note'} dealType - The legal structure of the investment.
 * @property {Document[]} documents - Associated documents like pitch decks and financials.
 * @property {'Open' | 'Closed' | 'Oversubscribed' | 'Passed'} status - The current status of the deal.
 * @property {string} syndicateLeadId - The ID of the lead investor from the syndicate.
 * @property {string} createdAt - ISO date string of when the deal was added.
 * @property {string} closeDate - ISO date string for the deal's closing deadline.
 * @property {string[]} keyHighlights - Bullet points of key strengths or highlights.
 * @property {InvestorMemo} investorMemo - The lead's detailed investment analysis.
 * @property {number} committedAmount - The total amount committed by the syndicate so far.
 * @property {number} minInvestment - The minimum investment amount per syndicate member.
 */
export type InvestmentOpportunity = {
    id: string;
    companyName: string;
    logoUrl?: string;
    tagline: string;
    industry: string;
    stage: 'Pre-Seed' | 'Seed' | 'Series A' | 'Series B+';
    description: string;
    teamDescription: string;
    problem: string;
    solution: string;
    marketSize: number;
    businessModel: string;
    traction: string;
    fundingAsk: number;
    valuationCap: number;
    discount?: number;
    dealType: 'SAFE' | 'Priced Round' | 'Convertible Note';
    documents: Document[];
    status: 'Open' | 'Closed' | 'Oversubscribed' | 'Passed';
    syndicateLeadId: string;
    createdAt: string; // ISO date string
    closeDate: string; // ISO date string
    keyHighlights: string[];
    investorMemo: InvestorMemo;
    committedAmount: number;
    minInvestment: number;
};

/**
 * Represents an individual investor within a syndicate.
 * @typedef {Object} SyndicateMember
 * @property {string} id - The unique user ID of the member.
 * @property {string} name - The full name of the member.
 * @property {string} email - The email address of the member.
 * @property {string} [avatarUrl] - URL for the member's profile picture.
 * @property {'Lead' | 'Member' | 'LP'} role - The member's role within the syndicate.
 * @property {string} joinDate - ISO date string of when the member joined.
 * @property {number} totalCommitted - Total amount committed across all deals.
 * @property {'Verified' | 'Pending' | 'Not Verified'} accreditationStatus - The member's accredited investor status.
 */
export type SyndicateMember = {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string;
    role: 'Lead' | 'Member' | 'LP';
    joinDate: string; // ISO date string
    totalCommitted: number;
    accreditationStatus: 'Verified' | 'Pending' | 'Not Verified';
};

/**
 * Represents a communication sent to syndicate members.
 * @typedef {Object} Communication
 * @property {string} id - Unique identifier for the communication.
 * @property {string} title - The subject or title of the message.
 * @property {string} content - The body of the message.
 * @property {'Update' | 'New Deal' | 'Announcement' | 'Capital Call'} type - The type of communication.
 * @property {string} sentAt - ISO date string of when it was sent.
 * @property {string} authorId - The ID of the member who sent the communication.
 * @property {Document[]} attachments - Any documents attached to the message.
 */
export type Communication = {
    id: string;
    title: string;
    content: string;
    type: 'Update' | 'New Deal' | 'Announcement' | 'Capital Call';
    sentAt: string; // ISO date string
    authorId: string;
    attachments: Document[];
};

/**
 * Represents an investment syndicate.
 * @typedef {Object} Syndicate
 * @property {string} id - Unique identifier for the syndicate.
 * @property {string} name - The name of the syndicate.
 * @property {string} leadInvestorId - The ID of the lead investor.
 * @property {string} description - The investment thesis and focus of the syndicate.
 * @property {string[]} memberIds - An array of member IDs.
 * @property {number} totalAssetsUnderManagement - The total value of all investments made.
 * @property {number} carriedInterest - The percentage of profits taken by the syndicate lead.
 * @property {number} [managementFee] - An optional annual management fee percentage.
 * @property {string} createdAt - ISO date string of when the syndicate was formed.
 * @property {string[]} openDealIds - An array of IDs for currently open investment opportunities.
 * @property {string[]} portfolioHoldingIds - An array of IDs for companies in the portfolio.
 */
export type Syndicate = {
    id: string;
    name: string;
    leadInvestorId: string;
    description: string;
    memberIds: string[];
    totalAssetsUnderManagement: number;
    carriedInterest: number; // percentage
    managementFee?: number; // percentage
    createdAt: string; // ISO date string
    openDealIds: string[];
    portfolioHoldingIds: string[];
};

/**
 * Represents a key performance indicator for a portfolio company.
 * @typedef {Object} KPI
 * @property {string} metricName - The name of the metric (e.g., 'MRR', 'User Growth', 'Burn Rate').
 * @property {number | string} value - The value of the metric.
 * @property {string} period - The time period the metric applies to (e.g., 'Q3 2024').
 */
export type KPI = {
    metricName: string;
    value: number | string;
    period: string;
};

/**
 * Represents an update from a portfolio company to its investors.
 * @typedef {Object} InvestorUpdate
 * @property {string} id - Unique identifier for the update.
 * @property {string} date - ISO date string of when the update was published.
 * @property {string} title - The title of the update.
 * @property {string} summary - A summary of the company's progress and key events.
 * @property {KPI[]} kpis - A list of key performance indicators.
 * @property {Document[]} attachments - Any documents attached to the update.
 */
export type InvestorUpdate = {
    id: string;
    date: string; // ISO date string
    title: string;
    summary: string;
    kpis: KPI[];
    attachments: Document[];
};

/**
 * Represents a completed investment in a company, held in the syndicate's portfolio.
 * @typedef {Object} PortfolioHolding
 * @property {string} id - Unique identifier for the holding.
 * @property {string} investmentOpportunityId - The ID of the original deal.
 * @property {string} companyName - The name of the portfolio company.
 * @property {string} [logoUrl] - URL for the company's logo.
 * @property {string} investmentDate - ISO date string of when the investment was made.
 * @property {number} amountInvested - The total amount invested by the syndicate.
 * @property {number} [ownershipPercentage] - The syndicate's ownership stake in the company.
 * @property {number} [sharesHeld] - The number of shares held by the syndicate.
 * @property {number} currentValuation - The last known valuation of the syndicate's stake.
 * @property {'Active' | 'Acquired' | 'IPO' | 'Written Off'} status - The current status of the investment.
 * @property {InvestorUpdate[]} investorUpdates - A history of updates from the company.
 * @property {number} unrealizedGain - The current paper gain/loss on the investment.
 * @property {number} realizedGain - The actual gain/loss from an exit event.
 * @property {number} multiple - The current return multiple (e.g., 2.5x).
 */
export type PortfolioHolding = {
    id: string;
    investmentOpportunityId: string;
    companyName: string;
    logoUrl?: string;
    investmentDate: string; // ISO date string
    amountInvested: number;
    ownershipPercentage?: number;
    sharesHeld?: number;
    currentValuation: number;
    status: 'Active' | 'Acquired' | 'IPO' | 'Written Off';
    investorUpdates: InvestorUpdate[];
    unrealizedGain: number;
    realizedGain: number;
    multiple: number;
};

/**
 * Represents a commitment made by a syndicate member to a specific investment opportunity.
 * @typedef {Object} InvestmentCommitment
 * @property {string} id - Unique identifier for the commitment.
 * @property {string} opportunityId - The ID of the investment opportunity.
 * @property {string} memberId - The ID of the syndicate member making the commitment.
 * @property {number} amount - The amount of money committed.
 * @property {string} timestamp - ISO date string of when the commitment was made.
 * @property {'Pending' | 'Funded' | 'Cancelled'} status - The current status of the commitment.
 * @property {boolean} proRataRights - Whether the member has pro-rata rights for this investment.
 */
export type InvestmentCommitment = {
    id: string;
    opportunityId: string;
    memberId: string;
    amount: number;
    timestamp: string; // ISO date string
    status: 'Pending' | 'Funded' | 'Cancelled';
    proRataRights: boolean;
};