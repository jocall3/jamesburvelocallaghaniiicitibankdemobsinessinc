```typescript
import { format, addDays, subDays } from 'date-fns';
import type {
    SalesDealExtended,
    SalesContact,
    ActivityLogEntry,
    SalesTeamMember,
    Partner,
    PartnerDeal,
    PartnerContact,
    MarketingResource,
    TrainingModule,
    Notification,
    OnboardingStep,
    AuditLogEntry,
    RevenueForecast,
    AIInsight,
    PartnerContactInfo,
    PartnerPerformanceMetrics
} from '../types'; // Assuming a central types file, e.g., src/types/index.ts

// --- Utility Functions ---

/**
 * Generates a universally unique identifier.
 * @returns {string} A UUID string.
 */
export const generateUUID = (): string => {
    // @ts-ignore
    return ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g, c =>
      (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
    );
};


/**
 * Generates a random date within a given range.
 * @param {Date} start - The start date of the range.
 * @param {Date} end - The end date of the range.
 * @returns {Date} A random date.
 */
const generateRandomDate = (start: Date, end: Date): Date => {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};


// --- Constants for Data Generation ---

export const MOCK_SALES_TEAM: SalesTeamMember[] = [
    { id: 'usr-001', name: 'Alice Johnson', email: 'alice@example.com', role: 'Account Executive', avatarUrl: 'https://i.pravatar.cc/150?img=1' },
    { id: 'usr-002', name: 'Bob Smith', email: 'bob@example.com', role: 'Account Executive', avatarUrl: 'https://i.pravatar.cc/150?img=2' },
    { id: 'usr-003', name: 'Charlie Brown', email: 'charlie@example.com', role: 'Sales Manager', avatarUrl: 'https://i.pravatar.cc/150?img=3' },
    { id: 'usr-004', name: 'Diana Prince', email: 'diana@example.com', role: 'Account Executive', avatarUrl: 'https://i.pravatar.cc/150?img=4' },
];

const MOCK_COMPANIES = [
    'Tech Innovators Inc.', 'Global Solutions Co.', 'Pioneer Analytics', 'Quantum Leap Ltd.', 'Nexus Systems',
    'Apex Technologies', 'Bright Future Corp.', 'Dynamic Ventures', 'Elite Innovations', 'Fusion Dynamics',
    'Grand Scale Enterprises', 'Horizon Group', 'Infinite Edge', 'Junction Point', 'Keystone Labs',
    'Luminous Logic', 'Momentum Labs', 'Nova Solutions', 'Optimal Outcomes', 'Prime Innovations'
];

const MOCK_INDUSTRIES = [
    'Technology', 'Healthcare', 'Finance', 'Manufacturing', 'Retail', 'Education', 'Logistics', 'Energy', 'Automotive', 'Fintech', 'Consulting'
];

const MOCK_PRODUCTS_SERVICES = [
    'Cloud Hosting', 'Custom Software Development', 'Data Analytics Platform', 'Cybersecurity Suite',
    'IT Consulting', 'Managed Services', 'Enterprise AI', 'Digital Marketing Package', 'Hardware Integration',
    'Product A', 'Product B', 'Service X', 'Service Y', 'Solution Z'
];

const MOCK_LEAD_SOURCES = [
    'Website', 'Referral', 'Cold Call', 'Event', 'Partner', 'Social Media', 'Webinar', 'Advertisement'
];

const MOCK_LOSS_REASONS = [
    'Budget Constraints', 'Competitor Won', 'No Decision', 'Lack of Features', 'Poor Fit', 'Timing Issues'
];

const MOCK_COUNTRIES = ['USA', 'Canada', 'UK', 'Germany', 'Australia', 'India', 'Japan'];


// --- Sales Deal Mock Data Generation ---

/**
 * Generates mock activity log entries for a given deal.
 * @param {string} dealId - The ID of the deal.
 * @param {string} createdBy - The name of the user who created the activities.
 * @param {Date} createdAt - The creation date of the deal to base activity timestamps on.
 * @returns {ActivityLogEntry[]} An array of mock activities.
 */
export const generateMockActivity = (dealId: string, createdBy: string, createdAt: Date): ActivityLogEntry[] => {
    const activities: ActivityLogEntry[] = [];
    const numActivities = Math.floor(Math.random() * 5) + 1; // 1 to 5 activities
    for (let i = 0; i < numActivities; i++) {
        const typeOptions: ActivityLogEntry['type'][] = ['call', 'email', 'meeting', 'note', 'task'];
        const type = typeOptions[Math.floor(Math.random() * typeOptions.length)];
        const timestamp = generateRandomDate(createdAt, addDays(createdAt, 30 * i)); // Spaced out activities

        let description = '';
        switch (type) {
            case 'call': description = `Called client to discuss next steps.`; break;
            case 'email': description = `Sent follow-up email with proposal summary.`; break;
            case 'meeting': description = `Had a discovery meeting with key stakeholders.`; break;
            case 'note': description = `Client expressed interest in feature X.`; break;
            case 'task': description = `Prepare revised proposal for review.`; break;
        }

        activities.push({
            id: `act-${dealId}-${i}-${generateUUID()}`,
            type,
            description,
            timestamp,
            createdBy,
            dueDate: type === 'task' ? addDays(timestamp, Math.floor(Math.random() * 7)) : undefined,
            isCompleted: type === 'task' ? Math.random() > 0.5 : undefined,
        });
    }
    return activities.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
};

/**
 * Generates a single realistic mock SalesDealExtended object.
 * @param {number} index - Index to help generate unique IDs.
 * @returns {SalesDealExtended} A mock sales deal.
 */
export const generateMockSalesDeal = (index: number): SalesDealExtended => {
    const id = `deal-${index + 1}-${generateUUID()}`;
    const company = MOCK_COMPANIES[index % MOCK_COMPANIES.length];
    const name = `Project ${company} - ${MOCK_PRODUCTS_SERVICES[Math.floor(Math.random() * MOCK_PRODUCTS_SERVICES.length)]}`;
    const value = Math.floor(Math.random() * (250000 - 5000) + 5000); // $5k - $250k
    const stages: SalesDealExtended['stage'][] = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];

    const owner = MOCK_SALES_TEAM[Math.floor(Math.random() * MOCK_SALES_TEAM.length)];
    const createdAt = generateRandomDate(subDays(new Date(), 365), subDays(new Date(), 30));
    const expectedCloseDate = generateRandomDate(addDays(createdAt, 30), addDays(createdAt, 180));

    let stage: SalesDealExtended['stage'] = stages[Math.floor(Math.random() * stages.length)];
    let status: SalesDealExtended['status'] = 'Open';
    let lossReason: string | undefined;

    if (stage === 'Closed Won') {
        status = 'Closed Won';
    } else if (stage === 'Closed Lost') {
        status = 'Closed Lost';
        lossReason = MOCK_LOSS_REASONS[Math.floor(Math.random() * MOCK_LOSS_REASONS.length)];
    } else {
        const openStages: SalesDealExtended['stage'][] = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation'];
        stage = openStages[Math.floor(Math.random() * openStages.length)];
    }

    const productsServices = Array.from({ length: Math.floor(Math.random() * 3) + 1 }, () =>
        MOCK_PRODUCTS_SERVICES[Math.floor(Math.random() * MOCK_PRODUCTS_SERVICES.length)]
    ).filter((v, i, a) => a.indexOf(v) === i); // Unique products

    const contacts: SalesContact[] = [
        {
            id: `con-${id}-1`,
            name: `${owner.name.split(' ')[0]} Contact`,
            email: `contact${index}@${company.toLowerCase().replace(/[\s.]/g, '')}.com`,
            phone: `+1-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
            title: Math.random() > 0.5 ? 'CTO' : 'Head of Procurement',
            company: company
        }
    ];

    const activityLog = generateMockActivity(id, owner.name, createdAt);

    return {
        id,
        name,
        value,
        stage,
        status,
        company,
        industry: MOCK_INDUSTRIES[Math.floor(Math.random() * MOCK_INDUSTRIES.length)],
        ownerId: owner.id,
        createdAt,
        expectedCloseDate,
        leadSource: MOCK_LEAD_SOURCES[Math.floor(Math.random() * MOCK_LEAD_SOURCES.length)],
        productsServices,
        contacts,
        activityLog,
        lossReason,
        probability: stage === 'Closed Won' ? 100 : (stage === 'Closed Lost' ? 0 : Math.floor(Math.random() * 90) + 10),
        nextSteps: Math.random() > 0.3 ? `Follow up on proposal by ${format(addDays(new Date(), Math.floor(Math.random() * 7)), 'MMM dd')}` : undefined,
        aiProbability: Math.random() > 0.5 ? Math.floor(Math.random() * 95) + 5 : undefined,
        aiRiskAssessment: Math.random() > 0.6 ? (Math.random() > 0.5 ? 'High' : 'Medium') : 'Low',
        aiSuggestedActions: Math.random() > 0.4 ? ['Schedule demo of new feature', 'Send case study relevant to industry'] : undefined,
        forecastCategory: Math.floor(Math.random() * 5) + 1, // 1 to 5
    };
};

