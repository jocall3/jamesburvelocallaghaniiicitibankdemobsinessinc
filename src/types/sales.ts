import type { SalesDeal } from './index'; // Assuming a base type exists in the parent types folder

/**
 * @typedef {Object} SalesContact
 * @property {string} id - Unique identifier for the contact.
 * @property {string} name - Full name of the contact.
 * @property {string} email - Email address of the contact.
 * @property {string} phone - Phone number of the contact.
 * @property {string} title - Job title of the contact.
 * @property {string} company - Company the contact belongs to.
 */
export type SalesContact = {
    id: string;
    name: string;
    email: string;
    phone: string;
    title: string;
    company: string;
};

/**
 * @typedef {Object} ActivityLogEntry
 * @property {string} id - Unique identifier for the activity.
 * @property {'call' | 'email' | 'meeting' | 'note' | 'task' | 'stage_change'} type - Type of activity.
 * @property {string} description - Detailed description of the activity.
 * @property {Date} timestamp - When the activity occurred.
 * @property {string} createdBy - User who logged the activity.
 * @property {Date} [dueDate] - Optional due date for tasks.
 * @property {boolean} [isCompleted] - Optional completion status for tasks.
 */
export type ActivityLogEntry = {
    id: string;
    type: 'call' | 'email' | 'meeting' | 'note' | 'task' | 'stage_change';
    description: string;
    timestamp: Date;
    createdBy: string;
    dueDate?: Date;
    isCompleted?: boolean;
};

/**
 * @typedef {Object} SalesDealExtended - An extended SalesDeal type with more details.
 * Extends the base SalesDeal with comprehensive information for the sales dashboard.
 */
export type SalesDealExtended = SalesDeal & {
    company: string;
    industry: string;
    ownerId: string;
    createdAt: Date;
    expectedCloseDate: Date;
    leadSource: string;
    productsServices: string[];
    contacts: SalesContact[];
    activityLog: ActivityLogEntry[];
    lossReason?: string;
    probability?: number;
    nextSteps?: string;
    aiProbability?: number | null;
    aiRiskAssessment?: 'Low' | 'Medium' | 'High';
    aiSuggestedActions?: string[];
    forecastCategory?: number; // e.g., 1-5 for Commit, Best Case, Pipeline
};

/**
 * @typedef {Object} SalesTeamMember
 * @property {string} id - Unique ID of the team member.
 * @property {string} name - Full name of the team member.
 * @property {string} email - Email of the team member.
 * @property {string} role - Role within the sales team (e.g., 'Account Executive', 'Sales Manager').
 * @property {string} avatarUrl - URL to their avatar image.
 */
export type SalesTeamMember = {
    id: string;
    name: string;
    email: string;
    role: string;
    avatarUrl: string;
};

/**
 * @typedef {Object} DashboardSettings
 * @property {boolean} showAiInsights - Whether to show AI insights by default.
 * @property {'table' | 'cards'} defaultView - Default view for deals.
 * @property {number} itemsPerPage - Number of deals to show per page.
 * @property {string[]} visibleColumns - Which columns are visible in the table view.
 */
export type DashboardSettings = {
    showAiInsights: boolean;
    defaultView: 'table' | 'cards';
    itemsPerPage: number;
    visibleColumns: string[];
};


// --- New Types for SalesPlaybook and Automation ---

/**
 * @typedef {Object} PlaybookStep
 * @description A single step within a sales playbook stage.
 */
export type PlaybookStep = {
    id: string;
    title: string;
    description: string;
    type: 'task' | 'email_template' | 'content_recommendation' | 'meeting_agenda' | 'checklist';
    content: string; // e.g., template ID, content URL, or markdown text
    defaultDueDateDays?: number; // e.g., due 3 days after stage entry
};

/**
 * @typedef {Object} PlaybookStage
 * @description A collection of steps for a specific sales stage.
 */
export type PlaybookStage = {
    stageName: SalesDeal['stage'];
    steps: PlaybookStep[];
};

/**
 * @typedef {Object} SalesPlaybook
 * @description A structured set of actions and content for guiding sales reps through the sales process.
 */
export type SalesPlaybook = {
    id: string;
    name: string;
    description: string;
    isActive: boolean;
    // Defines criteria for when this playbook should apply
    criteria: Array<{
        field: keyof SalesDealExtended;
        operator: 'equals' | 'contains' | 'greater_than';
        value: any;
    }>;
    stages: PlaybookStage[];
};


/**
 * @typedef {Object} RuleTrigger
 * @description The event that initiates an automation rule check.
 */
export type RuleTrigger = {
    type: 'deal_created' | 'deal_stage_changed' | 'deal_field_updated' | 'deal_stagnant';
    // Optional parameters for specific triggers
    params?: {
        field?: keyof SalesDealExtended;
        toValue?: any;
        fromValue?: any;
        days?: number; // For 'deal_stagnant'
    };
};

/**
 * @typedef {Object} RuleCondition
 * @description A condition that must be met for an automation rule's actions to fire.
 */
export type RuleCondition = {
    field: keyof SalesDealExtended;
    operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'is_empty' | 'is_not_empty';
    value: any;
};

/**
 * @typedef {Object} RuleAction
 * @description The action to be performed when an automation rule's trigger and conditions are met.
 */
export type RuleAction = {
    type: 'send_email' | 'create_task' | 'update_field' | 'send_notification' | 'assign_playbook';
    // Parameters for the action
    params: {
        templateId?: string;
        recipient?: 'deal_owner' | 'deal_contact' | string; // email address
        taskDescription?: string;
        assignee?: 'deal_owner' | string; // user ID
        dueDateDays?: number;
        fieldToUpdate?: keyof SalesDealExtended;
        newValue?: any;
        notificationMessage?: string;
        playbookId?: string;
    };
};

/**
 * @typedef {Object} AutomationRule
 * @description Defines a rule to automate sales processes.
 */
export type AutomationRule = {
    id: string;
    name: string;
    description: string;
    isActive: boolean;
    trigger: RuleTrigger;
    conditions: RuleCondition[]; // All conditions must be met (AND logic)
    actions: RuleAction[];
};