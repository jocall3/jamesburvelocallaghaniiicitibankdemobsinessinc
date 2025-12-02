import React, { useContext, useMemo, useState, useEffect, useCallback } from 'react';
import Card from '../../../Card';
import Modal from '../../../Modal';
import Button from '../../../Button';
import { DataContext } from '../../../../context/DataContext';
import { GoogleGenAI } from "@google/genai";

// Import types, utilities, constants, and shared modal components from SalesPipelineView.tsx
// Assuming SalesPipelineView.tsx is located at src/components/views/sales/SalesPipelineView.tsx
// and this file is at src/components/views/sales/immersive/ImmersivePipelineView.tsx
import {
    SalesDealExtended, SalesTeamMember,
    formatCurrency, formatDate, useToast,
    MOCK_SALES_TEAM, PIPELINE_STAGES, STAGE_COLORS,
    DealDetailModal, AddDealModal,
} from '../SalesPipelineView';

// Heroicons
import {
    PlusIcon, TrashIcon, PencilSquareIcon,
    CurrencyDollarIcon, FunnelIcon, PuzzlePieceIcon, RocketLaunchIcon,
    XMarkIcon, CheckCircleIcon, InformationCircleIcon,
    ClockIcon, UserIcon, CalendarDaysIcon, TagIcon, EnvelopeIcon, ClipboardDocumentCheckIcon
} from '@heroicons/react/24/outline';

interface DealChipProps {
    deal: SalesDealExtended;
    onClick: (deal: SalesDealExtended) => void;
    stageIndex: number;
    totalDealsInStage: number;
    indexInStage: number;
}

const DealChip: React.FC<DealChipProps> = React.memo(({ deal, onClick, stageIndex, totalDealsInStage, indexInStage }) => {
    // Offset for stacking, creating a pseudo-3D spread
    const xOffset = (indexInStage % 2 === 0 ? 1 : -1) * (5 + Math.floor(indexInStage / 2) * 5); // Spread left/right
    const yOffset = (indexInStage) * 5; // Stack vertically
    const zScale = 1 - (indexInStage * 0.02); // Smaller for deals further "back"

    const style = {
        backgroundColor: STAGE_COLORS[deal.stage] || '#60a5fa',
        opacity: 0.95,
        transform: `
            translateX(${xOffset}px)
            translateY(${yOffset}px)
            scale(${zScale})
            translateZ(${indexInStage * 1}px) /* Give a slight z-depth */
        `,
    };

    return (
        <div
            className="absolute rounded-md px-2 py-1 shadow-md cursor-pointer text-white text-xs whitespace-nowrap overflow-hidden transition-all duration-300 ease-out z-10"
            style={style}
            onClick={() => onClick(deal)}
            title={`${deal.name} - ${formatCurrency(deal.value)}`}
        >
            <p className="font-bold truncate max-w-[120px]">{deal.name}</p>
            <p className="text-gray-100 text-[10px]">{formatCurrency(deal.value)}</p>
        </div>
    );
});

interface PipelineStageBlockProps {
    stageName: string;
    deals: SalesDealExtended[];
    onDealClick: (deal: SalesDealExtended) => void;
    stageIndex: number; // 0 for Prospecting, N for Closed Won
    stageColor: string;
    totalValueInStage: number;
    maxStageValue: number; // For scaling visual size
    isActive: boolean;
    onToggleActive: (stage: string) => void;
}