// --- Partner Hub Mock Data Generation ---

/**
 * Generates a single mock Partner object.
 * @param {number} id - The numeric ID for the partner.
 * @returns {Partner} A mock partner object.
 */
export const generateMockPartner = (id: number): Partner => {
    const tiers: Partner['tier'][] = ['Platinum', 'Gold', 'Silver', 'Bronze'];
    const statuses: Partner['status'][] = ['Active', 'Pending Review', 'Onboarding', 'Inactive'];
    const onboardingStatuses: Partner['onboardingStatus'][] = ['Not Started', 'In Progress', 'Completed', 'Delayed'];

    const joinDate = new Date(Date.now() - Math.random() * 365 * 2 * 24 * 60 * 60 * 1000);
    const lastActivity = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
    const name = `Partner Co. ${id}`;
    const country = MOCK_COUNTRIES[Math.floor(Math.random() * MOCK_COUNTRIES.length)];
    const primaryIndustry = MOCK_INDUSTRIES[Math.floor(Math.random() * MOCK_INDUSTRIES.length)];
    const secondaryIndustry = MOCK_INDUSTRIES.filter(i => i !== primaryIndustry)[Math.floor(Math.random() * (MOCK_INDUSTRIES.length - 1))];

    return {
        id: `p-${id}`,
        name: name,
        tier: tiers[Math.floor(Math.random() * tiers.length)],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        revenueGenerated: Math.floor(Math.random() * 500000) + 50000,
        onboardingStatus: onboardingStatuses[Math.floor(Math.random() * onboardingStatuses.length)],
        joinDate: joinDate.toISOString(),
        lastActivity: lastActivity.toISOString(),
        contactInfo: {
            mainContactName: `John Doe ${id}`,
            mainContactEmail: `john.doe.${id}@partnerco.com`,
            mainContactPhone: `+1-555-${String(1000 + id).padStart(4, '0')}`,
            headquartersAddress: `${id} Main St, City, State, 12345`,
            country: country,
        },
        description: `Leading ${primaryIndustry} solutions provider.`,
        performanceMetrics: {
            dealsClosed: Math.floor(Math.random() * 20),
            leadsGenerated: Math.floor(Math.random() * 100),
            conversionRate: parseFloat((Math.random() * 0.3 + 0.05).toFixed(2)),
            customerSatisfaction: Math.floor(Math.random() * 5) + 1,
            trainingCompletion: Math.floor(Math.random() * 100),
        },
        marketingBudget: Math.floor(Math.random() * 50000) + 5000,
        supportTickets: Math.floor(Math.random() * 50),
        geography: country,
        industryFocus: [primaryIndustry, secondaryIndustry],
        website: `https://www.${name.replace(/\s/g, '').toLowerCase()}.com`,
        complianceScore: Math.floor(Math.random() * 30) + 70,
        riskAssessmentScore: Math.floor(Math.random() * 40) + 60,
        notes: `Initial assessment completed. Potential for growth.`,
        logoUrl: `https://via.placeholder.com/40x40?text=P${id}`
    };
};

