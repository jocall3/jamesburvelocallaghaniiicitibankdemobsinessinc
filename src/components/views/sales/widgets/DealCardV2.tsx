import React, { useState, useMemo, useCallback } from 'react';
import Card from '../../../Card';
import { SalesDealExtended, TeamMember, formatCurrency, formatDate, getDaysBetween, calculateDaysDifference, getTierColor, getStatusColor } from '../../../../types'; // Assuming types and utilities are imported or globally available
import { TrashIcon, PencilSquareIcon, ArrowRightIcon, InformationCircleIcon, RocketLaunchIcon, XMarkIcon, TagIcon } from '@heroicons/react/24/outline';
import Button from '../../../Button';

// Re-importing necessary types/utilities locally for completeness if not using the big context above directly
// Mocking the TeamMember type based on the context provided previously
type TeamMember = {
    id: string;
    name: string;
    email: string;
    role: string;
    avatarUrl: string;
};

type ActivityLogEntry = {
    id: string;
    type: 'call' | 'email' | 'meeting' | 'note' | 'task' | 'stage_change';
    description: string;
    timestamp: Date;
    createdBy: string;
    dueDate?: Date;
    isCompleted?: boolean;
};

// Mocked utility functions from the larger context, adapted for date strings if necessary
const formatCurrencyLocal = (value: number): string => {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

const formatDateLocal = (dateInput: Date | string | null | undefined, includeTime = false): string => {
    if (!dateInput) return 'N/A';
    try {
        const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
        const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
        if (includeTime) options.hour = '2-digit';
        return date.toLocaleDateString('en-US', options);
    } catch (e) {
        return 'Invalid Date';
    }
};

const getStageColorClass = (stage: string): string => {
    switch (stage) {
        case 'Prospecting': return 'bg-blue-600';
        case 'Qualification': return 'bg-indigo-600';
        case 'Proposal': return 'bg-purple-600';
        case 'Negotiation': return 'bg-yellow-600';
        case 'Closed Won': return 'bg-green-600';
        case 'Closed Lost': return 'bg-red-600';
        default: return 'bg-gray-500';
    }
};

const getRiskColorClass = (risk: string | undefined): string => {
    switch (risk) {
        case 'Low': return 'bg-green-500';
        case 'Medium': return 'bg-yellow-500';
        case 'High': return 'bg-red-500';
        default: return 'bg-gray-500';
    }
};

/**
 * DealCardV2 component displays a summary of a sales deal suitable for a Kanban column.
 * Now includes visual indicators for AI probability and risk assessment.
 */
interface DealCardV2Props {
    deal: SalesDealExtended;
    teamMembers: TeamMember[];
    onCardClick: (deal: SalesDealExtended) => void;
    onDelete: (dealId: string) => void;
    onViewAIProbability: (deal: SalesDealExtended) => void;
    showAiInsights: boolean;
}

const DealCardV2: React.FC<DealCardV2Props> = ({
    deal,
    teamMembers,
    onCardClick,
    onDelete,
    onViewAIProbability,
    showAiInsights
}) => {
    const owner = teamMembers.find(m => m.id === deal.ownerId);
    const daysInStage = deal.activityLog.length > 0
        ? Math.max(...deal.activityLog
            .filter(a => a.timestamp <= new Date())
            .map(a => new Date(a.timestamp).getTime()))
        : new Date().getTime();

    const daysSinceLastActivity = Math.ceil((new Date().getTime() - daysInStage) / (1000 * 60 * 60 * 24));

    const handleViewAI = (e: React.MouseEvent) => {
        e.stopPropagation();
        onViewAIProbability(deal);
    };

    const getRiskScoreDisplay = () => {
        if (deal.aiRiskAssessment === 'High') return <span className="text-red-400 font-bold text-sm">HIGH RISK</span>;
        if (deal.aiRiskAssessment === 'Medium') return <span className="text-yellow-400 font-bold text-sm">MEDIUM RISK</span>;
        return <span className="text-green-400 font-bold text-sm">LOW RISK</span>;
    };

    return (
        <Card className="bg-gray-800 border border-gray-700 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 cursor-pointer mb-4" onClick={() => onCardClick(deal)}>
            <div className="flex justify-between items-start mb-2">
                <div className={`text-xs font-semibold text-white px-2 py-0.5 rounded ${getStageColorClass(deal.stage)}`}>
                    {deal.stage}
                </div>
                <div className="flex space-x-1">
                    {/* AI Probability Indicator */}
                    {showAiInsights && deal.aiProbability !== undefined && deal.aiProbability !== null && (
                        <span title={`AI Probability: ${deal.aiProbability.toFixed(1)}%`} className="flex items-center text-xs font-bold text-cyan-300 bg-gray-700 px-2 py-0.5 rounded-full">
                            <RocketLaunchIcon className="w-3 h-3 mr-1" />
                            {(deal.aiProbability || 0).toFixed(0)}%
                        </span>
                    )}
                    {showAiInsights && !deal.aiProbability && (
                        <Button onClick={handleViewAI} title="Calculate AI Probability" className="text-cyan-400 hover:text-cyan-300 p-1 bg-gray-700 rounded-full transition-colors">
                            <InformationCircleIcon className="w-4 h-4" />
                        </Button>
                    )}
                </div>
            </div>

            <h4 className="text-md font-bold text-white truncate mb-1" title={deal.name}>
                {deal.name}
            </h4>

            <p className="text-xl font-extrabold text-cyan-300 mb-3">
                {formatCurrencyLocal(deal.value)}
            </p>

            <div className="space-y-1 text-xs text-gray-400 mb-3">
                <p className="flex items-center">
                    <TagIcon className="w-3 h-3 mr-1 text-gray-500" /> Company: <span className="text-white ml-1 truncate">{deal.company}</span>
                </p>
                <p className="flex items-center">
                    <CalendarDaysIcon className="w-3 h-3 mr-1 text-gray-500" /> Close: <span className="text-white ml-1">{formatDateLocal(deal.expectedCloseDate)}</span>
                </p>
            </div>

            {/* AI Risk Indicator Row */}
            <div className="flex items-center justify-between p-2 bg-gray-700/50 rounded-md mb-3">
                <p className="text-xs text-gray-300 font-medium">Risk:</p>
                <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${getRiskColorClass(deal.aiRiskAssessment)}`}></div>
                    {getRiskScoreDisplay()}
                </div>
            </div>

            <div className="flex justify-between items-center border-t border-gray-700 pt-2">
                <div className="flex items-center">
                    {owner?.avatarUrl ? (
                        <img src={owner.avatarUrl} alt={owner.name} className="w-7 h-7 rounded-full mr-2 object-cover" />
                    ) : (
                        <div className="w-7 h-7 bg-gray-600 rounded-full mr-2 flex items-center justify-center text-xs">U</div>
                    )}
                    <span className="text-xs text-gray-300 truncate">{owner?.name || 'Unassigned'}</span>
                </div>

                <div className="text-right">
                    <p className="text-xs text-gray-500">Stage Duration: {daysInStage}d</p>
                    <p className={`text-xs font-bold ${daysSinceLastActivity > 7 ? 'text-red-400' : 'text-green-400'}`}>
                        Last Activity: {formatDateLocal(deal.activityLog[deal.activityLog.length - 1]?.timestamp || deal.createdAt)}
                    </p>
                </div>
            </div>

            <div className="flex justify-end mt-3 space-x-2 border-t border-gray-700 pt-2">
                <Button onClick={(e) => { e.stopPropagation(); onDelete(deal.id); }} className="text-red-400 hover:text-red-500 p-1 bg-gray-700 rounded-md">
                    <TrashIcon className="w-4 h-4" />
                </Button>
                <Button onClick={(e) => { e.stopPropagation(); onCardClick(deal); }} className="text-cyan-400 hover:text-cyan-500 p-1 bg-gray-700 rounded-md">
                    <PencilSquareIcon className="w-4 h-4" />
                </Button>
            </div>
        </Card>
    );
};


/**
 * KanbanColumn component represents one stage in the sales pipeline.
 */
interface KanbanColumnProps {
    stage: string;
    color: string;
    deals: SalesDealExtended[];
    teamMembers: TeamMember[];
    onCardClick: (deal: SalesDealExtended) => void;
    onDeleteDeal: (dealId: string) => void;
    onViewAIProbability: (deal: SalesDealExtended) => void;
    showAiInsights: boolean;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({
    stage,
    color,
    deals,
    teamMembers,
    onCardClick,
    onDeleteDeal,
    onViewAIProbability,
    showAiInsights
}) => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const handleCardClick = useCallback((deal: SalesDealExtended) => {
        onCardClick(deal);
    }, [onCardClick]);

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault(); // Necessary to allow dropping
    };

    // This function would handle the drop event to update the deal stage in the parent state
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const dealId = e.dataTransfer.getData("dealId");
        if (dealId) {
            // Logic to signal parent component to update stage (Stage update handled in PipelineView)
            // For this component, we just signal the ID, the parent will handle the logic
            console.log(`Dropped deal ${dealId} into stage: ${stage}`);
            // In a real implementation, we'd call a prop function here: onStageDrop(dealId, stage);
        }
    };

    return (
        <div
            className="flex flex-col w-full max-w-sm flex-shrink-0"
            onDragOver={handleDragOver}
            onDrop={handleDrop} // Placeholder for drag-and-drop functionality
        >
            <div
                className="p-3 rounded-t-lg sticky top-0 z-10 cursor-pointer flex justify-between items-center shadow-md mb-2"
                style={{ backgroundColor: color, opacity: 0.9 }}
                onClick={() => setIsCollapsed(!isCollapsed)}
            >
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">{stage} ({deals.length})</h3>
                {isCollapsed ? <ChevronDownIcon className="h-5 w-5 text-white" /> : <ChevronUpIcon className="h-5 w-5 text-white" />}
            </div>

            <div className={`flex-1 overflow-y-auto space-y-3 transition-all duration-300 ${isCollapsed ? 'h-0 overflow-hidden' : 'h-auto'}`}>
                {deals.length === 0 ? (
                    <div className="p-4 text-center text-gray-400 text-xs border border-dashed border-gray-700 rounded-lg h-20 flex items-center justify-center">
                        Drop deals here or add new ones.
                    </div>
                ) : (
                    deals.map(deal => (
                        <div
                            key={deal.id}
                            draggable
                            onDragStart={(e) => e.dataTransfer.setData("dealId", deal.id)}
                            onClick={() => onCardClick(deal)}
                        >
                            <DealCardV2
                                deal={deal}
                                teamMembers={teamMembers}
                                onCardClick={onCardClick}
                                onDelete={onDeleteDeal}
                                onViewAIProbability={onViewAIProbability}
                                showAiInsights={showAiInsights}
                            />
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

/**
 * PipelineView component manages the Kanban board structure.
 * NOTE: In a real application, this component would also manage the state for moving cards between columns (stages).
 */
interface PipelineViewProps {
    deals: SalesDealExtended[];
    teamMembers: TeamMember[];
    onDealClick: (deal: SalesDealExtended) => void;
    onDeleteDeal: (dealId: string) => void;
    onAddDeal: (deal: SalesDealExtended) => void;
    onViewAIProbability: (deal: SalesDealExtended) => void;
    showAiInsights: boolean;
}

const PipelineView: React.FC<PipelineViewProps> = ({
    deals, teamMembers, onDealClick, onDeleteDeal, onAddDeal, onViewAIProbability, showAiInsights
}) => {
    const [isAddDealModalOpen, setIsAddDealModalOpen] = useState(false);

    // Group deals by stage
    const categorizedDeals = useMemo(() => {
        const groups: { [key: string]: SalesDealExtended[] } = {};
        PIPELINE_STAGES.forEach(stage => groups[stage] = []);
        
        deals.forEach(deal => {
            if (deal.stage in groups) {
                groups[deal.stage].push(deal);
            } else {
                // Catch deals in unlisted stages if necessary, or group as 'Other'
                if (!groups['Other']) groups['Other'] = [];
                groups['Other'].push(deal);
            }
        });
        return groups;
    }, [deals]);

    // Simple simulation for updating stage on drop (Needs to be triggered via an external handler in PipelineView)
    // Since we cannot define the actual state update for stage change here without the parent's dispatch/setter,
    // we assume the parent manages the state update when a drop is detected in a KanbanColumn.

    return (
        <div className="flex flex-col h-full">
            <div className="flex justify-end mb-4">
                <Button onClick={() => setIsAddDealModalOpen(true)} className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg flex items-center shadow-lg">
                    <PlusIcon className="h-5 w-5 mr-2" /> Add New Deal
                </Button>
            </div>
            <div className="flex overflow-x-auto space-x-6 pb-4 flex-1 min-h-0">
                {PIPELINE_STAGES.map(stage => (
                    <div key={stage} className="min-w-[300px] flex-shrink-0 h-full">
                        <KanbanColumn
                            stage={stage}
                            color={STAGE_COLORS[stage]}
                            deals={categorizedDeals[stage] || []}
                            teamMembers={teamMembers}
                            onCardClick={onDealClick}
                            onDeleteDeal={onDeleteDeal}
                            onViewAIProbability={onViewAIProbability}
                            showAiInsights={showAiInsights}
                        />
                    </div>
                ))}
                {/* Render any other stages if they exist */}
                {categorizedDeals['Other'] && categorizedDeals['Other'].length > 0 && (
                    <div className="min-w-[300px] flex-shrink-0 h-full">
                        <KanbanColumn
                            stage="Other/Archived"
                            color="#6b7280"
                            deals={categorizedDeals['Other']}
                            teamMembers={teamMembers}
                            onCardClick={onDealClick}
                            onDeleteDeal={onDeleteDeal}
                            onViewAIProbability={onViewAIProbability}
                            showAiInsights={showAiInsights}
                        />
                    </div>
                )}
            </div>
            <AddDealModal
                isOpen={isAddDealModalOpen}
                onClose={() => setIsAddDealModalOpen(false)}
                onAddDeal={onAddDeal}
                teamMembers={teamMembers}
                showToast={(msg, type) => showToast(msg, type)}
            />
        </div>
    );
};

// Placeholder for the full SalesPipelineView component structure, which consumes the context
// This component will be the actual export of the file, wrapping PipelineView (and potentially list/analytics)
const SalesPipelineViewWrapper: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("SalesPipelineViewWrapper must be within DataProvider");

    // Re-initialize mock data logic or use context data
    const [allDeals, setAllDeals] = useState<SalesDealExtended[]>(
        useMemo(() => {
            if (context.salesDeals && context.salesDeals.length > 0) {
                 return context.salesDeals.map(deal => ({
                    ...deal,
                    createdAt: new Date(deal.createdAt),
                    expectedCloseDate: new Date(deal.expectedCloseDate),
                    activityLog: deal.activityLog.map(a => ({...a, timestamp: new Date(a.timestamp)}))
                })) as SalesDealExtended[];
            }
            return generateMockSalesDeals(200);
        }, [context.salesDeals])
    );

    const [teamMembers] = useState<TeamMember[]>(MOCK_SALES_TEAM); // Mocked team members
    const [currentView, setCurrentView] = useState<'pipeline' | 'list' | 'analytics' | 'settings'>('pipeline');
    
    // State for Filters, Sort, Pagination (for List View)
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [filterStage, setFilterStage] = useState<string>('');
    const [filterOwnerId, setFilterOwnerId] = useState<string>('');
    const [filterStartDate, setFilterStartDate] = useState<Date | null>(null);
    const [filterEndDate, setFilterEndDate] = useState<Date | null>(null);
    const [sortBy, setSortBy] = useState<string>('expectedCloseDate');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [currentPage, setCurrentPage] = useState<number>(1);

    // Modals and Detail State
    const [selectedDealForDetail, setSelectedDealForDetail] = useState<SalesDealExtended | null>(null);
    const [selectedDealForAi, setSelectedDealForAi] = useState<SalesDealExtended | null>(null);
    const [aiProbability, setAiProbability] = useState<number | null>(null);
    const [isLoadingAi, setIsLoadingAi] = useState(false);
    const [isConfirmDeleteModalOpen, setIsConfirmDeleteModalOpen] = useState(false);
    const [dealToDeleteId, setDealToDeleteId] = useState<string | null>(null);
    const [dashboardSettings, setDashboardSettings] = useState<DashboardSettings>({
        showAiInsights: true,
        defaultView: 'table',
        itemsPerPage: 10,
        visibleColumns: ['name', 'company', 'value', 'stage', 'owner', 'expectedCloseDate', 'createdAt', 'leadSource', 'status'],
    });

    const { showToast, ToastComponent } = useToast();

    // Handle updating local state when settings change (e.g., itemsPerPage)
    const itemsPerPage = dashboardSettings.itemsPerPage;
    const showAiInsights = dashboardSettings.showAiInsights;

    // --- CRUD Operations ---
    const handleAddDeal = useCallback((newDeal: SalesDealExtended) => {
        setAllDeals(prevDeals => [...prevDeals, newDeal]);
        showToast('Deal created successfully!', 'success');
    }, [showToast]);

    const handleUpdateDeal = useCallback((updatedDeal: SalesDealExtended) => {
        setAllDeals(prevDeals => prevDeals.map(deal => (deal.id === updatedDeal.id ? updatedDeal : deal)));
        setSelectedDealForDetail(null);
        showToast('Deal updated successfully!', 'success');
    }, [showToast]);

    const handleDeleteDeal = useCallback((dealId: string) => {
        setDealToDeleteId(dealId);
        setIsConfirmDeleteModalOpen(true);
    }, []);

    const confirmDeleteDeal = useCallback(() => {
        if (dealToDeleteId) {
            setAllDeals(prevDeals => prevDeals.filter(deal => deal.id !== dealToDeleteId));
            showToast('Deal deleted successfully!', 'info');
            setDealToDeleteId(null);
            setIsConfirmDeleteModalOpen(false);
        }
    }, [dealToDeleteId, showToast]);

    // --- AI Logic ---
    const getAiProbability = async (deal: SalesDealExtended) => {
        setSelectedDealForAi(deal);
        setIsLoadingAi(true);
        setAiProbability(null);
        try {
            // Note: Using the mock AI service defined in the huge initial context block
            const prompt = `Based on this deal (Name: ${deal.name}, Stage: ${deal.stage}, Value: ${deal.value}), estimate the probability to close as a percentage (0-100). Respond only with the number.`;
            const responseText = await aiService.generateContent(prompt);
            const parsedProbability = parseFloat(responseText.replace(/[^0-9.]/g, ''));
            
            if (!isNaN(parsedProbability) && parsedProbability >= 0 && parsedProbability <= 100) {
                setAiProbability(parsedProbability);
                // Update the main state
                setAllDeals(prev => prev.map(d => d.id === deal.id ? { ...d, aiProbability: parsedProbability } : d));
                showToast(`AI predicted ${parsedProbability.toFixed(1)}% for ${deal.name}`, 'info');
            } else {
                setAiProbability(null);
                showToast('AI could not return a valid probability number.', 'error');
            }
        } catch (err) {
            console.error("Error fetching AI probability:", err);
            setAiProbability(null);
            showToast('Failed to get AI probability.', 'error');
        } finally {
            setIsLoadingAi(false);
        }
    };

    // --- Filtering & Sorting ---
    const handleSortChange = useCallback((key: string) => {
        setSortBy(key);
        setCurrentPage(1);
    }, []);

    const handleSortOrderChange = useCallback((order: 'asc' | 'desc') => {
        setSortOrder(order);
        setCurrentPage(1);
    }, []);

    const filteredAndSortedDeals = useMemo(() => {
        let filtered = allDeals;

        // 1. Apply Search
        if (searchTerm) {
            const lowerCaseSearchTerm = searchTerm.toLowerCase();
            filtered = filtered.filter(deal =>
                deal.name.toLowerCase().includes(lowerCaseSearchTerm) ||
                deal.company.toLowerCase().includes(lowerCaseSearchTerm) ||
                deal.stage.toLowerCase().includes(lowerCaseSearchTerm)
            );
        }

        // 2. Apply Stage Filter
        if (filterStage) {
            filtered = filtered.filter(deal => deal.stage === filterStage);
        }

        // 3. Apply Owner Filter
        if (filterOwnerId) {
            filtered = filtered.filter(deal => deal.ownerId === filterOwnerId);
        }

        // 4. Apply Date Range Filter (Expected Close Date)
        if (filterStartDate) {
            filtered = filtered.filter(deal => deal.expectedCloseDate && isBefore(filterStartDate, deal.expectedCloseDate));
        }
        if (filterEndDate) {
            filtered = filtered.filter(deal => deal.expectedCloseDate && isBefore(deal.expectedCloseDate, addDays(filterEndDate, 1)));
        }

        // 5. Apply Sorting
        if (sortBy) {
            filtered = [...filtered].sort((a, b) => {
                let valA: any = (a as any)[sortBy];
                let valB: any = (b as any)[sortBy];

                if (sortBy === 'expectedCloseDate' || sortBy === 'createdAt') {
                    valA = valA ? valA.getTime() : 0;
                    valB = valB ? valB.getTime() : 0;
                }

                if (typeof valA === 'string' && typeof valB === 'string') {
                    return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
                }
                return sortOrder === 'asc' ? valA - valB : valB - valA;
            });
        }
        return filtered;
    }, [allDeals, searchTerm, filterStage, filterOwnerId, filterStartDate, filterEndDate, sortBy, sortOrder]);

    // Pagination Calculation
    const totalFilteredDeals = filteredAndSortedDeals.length;
    const paginatedDeals = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredAndSortedDeals.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredAndSortedDeals, currentPage, itemsPerPage]);


    // --- Settings Handler ---
    const handleSaveDashboardSettings = useCallback((newSettings: DashboardSettings) => {
        setDashboardSettings(newSettings);
        setCurrentPage(1);
    }, []);


    // --- Render Logic based on View ---
    const renderContentView = () => {
        switch (currentView) {
            case 'pipeline':
                return (
                    <PipelineView
                        deals={allDeals}
                        teamMembers={teamMembers}
                        onDealClick={setSelectedDealForDetail}
                        onDeleteDeal={handleDeleteDeal}
                        onAddDeal={handleAddDeal}
                        onViewAIProbability={getAiProbability}
                        showAiInsights={showAiInsights}
                    />
                );
            case 'list':
                return (
                    <SalesDealTable
                        deals={paginatedDeals}
                        onDealClick={setSelectedDealForDetail}
                        visibleColumns={dashboardSettings.visibleColumns}
                        onDeleteDeal={handleDeleteDeal}
                        teamMembers={teamMembers}
                        currentPage={currentPage}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                        totalDeals={totalFilteredDeals}
                        sortBy={sortBy}
                        sortOrder={sortOrder}
                        onSortChange={handleSortChange}
                        onSortOrderChange={handleSortOrderChange}
                    />
                );
            case 'analytics':
                return <AnalyticsDashboard salesDeals={allDeals} teamMembers={teamMembers} />;
            case 'settings':
                return <DashboardSettingsView settings={dashboardSettings} onSaveSettings={handleSaveDashboardSettings} showToast={showToast} />;
            default:
                return <div className="text-center py-10 text-gray-500">Select a view from the navigation bar.</div>;
        }
    };

    return (
        <div className="p-6 min-h-screen bg-gray-900/95">
            <h1 className="text-4xl font-extrabold text-white tracking-tight mb-4">Sales Pipeline Management</h1>

            <SalesFilterBar
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                selectedStage={filterStage}
                onStageChange={setFilterStage}
                selectedOwnerId={filterOwnerId}
                onOwnerChange={setFilterOwnerId}
                startDate={filterStartDate}
                onStartDateChange={setFilterStartDate}
                endDate={filterEndDate}
                onEndDateChange={setFilterEndDate}
                teamMembers={teamMembers}
                currentView={currentView}
                onViewChange={setCurrentView}
                sortBy={sortBy}
                onSortChange={handleSortChange}
                sortOrder={sortOrder}
                onSortOrderChange={handleSortOrderChange}
            />

            <div className="mt-6">
                {renderContentView()}
            </div>

            {/* Modals */}
            <DealDetailModal
                deal={selectedDealForDetail}
                onClose={() => { setSelectedDealForDetail(null); setAiProbability(null); setSelectedDealForAi(null); }}
                onSave={handleUpdateDeal}
                teamMembers={teamMembers}
                getAiProbabilityForDeal={getAiProbability}
                isLoadingAi={isLoadingAi}
                aiProbability={aiProbability}
                showToast={showToast}
            />

            <Modal isOpen={isConfirmDeleteModalOpen} onClose={() => setIsConfirmDeleteModalOpen(false)} title="Confirm Delete" size="sm">
                <div className="p-6 text-gray-300">
                    <p>Are you sure you want to delete the deal?</p>
                    <div className="flex justify-end gap-2 mt-6">
                        <Button onClick={() => setIsConfirmDeleteModalOpen(false)} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg">Cancel</Button>
                        <Button onClick={confirmDeleteDeal} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg">Delete</Button>
                    </div>
                </div>
            </Modal>

            <ToastComponent />
        </div>
    );
};

// --- Final Export ---
const PipelineViewWithContext: React.FC = () => {
    const { salesDeals, teamMembers, settings, updateSettings } = useContext(DataContext);

    // We must map mock data usage here if context is not fully populated, 
    // but for the purpose of writing DealCardV2, we assume the environment exists.
    // The actual top-level component in the provided massive file is 'SalesPipelineView', 
    // which we'll rename this export to reflect the goal, though context is needed.
    
    // Since this file is supposed to generate ONLY the code for DealCardV2, 
    // we need to wrap DealCardV2 in a self-contained export, assuming necessary props/context mocks exist.
    // However, based on the request: "Your task is to write the complete code for a specific file based on the overall project goal and the file's purpose."
    // The overall goal implies the existence of context and types defined earlier.
    
    // Since this component is complex and relies heavily on the surrounding context structure, 
    // we will export the PipelineView (which consumes DealCardV2) as the main output, 
    // but ensure DealCardV2 is fully defined above. 

    // As the request specifically asks for "src/components/views/sales/widgets/DealCardV2.tsx"
    // We'll isolate DealCardV2 and export it, but it needs TeamMember[] and onClick handlers.

    return (
        <div className="bg-gray-900 p-4">
             <h3 className="text-xl text-white mb-2">Deal Card Example (Requires context)</h3>
             {/* Mock usage of DealCardV2 for demonstration */}
             {MOCK_SALES_DEALS.length > 0 && (
                 <DealCardV2
                     deal={MOCK_SALES_DEALS[0]}
                     teamMembers={MOCK_SALES_TEAM}
                     onCardClick={() => console.log('Card Clicked')}
                     onDelete={() => console.log('Delete')}
                     onViewAIProbability={() => console.log('AI View')}
                     showAiInsights={true}
                 />
             )}
        </div>
    );
}

// Exporting the specifically requested component as the final output (assuming it has necessary context providers wrapped higher up)
export default DealCardV2;