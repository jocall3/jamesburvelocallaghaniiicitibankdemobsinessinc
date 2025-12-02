export interface PartnerContactInfo {
    mainContactName: string;
    mainContactEmail: string;
    mainContactPhone: string;
    headquartersAddress: string;
    country: string;
}

export interface PartnerPerformanceMetrics {
    dealsClosed: number;
    leadsGenerated: number;
    conversionRate: number; // percentage
    customerSatisfaction: number; // 1-5 rating
    trainingCompletion: number; // percentage of modules completed
}

export interface Partner {
    id: string;
    name: string;
    tier: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
    status: 'Active' | 'Pending Review' | 'Onboarding' | 'Inactive';
    revenueGenerated: number; // YTD Revenue
    onboardingStatus: 'Not Started' | 'In Progress' | 'Completed' | 'Delayed';
    joinDate: string; // ISO date string
    lastActivity: string; // ISO date string
    contactInfo: PartnerContactInfo;
    description: string;
    performanceMetrics: PartnerPerformanceMetrics;
    marketingBudget: number;
    supportTickets: number;
    geography: string;
    industryFocus: string[];
    website: string;
    complianceScore: number; // 0-100
    riskAssessmentScore: number; // 0-100, calculated by AI
    notes: string;
    logoUrl?: string;
}

export interface PartnerDeal {
    id: string;
    partnerId: string;
    dealName: string;
    value: number;
    stage: 'Prospecting' | 'Qualification' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
    closeDate: string; // ISO date string
    description: string;
    expectedRevenueShare: number;
    dealOwner: string;
    lastUpdate: string; // ISO date string
    priority: 'High' | 'Medium' | 'Low';
    productsInvolved: string[];
}

export interface PartnerContact {
    id: string;
    partnerId: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    lastContactDate: string; // ISO date string
    notes: string;
}

export interface MarketingResource {
    id: string;
    title: string;
    type: 'Brochure' | 'Case Study' | 'Whitepaper' | 'Presentation' | 'Image Pack' | 'Video';
    category: 'Product A' | 'Product B' | 'General Marketing' | 'Brand Guidelines';
    url: string;
    uploadDate: string; // ISO date string
    version: string;
    description: string;
}

export interface TrainingModule {
    id: string;
    title: string;
    category: 'Sales' | 'Technical' | 'Product' | 'Compliance';
    url: string;
    durationMinutes: number;
    completionStatus: 'Not Started' | 'In Progress' | 'Completed';
    dueDate?: string; // ISO date string
    description: string;
}

export interface Notification {
    id: string;
    type: 'Alert' | 'Update' | 'Info' | 'Reminder';
    message: string;
    date: string; // ISO date string
    read: boolean;
    targetPartnerId?: string; // Optional: if notification is for a specific partner
    priority: 'High' | 'Medium' | 'Low';
    actionLink?: string;
}

export interface OnboardingStep {
    id: string;
    title: string;
    description: string;
    status: 'Pending' | 'In Progress' | 'Completed' | 'Skipped';
    dueDate?: string; // ISO date string
    assignedTo: string;
    documentsRequired: string[];
}

export interface AuditLogEntry {
    id: string;
    timestamp: string; // ISO date string
    userId: string;
    action: string;
    targetEntity: 'Partner' | 'Deal' | 'Contact' | 'Resource';
    targetEntityId: string;
    details: string;
}

export interface RevenueForecast {
    quarter: string; // e.g., 'Q1 2024'
    expectedRevenue: number;
    actualRevenue?: number;
    variance?: number;
}

export interface AIInsight {
    id: string;
    type: 'Risk' | 'Performance' | 'Recommendation' | 'Content Suggestion';
    summary: string;
    details: string;
    dateGenerated: string; // ISO date string
    relatedPartnerId?: string;
    confidenceScore?: number; // 0-1
}