/**
 * Generates a mock PartnerDeal object.
 * @param {string} partnerId - The ID of the partner this deal belongs to.
 * @param {number} id - The numeric ID for the deal.
 * @returns {PartnerDeal} A mock partner deal object.
 */
export const generateMockPartnerDeal = (partnerId: string, id: number): PartnerDeal => {
    const stages: PartnerDeal['stage'][] = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];
    const priorities: PartnerDeal['priority'][] = ['High', 'Medium', 'Low'];
    const closeDate = new Date(Date.now() + Math.random() * 90 * 24 * 60 * 60 * 1000);
    const lastUpdate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);

    return {
        id: `d-${partnerId}-${id}`,
        partnerId: partnerId,
        dealName: `Project Alpha ${id} with ${partnerId}`,
        value: Math.floor(Math.random() * 100000) + 10000,
        stage: stages[Math.floor(Math.random() * stages.length)],
        closeDate: closeDate.toISOString(),
        description: `Detailed discussion for a key client.`,
        expectedRevenueShare: parseFloat((Math.random() * 0.2 + 0.05).toFixed(2)),
        dealOwner: `Sales Rep ${Math.floor(Math.random() * 5) + 1}`,
        lastUpdate: lastUpdate.toISOString(),
        priority: priorities[Math.floor(Math.random() * priorities.length)],
        productsInvolved: [MOCK_PRODUCTS_SERVICES[Math.floor(Math.random() * MOCK_PRODUCTS_SERVICES.length)]],
    };
};