const PipelineStageBlock: React.FC<PipelineStageBlockProps> = React.memo(({
    stageName, deals, onDealClick, stageIndex, stageColor, totalValueInStage, maxStageValue, isActive, onToggleActive
}) => {
    // Base dimensions for the stage block
    const baseWidth = 220;
    const baseHeight = 100;

    // Scale height based on value (logarithmic scale can prevent huge differences)
    const scaleFactor = maxStageValue > 0 ? (Math.log(totalValueInStage + 1) / Math.log(maxStageValue + 1)) : 0;
    const blockHeight = Math.max(baseHeight, baseHeight + (baseHeight * scaleFactor * 1.5)); // Ensure min height, allow up to 2.5x base

    // Calculate position for 2.5D effect
    const zTranslate = -stageIndex * 120; // Deeper into the screen
    const yTranslate = stageIndex * 15;   // Slightly shift down
    const xRotate = -10; // Slight rotation on X axis for perspective

    const containerStyle: React.CSSProperties = {
        transform: `translateY(${yTranslate}px) translateZ(${zTranslate}px) rotateX(${xRotate}deg) ${isActive ? 'scale(1.15)' : 'scale(1)'}`,
        width: `${baseWidth}px`,
        height: `${blockHeight}px`,
        transition: 'all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)', // Smooth animation
    };

    const blockFaceStyle: React.CSSProperties = {
        backgroundColor: stageColor,
        boxShadow: `0 5px 20px rgba(0,0,0,0.4), inset 0 0 15px ${stageColor}80`,
        borderColor: stageColor,
    };

    return (
        <div
            className={`relative flex-shrink-0 mx-6 p-4 border-2 rounded-xl perspective-stage transform-gpu cursor-pointer
                ${isActive ? 'z-20 shadow-cyan-500/50' : 'z-10 opacity-90'}
            `}
            style={{ ...containerStyle, ...blockFaceStyle }}
            onClick={() => onToggleActive(stageName)}
        >
            <div className="absolute inset-0 bg-gradient-to-br from-black/20 to-transparent rounded-xl"></div>
            <h4 className="text-xl font-bold text-white mb-1 relative z-10">{stageName}</h4>
            <p className="text-gray-200 text-sm relative z-10">
                {deals.length} Deals ({formatCurrency(totalValueInStage)})
            </p>

            <div className="absolute inset-x-0 top-1/2 bottom-0 px-2 pb-2 overflow-hidden flex flex-wrap justify-center content-start">
                <div className="relative w-full h-full flex justify-center items-start">
                    {deals.slice(0, isActive ? 15 : 5).map((deal, idx) => ( // Show more deals if active
                        <DealChip
                            key={deal.id}
                            deal={deal}
                            onClick={onDealClick}
                            stageIndex={stageIndex}
                            totalDealsInStage={deals.length}
                            indexInStage={idx}
                        />
                    ))}
                    {deals.length > (isActive ? 15 : 5) && (
                        <div className="absolute bottom-1 right-2 text-white text-xs z-20 bg-gray-900/70 rounded-full px-2 py-0.5">
                            +{deals.length - (isActive ? 15 : 5)} more
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
});


const ImmersivePipelineView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("ImmersivePipelineView must be within DataProvider");

    const initialSalesDeals = useMemo(() => {
        if (context.salesDeals && context.salesDeals.length > 0) {
            return context.salesDeals.map(deal => ({ ...deal, createdAt: new Date(deal.createdAt), expectedCloseDate: new Date(deal.expectedCloseDate) })) as SalesDealExtended[];
        }
        // Fallback mock data if DataContext not fully populated
        return Array.from({ length: 50 }, (_, i) => ({
            id: `deal-${i}-${Math.random().toString(36).substr(2, 9)}`,
            name: `Project Echo ${i + 1}`,
            value: Math.floor(Math.random() * (150000 - 10000) + 10000),
            stage: PIPELINE_STAGES[Math.floor(Math.random() * PIPELINE_STAGES.length)],
            status: Math.random() > 0.8 ? 'Closed Won' : Math.random() > 0.9 ? 'Closed Lost' : 'Open',
            company: `Acme Corp. ${i}`,
            industry: 'Manufacturing',
            ownerId: MOCK_SALES_TEAM[Math.floor(Math.random() * MOCK_SALES_TEAM.length)].id,
            createdAt: new Date(Date.now() - Math.random() * 120 * 24 * 60 * 60 * 1000),
            expectedCloseDate: new Date(Date.now() + Math.random() * 90 * 24 * 60 * 60 * 1000),
            leadSource: ['Website', 'Referral', 'Cold Call'][Math.floor(Math.random() * 3)],
            productsServices: ['ERP System', 'Consulting'],
            contacts: [],
            activityLog: [],
        }));
    }, [context.salesDeals]);

    const [_salesDeals, set_SalesDeals] = useState<SalesDealExtended[]>(initialSalesDeals);
    const { showToast, ToastComponent } = useToast();

    const [selectedDealForDetail, setSelectedDealForDetail] = useState<SalesDealExtended | null>(null);
    const [isAddDealModalOpen, setIsAddDealModalOpen] = useState<boolean>(false);
    const [isConfirmDeleteModalOpen, setIsConfirmDeleteModalOpen] = useState<boolean>(false);
    const [dealToDelete, setDealToDelete] = useState<string | null>(null);

    const [selectedDealForAi, setSelectedDealForAi] = useState<SalesDealExtended | null>(null);
    const [aiProbability, setAiProbability] = useState<number | null>(null);
    const [isLoadingAi, setIsLoadingAi] = useState(false);

    const [activeStage, setActiveStage] = useState<string | null>(null);

    const groupedDealsByStage = useMemo(() => {
        const grouped: { [stage: string]: SalesDealExtended[] } = {};
        PIPELINE_STAGES.forEach(stage => (grouped[stage] = []));
        _salesDeals.forEach(deal => {
            if (grouped[deal.stage]) {
                grouped[deal.stage].push(deal);
            }
        });
        return grouped;
    }, [_salesDeals]);

    const stageMetrics = useMemo(() => {
        let maxStageValue = 0;
        const metrics = PIPELINE_STAGES.map(stage => {
            const dealsInStage = groupedDealsByStage[stage] || [];
            const totalValue = dealsInStage.reduce((sum, deal) => sum + deal.value, 0);
            if (totalValue > maxStageValue) {
                maxStageValue = totalValue;
            }
            return {
                stageName: stage,
                deals: dealsInStage,
                totalValue: totalValue,
                count: dealsInStage.length,
            };
        });
        return { metrics, maxStageValue };
    }, [groupedDealsByStage]);

    const handleAddDeal = useCallback((newDeal: SalesDealExtended) => {
        set_SalesDeals(prevDeals => [...prevDeals, newDeal]);
        showToast('Deal created successfully!', 'success');
    }, [showToast]);

    const handleUpdateDeal = useCallback((updatedDeal: SalesDealExtended) => {
        set_SalesDeals(prevDeals => prevDeals.map(deal => (deal.id === updatedDeal.id ? updatedDeal : deal)));
        setSelectedDealForDetail(null);
        showToast('Deal updated successfully!', 'success');
    }, [showToast]);

    const handleDeleteDeal = useCallback((dealId: string) => {
        setDealToDelete(dealId);
        setIsConfirmDeleteModalOpen(true);
    }, []);

    const confirmDeleteDeal = useCallback(() => {
        if (dealToDelete) {
            set_SalesDeals(prevDeals => prevDeals.filter(deal => deal.id !== dealToDelete));
            showToast('Deal deleted successfully!', 'info');
            setDealToDelete(null);
            setIsConfirmDeleteModalOpen(false);
        }
    }, [dealToDelete, showToast]);

    const getAiProbability = async (deal: SalesDealExtended) => {
        setSelectedDealForAi(deal);
        setIsLoadingAi(true);
        setAiProbability(null);
        try {
            const { GoogleGenAI } = await import('@google/genai');
            const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GOOGLE_GEMINI_API_KEY as string });
            const prompt = `Based on this deal (Name: ${deal.name}, Company: ${deal.company}, Value: $${deal.value}, Stage: ${deal.stage}, Expected Close Date: ${formatDate(deal.expectedCloseDate)}, Lead Source: ${deal.leadSource}), estimate the probability to close as a percentage. Respond with only the number (0-100), no text. If you cannot determine, respond with "N/A".`;
            const model = ai.getGenerativeModel({ model: 'gemini-pro' });
            const result = await model.generateContent(prompt);
            const responseText = result.response.text();
            const parsedProbability = parseFloat(responseText.replace(/[^0-9.]/g, ''));
            if (!isNaN(parsedProbability) && parsedProbability >= 0 && parsedProbability <= 100) {
                setAiProbability(parsedProbability);
                showToast(`AI predicted ${parsedProbability.toFixed(1)}% for ${deal.name}`, 'info');
                set_SalesDeals(prev => prev.map(d => d.id === deal.id ? { ...d, aiProbability: parsedProbability } : d));
            } else {
                setAiProbability(null);
                showToast('AI could not determine probability. Try a different prompt.', 'error');
            }
        } catch (err) {
            console.error("Error fetching AI probability:", err);
            setAiProbability(null);
            showToast('Failed to get AI probability.', 'error');
        } finally {
            setIsLoadingAi(false);
        }
    };

    const handleDealClick = useCallback((deal: SalesDealExtended) => {
        setSelectedDealForDetail(deal);
    }, []);

    const handleToggleActiveStage = useCallback((stageName: string) => {
        setActiveStage(prev => (prev === stageName ? null : stageName));
    }, []);

    return (
        <div className="flex flex-col h-full bg-gray-900 text-white p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold tracking-wider">Immersive Sales Pipeline</h2>
                <Button
                    onClick={() => setIsAddDealModalOpen(true)}
                    className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium flex items-center"
                >
                    <PlusIcon className="h-5 w-5 mr-2" /> Add New Deal
                </Button>
            </div>

            <div className="flex-1 overflow-x-auto overflow-y-hidden perspective-container relative min-h-[400px]">
                <div className="absolute inset-0 z-0 opacity-10 blur-sm pointer-events-none" style={{
                    backgroundImage: 'radial-gradient(#334155 1px, transparent 1px), radial-gradient(#334155 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                    backgroundPosition: '0 0, 10px 10px',
                    maskImage: 'linear-gradient(to right, transparent, white 20%, white 80%, transparent)'
                }}></div>
                <div className="flex justify-center items-end h-full min-w-[1500px] transform-style-3d py-8 perspective-[1000px] origin-[50%_100%]">
                    {stageMetrics.metrics.map((stage, index) => (
                        <PipelineStageBlock
                            key={stage.stageName}
                            stageName={stage.stageName}
                            deals={stage.deals}
                            onDealClick={handleDealClick}
                            stageIndex={index}
                            stageColor={STAGE_COLORS[stage.stageName] || '#60a5fa'}
                            totalValueInStage={stage.totalValue}
                            maxStageValue={stageMetrics.maxStageValue}
                            isActive={activeStage === stage.stageName}
                            onToggleActive={handleToggleActiveStage}
                        />
                    ))}
                </div>
            </div>

            <DealDetailModal
                deal={selectedDealForDetail}
                onClose={() => { setSelectedDealForDetail(null); setAiProbability(null); setSelectedDealForAi(null); }}
                onSave={handleUpdateDeal}
                teamMembers={MOCK_SALES_TEAM}
                getAiProbabilityForDeal={getAiProbability}
                isLoadingAi={isLoadingAi}
                aiProbability={aiProbability}
                showToast={showToast}
            />

            <AddDealModal
                isOpen={isAddDealModalOpen}
                onClose={() => setIsAddDealModalOpen(false)}
                onAddDeal={handleAddDeal}
                teamMembers={MOCK_SALES_TEAM}
                showToast={showToast}
            />

            <Modal isOpen={isConfirmDeleteModalOpen} onClose={() => setIsConfirmDeleteModalOpen(false)} title="Confirm Delete" size="sm">
                <div className="p-6 text-gray-300">
                    <p>Are you sure you want to delete this deal? This action cannot be undone.</p>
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

export default ImmersivePipelineView;