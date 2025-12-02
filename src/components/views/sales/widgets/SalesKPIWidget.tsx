import React, { useMemo } from 'react';
import Card from '../../../Card';
import { CurrencyDollarIcon, TrophyIcon, RocketLaunchIcon, ArrowTrendingUpIcon } from '@heroicons/react/24/outline';
import { formatCurrency } from './utils'; // Assuming utils are imported from a shared location

// Re-define relevant types or import them if they exist in a shared types file
// For this standalone file, we assume the necessary types are available or mocked:
export type SalesDealExtended = {
    id: string;
    name: string;
    value: number;
    stage: string;
    status: 'Open' | 'Closed Won' | 'Closed Lost';
    company: string;
    ownerId: string;
    createdAt: Date;
    expectedCloseDate: Date;
    leadSource: string;
    aiProbability?: number | null;
    aiRiskAssessment?: string;
};

/**
 * @typedef {Object} SalesKPIWidgetProps
 * @property {SalesDealExtended[]} salesDeals - The current array of filtered and processed sales deals.
 */
export type SalesKPIWidgetProps = {
    salesDeals: SalesDealExtended[];
};

const SalesKPIWidget: React.FC<SalesKPIWidgetProps> = ({ salesDeals }) => {
    const { pipelineValue, winRate, avgDealSize, totalDeals, aiAccuracy } = useMemo(() => {
        let pipelineValue = 0;
        let wonDealsCount = 0;
        let closedDealsCount = 0;
        let totalValue = 0;
        let totalDealsCount = salesDeals.length;
        let aiAccuracySum = 0;
        let aiAccuracyCount = 0;

        salesDeals.forEach(deal => {
            if (deal.status === 'Closed Won') {
                wonDealsCount++;
                closedDealsCount++;
                totalValue += deal.value;
            } else if (deal.status === 'Closed Lost') {
                closedDealsCount++;
            } else {
                pipelineValue += deal.value;
            }

            // Aggregate AI accuracy (if AI probability exists and we have a known outcome for comparison)
            if (deal.aiProbability !== null && deal.aiProbability !== undefined) {
                let actualOutcome = 0; // 0 for lost, 1 for won
                if (deal.status === 'Closed Won') actualOutcome = 1;
                else if (deal.status === 'Closed Lost') actualOutcome = 0;
                
                // Simplified accuracy metric: |Actual - Predicted| < 20% threshold for a "hit"
                if ((deal.status === 'Closed Won' && deal.aiProbability >= 50) || (deal.status === 'Closed Lost' && deal.aiProbability < 50)) {
                     aiAccuracySum += 1;
                }
                aiAccuracyCount++;
            }
        });

        const winRate = closedDealsCount > 0 ? (wonDealsCount / closedDealsCount) * 100 : 0;
        const avgDealSize = totalDealsCount > 0 ? totalValue / totalDealsCount : 0;
        const aiAccuracy = aiAccuracyCount > 0 ? (aiAccuracySum / aiAccuracyCount) * 100 : 0;

        return {
            pipelineValue,
            winRate,
            avgDealSize,
            totalDeals: totalDealsCount,
            aiAccuracy: aiAccuracy,
        };
    }, [salesDeals]);

    const kpis = [
        {
            title: "Total Deals",
            value: totalDeals.toString(),
            Icon: ArrowTrendingUpIcon,
            color: "text-cyan-400",
            bgColor: "bg-gray-700/50",
            format: (v: string) => v,
        },
        {
            title: "Pipeline Value",
            value: pipelineValue,
            Icon: CurrencyDollarIcon,
            color: "text-indigo-400",
            bgColor: "bg-gray-700/50",
            format: formatCurrency,
        },
        {
            title: "Win Rate",
            value: winRate,
            Icon: TrophyIcon,
            color: "text-green-400",
            bgColor: "bg-gray-700/50",
            format: (v: number) => `${v.toFixed(1)}%`,
        },
        {
            title: "Avg. Deal Size",
            value: avgDealSize,
            Icon: CurrencyDollarIcon,
            color: "text-yellow-400",
            bgColor: "bg-gray-700/50",
            format: formatCurrency,
        },
        {
            title: "AI Prediction Accuracy",
            value: aiAccuracy,
            Icon: RocketLaunchIcon,
            color: "text-purple-400",
            bgColor: "bg-gray-700/50",
            format: (v: number) => `${v.toFixed(1)}%`,
        },
    ];

    return (
        <Card title="Key Sales Performance Indicators" className="shadow-2xl">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {kpis.map((kpi, index) => (
                    <div key={index} className={`p-4 rounded-xl border border-gray-700 transition-all duration-300 hover:shadow-lg ${kpi.bgColor}`}>
                        <div className="flex items-center justify-between">
                            <kpi.Icon className={`h-8 w-8 ${kpi.color}`} />
                            <span className="text-xs font-semibold text-gray-400 uppercase">{kpi.title}</span>
                        </div>
                        <p className={`mt-3 text-3xl font-extrabold text-white`}>
                            {kpi.format(kpi.value as number)}
                        </p>
                    </div>
                ))}
            </div>
        </Card>
    );
};

// Ensure the utility function `formatCurrency` is available here if this file is truly standalone.
// Since the main file imports utils, we assume a simple mock here or an import statement.
// If we were in the context of the full project structure:
// import { formatCurrency } from '../utils';

export default SalesKPIWidget;