/**
 * Generates a mock PartnerContact object.
 * @param {string} partnerId - The ID of the partner this contact belongs to.
 * @param {number} id - The numeric ID for the contact.
 * @returns {PartnerContact} A mock partner contact object.
 */
export const generateMockPartnerContact = (partnerId: string, id: number): PartnerContact => {
    const roles = ['CEO', 'CTO', 'Sales Manager', 'Marketing Lead', 'Project Manager'];
    const lastContact = new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000);
    return {
        id: `c-${partnerId}-${id}`,
        partnerId: partnerId,
        name: `Contact Person ${id} - ${partnerId}`,
        email: `contact.${id}@${partnerId.replace('p-', 'partner').toLowerCase()}.com`,
        phone: `+1-555-${String(2000 + id).padStart(4, '0')}`,
        role: roles[Math.floor(Math.random() * roles.length)],
        lastContactDate: lastContact.toISOString(),
        notes: `Key decision maker for technical integrations.`,
    };
};

/**
 * Generates a mock MarketingResource object.
 * @param {number} id - The numeric ID for the resource.
 * @returns {MarketingResource} A mock marketing resource object.
 */
export const generateMockMarketingResource = (id: number): MarketingResource => {
    const types: MarketingResource['type'][] = ['Brochure', 'Case Study', 'Whitepaper', 'Presentation', 'Image Pack', 'Video'];
    const categories: MarketingResource['category'][] = ['Product A', 'Product B', 'General Marketing', 'Brand Guidelines'];
    const uploadDate = new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000);

    return {
        id: `res-${id}`,
        title: `Marketing Guide: ${types[id % types.length]}`,
        type: types[id % types.length],
        category: categories[id % categories.length],
        url: `https://example.com/resources/resource-${id}.pdf`,
        uploadDate: uploadDate.toISOString(),
        version: `1.${Math.floor(Math.random() * 5)}`,
        description: `Comprehensive guide for partners.`,
    };
};

/**
 * Generates a mock TrainingModule object.
 * @param {number} id - The numeric ID for the module.
 * @returns {TrainingModule} A mock training module object.
 */
export const generateMockTrainingModule = (id: number): TrainingModule => {
    const categories: TrainingModule['category'][] = ['Sales', 'Technical', 'Product', 'Compliance'];
    const statuses: TrainingModule['completionStatus'][] = ['Not Started', 'In Progress', 'Completed'];
    const dueDate = Math.random() > 0.5 ? new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString() : undefined;

    return {
        id: `train-${id}`,
        title: `Partner Training: ${categories[id % categories.length]} Fundamentals`,
        category: categories[id % categories.length],
        url: `https://example.com/training/module-${id}`,
        durationMinutes: Math.floor(Math.random() * 90) + 30,
        completionStatus: statuses[Math.floor(Math.random() * statuses.length)],
        dueDate: dueDate,
        description: `Essential training module for new partners.`,
    };
};

/**
 * Generates a mock Notification object.
 * @param {number} id - The numeric ID for the notification.
 * @param {string} [partnerId] - Optional partner ID to associate the notification with.
 * @param {string} [partnerName] - Optional partner name for the message.
 * @returns {Notification} A mock notification object.
 */
export const generateMockNotification = (id: number, partnerId?: string, partnerName?: string): Notification => {
    const types: Notification['type'][] = ['Alert', 'Update', 'Info', 'Reminder'];
    const priorities: Notification['priority'][] = ['High', 'Medium', 'Low'];
    const messageTemplates = [
        "New deal registered for review with {partnerName}.",
        "Partner {partnerName} has completed onboarding.",
        "System update: New AI features available.",
        "Reminder: Q3 performance review for {partnerName} is due.",
        "Compliance alert for {partnerName}: Missing updated policy.",
    ];
    const date = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000);

    let msg = messageTemplates[Math.floor(Math.random() * messageTemplates.length)];
    msg = msg.replace(/{partnerName}/g, partnerName || 'a partner');

    return {
        id: `notif-${id}`,
        type: types[Math.floor(Math.random() * types.length)],
        message: msg,
        date: date.toISOString(),
        read: Math.random() > 0.5,
        targetPartnerId: partnerId,
        priority: priorities[Math.floor(Math.random() * priorities.length)],
        actionLink: Math.random() > 0.7 ? `/partner-hub/${partnerId}/deals` : undefined,
    };
};

/**
 * Generates a mock OnboardingStep object.
 * @param {number} id - The numeric ID for the step.
 * @returns {OnboardingStep} A mock onboarding step object.
 */
export const generateMockOnboardingStep = (id: number): OnboardingStep => {
    const titles = ['Contract Signing', 'Document Submission', 'System Access Setup', 'Initial Training'];
    const statuses: OnboardingStep['status'][] = ['Pending', 'In Progress', 'Completed', 'Skipped'];
    const dueDate = Math.random() > 0.5 ? new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString() : undefined;

    return {
        id: `onboard-${id}`,
        title: titles[id % titles.length],
        description: `Step ${id + 1} in the partner onboarding process.`,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        dueDate: dueDate,
        assignedTo: 'Admin',
        documentsRequired: ['NDA', 'W-9'],
    };
};

/**
 * Generates a mock AIInsight object.
 * @param {number} id - The numeric ID for the insight.
 * @param {string} partnerId - The ID of the partner this insight relates to.
 * @returns {AIInsight} A mock AI insight object.
 */
export const generateMockAIInsight = (id: number, partnerId: string): AIInsight => {
    const types: AIInsight['type'][] = ['Risk', 'Performance', 'Recommendation', 'Content Suggestion'];
    const summaries = [
        `Risk analysis suggests moderate reputational risk.`,
        `Performance shows strong growth in Product A sales.`,
        `Recommended training modules: Advanced Product B.`,
        `Content suggestion: localized case study for the German market.`,
    ];
    const date = new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000);

    return {
        id: `ai-${id}`,
        type: types[Math.floor(Math.random() * types.length)],
        summary: summaries[Math.floor(Math.random() * summaries.length)],
        details: 'AI analysis details go here, providing more context and data points for the summary.',
        dateGenerated: date.toISOString(),
        relatedPartnerId: partnerId,
        confidenceScore: parseFloat((Math.random() * 0.3 + 0.7).toFixed(2)),
    };
};

/**
 * Generates a mock AuditLogEntry object.
 * @param {number} id - The numeric ID for the log entry.
 * @returns {AuditLogEntry} A mock audit log entry.
 */
export const generateMockAuditLog = (id: number): AuditLogEntry => {
    const users = ['admin@example.com', 'manager@example.com'];
    const actions = ['created', 'updated', 'deleted', 'reviewed'];
    const targets: AuditLogEntry['targetEntity'][] = ['Partner', 'Deal', 'Contact', 'Resource'];
    const timestamp = new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000);

    const targetType = targets[Math.floor(Math.random() * targets.length)];
    const targetId = `id-${Math.floor(Math.random() * 1000)}`;

    return {
        id: `audit-${id}`,
        timestamp: timestamp.toISOString(),
        userId: users[Math.floor(Math.random() * users.length)],
        action: actions[Math.floor(Math.random() * actions.length)],
        targetEntity: targetType,
        targetEntityId: targetId,
        details: `${targetType} ${targetId} was ${actions[Math.floor(Math.random() * actions.length)]}.`,
    };
};


// --- Data Array Generation & Export ---

export const MOCK_SALES_DEALS: SalesDealExtended[] = Array.from({ length: 200 }, (_, i) => generateMockSalesDeal(i));

const NUM_PARTNERS = 50;
export const MOCK_PARTNERS: Partner[] = Array.from({ length: NUM_PARTNERS }, (_, i) => generateMockPartner(i + 1));

export const MOCK_PARTNER_DEALS: PartnerDeal[] = MOCK_PARTNERS.flatMap(partner =>
    Array.from({ length: Math.floor(Math.random() * 10) + 1 }, (_, i) => generateMockPartnerDeal(partner.id, i + 1))
);

export const MOCK_PARTNER_CONTACTS: PartnerContact[] = MOCK_PARTNERS.flatMap(partner =>
    Array.from({ length: Math.floor(Math.random() * 5) + 1 }, (_, i) => generateMockPartnerContact(partner.id, i + 1))
);

export const MOCK_RESOURCES: MarketingResource[] = Array.from({ length: 30 }, (_, i) => generateMockMarketingResource(i + 1));

export const MOCK_TRAINING_MODULES: TrainingModule[] = Array.from({ length: 20 }, (_, i) => generateMockTrainingModule(i + 1));

export const MOCK_NOTIFICATIONS: Notification[] = Array.from({ length: 50 }, (_, i) => {
    const randomPartner = Math.random() > 0.3 ? MOCK_PARTNERS[Math.floor(Math.random() * NUM_PARTNERS)] : undefined;
    return generateMockNotification(i + 1, randomPartner?.id, randomPartner?.name);
});

export const MOCK_ONBOARDING_STEPS: OnboardingStep[] = Array.from({ length: 6 }, (_, i) => generateMockOnboardingStep(i + 1));

export const MOCK_AI_INSIGHTS: AIInsight[] = MOCK_PARTNERS.flatMap(partner =>
    Array.from({ length: Math.floor(Math.random() * 3) + 1 }, (_, i) => generateMockAIInsight(i + 1, partner.id))
);

export const MOCK_AUDIT_LOGS: AuditLogEntry[] = Array.from({ length: 200 }, (_, i) => generateMockAuditLog(i + 1));

export const MOCK_REVENUE_FORECASTS: RevenueForecast[] = [
    { quarter: 'Q1 2024', expectedRevenue: 1200000, actualRevenue: 1150000, variance: -50000 },
    { quarter: 'Q2 2024', expectedRevenue: 1300000, actualRevenue: 1350000, variance: 50000 },
    { quarter: 'Q3 2024', expectedRevenue: 1400000 },
    { quarter: 'Q4 2024', expectedRevenue: 1500000 },
];
```