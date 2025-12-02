import React, { useState, useMemo, useContext, useCallback } from 'react';
import Card from '../../../Card'; // Assuming Card is in parent directory
import { DataContext } from '../../../../context/DataContext'; // Assuming DataContext is structured as shown
import { SalesDealExtended, SalesTeamMember } from '../../../../types'; // Assuming these types are available
import { TrophyIcon, StarIcon, ChartBarIcon, CurrencyDollarIcon, UserGroupIcon, RocketLaunchIcon, ClockIcon, ClipboardDocumentListIcon, LightBulbIcon } from '@heroicons/react/24/outline'; // Importing relevant icons
import { ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/20/solid'; // For sorting indicators
import { format, parseISO } from 'date-fns';

// --- Utility Functions (Ideally imported from a shared utils file in a larger project) ---
export const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
};

export const formatDate = (dateInput: Date | string | null | undefined, formatStr: string = 'MMM dd, yyyy'): string => {
    if (!dateInput) return 'N/A';
    try {
        const date = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
        return format(date, formatStr);
    } catch (e) {
        console.error("Error formatting date:", e);
        return 'Invalid Date';
    }
};

export const getDaysBetween = (date1: Date | string, date2: Date | string): number => {
    const d1 = typeof date1 === 'string' ? parseISO(date1) : date1;
    const d2 = typeof date2 === 'string' ? parseISO(date2) : date2;
    const diffTime = Math.abs(d2.getTime() - d1.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};
// --- End Utility Functions ---

// Define performance metrics for a team member
interface TeamMemberPerformance {
    member: SalesTeamMember;
    totalDealsWon: number;
    totalValueWon: number;
    totalDealsLost: number;
    totalDealsOpen: number;
    winRate: number; // percentage
    avgDealSizeWon: number;
    largestDealWonValue: number;
    largestDealWonName: string;
    totalActivities: number;
    avgSalesCycleLength: number; // in days for won deals
}

// Define achievement types
interface Achievement {
    id: string;
    name: string;
    description: string;
    icon: React.ElementType; // Heroicon component
    backgroundColor: string;
    textColor: string;
}

const ACHIEVEMENTS: Achievement[] = [
    { id: 'top-performer', name: 'Top Performer', description: 'Highest total value of deals closed won.', icon: TrophyIcon, backgroundColor: 'bg-yellow-500', textColor: 'text-yellow-900' },
    { id: 'master-closer', name: 'Master Closer', description: 'Highest number of deals closed won.', icon: RocketLaunchIcon, backgroundColor: 'bg-green-500', textColor: 'text-green-900' },
    { id: 'win-rate-champ', name: 'Win Rate Champion', description: 'Highest win rate among closed deals.', icon: StarIcon, backgroundColor: 'bg-purple-500', textColor: 'text-purple-900' },
    { id: 'big-game-hunter', name: 'Big Game Hunter', description: 'Closed the single largest deal by value.', icon: CurrencyDollarIcon, backgroundColor: 'bg-blue-500', textColor: 'text-blue-900' },
    { id: 'activity-king', name: 'Activity King', description: 'Logged the most activities.', icon: ClipboardDocumentListIcon, backgroundColor: 'bg-red-500', textColor: 'text-red-900' },
    { id: 'speed-demon', name: 'Speed Demon', description: 'Shortest average sales cycle for won deals (min 5 deals).', icon: ClockIcon, backgroundColor: 'bg-teal-500', textColor: 'text-teal-900' },
];

const SalesLeaderboard: React.FC = () => {
    const dataContext = useContext(DataContext);
    // Use fallback empty arrays if context data is not yet loaded or is null/undefined
    const salesDeals: SalesDealExtended[] = useMemo(() => dataContext?.salesDeals || [], [dataContext?.salesDeals]);
    const teamMembers: SalesTeamMember[] = useMemo(() => dataContext?.salesTeam || [], [dataContext?.salesTeam]);

    const [sortBy, setSortBy] = useState<keyof TeamMemberPerformance | 'name'>('totalValueWon');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    // Calculate performance metrics for each team member
    const teamPerformanceData: TeamMemberPerformance[] = useMemo(() => {
        if (!teamMembers.length) return [];

        return teamMembers.map(member => {
            const memberDeals = salesDeals.filter(deal => deal.ownerId === member.id);
            const dealsWon = memberDeals.filter(deal => deal.status === 'Closed Won');
            const dealsLost = memberDeals.filter(deal => deal.status === 'Closed Lost');
            const dealsOpen = memberDeals.filter(deal => deal.status === 'Open');

            const totalDealsWon = dealsWon.length;
            const totalValueWon = dealsWon.reduce((sum, deal) => sum + deal.value, 0);
            const totalDealsLost = dealsLost.length;
            const totalDealsOpen = dealsOpen.length;

            const totalClosedDeals = totalDealsWon + totalDealsLost;
            const winRate = totalClosedDeals > 0 ? (totalDealsWon / totalClosedDeals) * 100 : 0;
            const avgDealSizeWon = totalDealsWon > 0 ? totalValueWon / totalDealsWon : 0;

            const largestDealWon = dealsWon.reduce((max, deal) => (deal.value > max.value ? deal : max), { value: 0, name: 'N/A' } as Pick<SalesDealExtended, 'value' | 'name'>);
            const largestDealWonValue = largestDealWon.value;
            const largestDealWonName = largestDealWon.name;

            const totalActivities = memberDeals.reduce((sum, deal) => sum + deal.activityLog.length, 0);

            const salesCycleLengths: number[] = dealsWon.map(deal => {
                // Find actual close date from activity log, or fallback to expectedCloseDate/createdAt
                const closeActivity = deal.activityLog.find(act => act.type === 'stage_change' && act.description.includes('Closed Won'));
                const actualCloseDate = closeActivity ? closeActivity.timestamp : deal.expectedCloseDate;
                if (!actualCloseDate) return 0; // Cannot calculate if no close date
                return getDaysBetween(deal.createdAt, actualCloseDate);
            }).filter(len => len > 0); // Filter out deals where cycle length couldn't be calculated or was invalid

            const avgSalesCycleLength = salesCycleLengths.length > 0 ? salesCycleLengths.reduce((sum, len) => sum + len, 0) / salesCycleLengths.length : 0;

            return {
                member,
                totalDealsWon,
                totalValueWon,
                totalDealsLost,
                totalDealsOpen,
                winRate,
                avgDealSizeWon,
                largestDealWonValue,
                largestDealWonName,
                totalActivities,
                avgSalesCycleLength,
            };
        });
    }, [teamMembers, salesDeals]);

    // Apply sorting to the performance data
    const sortedPerformance = useMemo(() => {
        if (!teamPerformanceData.length) return [];
        return [...teamPerformanceData].sort((a, b) => {
            let valA: any;
            let valB: any;

            if (sortBy === 'name') {
                valA = a.member.name;
                valB = b.member.name;
            } else {
                valA = a[sortBy];
                valB = b[sortBy];
            }

            if (typeof valA === 'string' && typeof valB === 'string') {
                return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
            }
            return sortOrder === 'asc' ? valA - valB : valB - valA;
        });
    }, [teamPerformanceData, sortBy, sortOrder]);

    // Calculate achievements based on sorted data
    const awardedAchievements = useMemo(() => {
        if (!sortedPerformance.length) return new Map<string, Set<string>>(); // member.id -> Set<achievementId>

        const achievementsMap = new Map<string, Set<string>>();
        sortedPerformance.forEach(p => achievementsMap.set(p.member.id, new Set<string>()));

        // Top Performer (highest total value won)
        const sortedByValue = [...sortedPerformance].sort((a, b) => b.totalValueWon - a.totalValueWon);
        if (sortedByValue[0]?.totalValueWon > 0) {
            sortedByValue
                .filter(p => p.totalValueWon === sortedByValue[0].totalValueWon)
                .forEach(p => achievementsMap.get(p.member.id)?.add('top-performer'));
        }

        // Master Closer (highest total deals won)
        const sortedByDealsWon = [...sortedPerformance].sort((a, b) => b.totalDealsWon - a.totalDealsWon);
        if (sortedByDealsWon[0]?.totalDealsWon > 0) {
            sortedByDealsWon
                .filter(p => p.totalDealsWon === sortedByDealsWon[0].totalDealsWon)
                .forEach(p => achievementsMap.get(p.member.id)?.add('master-closer'));
        }

        // Win Rate Champion (highest win rate, min 3 closed deals)
        const qualifiedForWinRate = sortedPerformance.filter(p => (p.totalDealsWon + p.totalDealsLost) >= 3);
        if (qualifiedForWinRate.length > 0) {
            const sortedByWinRate = [...qualifiedForWinRate].sort((a, b) => b.winRate - a.winRate);
            if (sortedByWinRate[0]?.winRate > 0) { // Only award if there's a measurable win rate
                sortedByWinRate
                    .filter(p => p.winRate === sortedByWinRate[0].winRate)
                    .forEach(p => achievementsMap.get(p.member.id)?.add('win-rate-champ'));
            }
        }

        // Big Game Hunter (largest single deal won)
        const sortedByLargestDeal = [...sortedPerformance].sort((a, b) => b.largestDealWonValue - a.largestDealWonValue);
        if (sortedByLargestDeal[0]?.largestDealWonValue > 0) {
            sortedByLargestDeal
                .filter(p => p.largestDealWonValue === sortedByLargestDeal[0].largestDealWonValue)
                .forEach(p => achievementsMap.get(p.member.id)?.add('big-game-hunter'));
        }

        // Activity King (most activities)
        const sortedByActivities = [...sortedPerformance].sort((a, b) => b.totalActivities - a.totalActivities);
        if (sortedByActivities[0]?.totalActivities > 0) {
            sortedByActivities
                .filter(p => p.totalActivities === sortedByActivities[0].totalActivities)
                .forEach(p => achievementsMap.get(p.member.id)?.add('activity-king'));
        }

        // Speed Demon (shortest avg sales cycle, min 5 deals won, >0 cycle length to avoid division by zero)
        const qualifiedForSpeed = sortedPerformance.filter(p => p.totalDealsWon >= 5 && p.avgSalesCycleLength > 0);
        if (qualifiedForSpeed.length > 0) {
            const sortedBySpeed = [...qualifiedForSpeed].sort((a, b) => a.avgSalesCycleLength - b.avgSalesCycleLength);
            if (sortedBySpeed[0]?.avgSalesCycleLength > 0) { // Only award if there's a measurable cycle
                sortedBySpeed
                    .filter(p => p.avgSalesCycleLength === sortedBySpeed[0].avgSalesCycleLength)
                    .forEach(p => achievementsMap.get(p.member.id)?.add('speed-demon'));
            }
        }

        return achievementsMap;
    }, [sortedPerformance]);


    const handleSort = (key: keyof TeamMemberPerformance | 'name') => {
        if (sortBy === key) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(key);
            setSortOrder('desc'); // Default to descending for most metrics
        }
    };

    const getSortIndicator = (key: keyof TeamMemberPerformance | 'name') => {
        if (sortBy === key) {
            return sortOrder === 'asc' ? <ChevronUpIcon className="h-4 w-4 ml-1" /> : <ChevronDownIcon className="h-4 w-4 ml-1" />;
        }
        return null;
    };

    // Overall Team Statistics
    const overallStats = useMemo(() => {
        const totalWon = salesDeals.filter(d => d.status === 'Closed Won').length;
        const totalLost = salesDeals.filter(d => d.status === 'Closed Lost').length;
        const totalOpen = salesDeals.filter(d => d.status === 'Open').length;
        const totalValueWon = salesDeals.filter(d => d.status === 'Closed Won').reduce((sum, d) => sum + d.value, 0);
        const totalValueOpen = salesDeals.filter(d => d.status === 'Open').reduce((sum, d) => sum + d.value, 0);
        const overallWinRate = (totalWon + totalLost) > 0 ? (totalWon / (totalWon + totalLost)) * 100 : 0;
        const avgTeamDealSize = totalWon > 0 ? totalValueWon / totalWon : 0;

        const allActivities = salesDeals.reduce((sum, deal) => sum + deal.activityLog.length, 0);

        return {
            totalMembers: teamMembers.length,
            totalWon,
            totalLost,
            totalOpen,
            totalValueWon,
            totalValueOpen,
            overallWinRate,
            avgTeamDealSize,
            allActivities,
        };
    }, [salesDeals, teamMembers]);


    if (!dataContext) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400">
                <p>Loading sales data...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-6 bg-gray-900 text-white min-h-screen">
            <h2 className="text-3xl font-bold text-white tracking-wider">Sales Leaderboard & Gamification</h2>

            {/* Overall Team Statistics */}
            <Card title="Overall Team Performance" className="bg-gray-800/70">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="flex flex-col items-center p-4 bg-gray-900/50 rounded-lg border border-gray-700">
                        <UserGroupIcon className="h-8 w-8 text-cyan-400 mb-2" />
                        <p className="text-2xl font-bold">{overallStats.totalMembers}</p>
                        <p className="text-sm text-gray-400">Team Members</p>
                    </div>
                    <div className="flex flex-col items-center p-4 bg-gray-900/50 rounded-lg border border-gray-700">
                        <TrophyIcon className="h-8 w-8 text-green-400 mb-2" />
                        <p className="text-2xl font-bold">{overallStats.totalWon}</p>
                        <p className="text-sm text-gray-400">Deals Won</p>
                    </div>
                    <div className="flex flex-col items-center p-4 bg-gray-900/50 rounded-lg border border-gray-700">
                        <CurrencyDollarIcon className="h-8 w-8 text-yellow-400 mb-2" />
                        <p className="text-2xl font-bold">{formatCurrency(overallStats.totalValueWon)}</p>
                        <p className="text-sm text-gray-400">Value Won</p>
                    </div>
                    <div className="flex flex-col items-center p-4 bg-gray-900/50 rounded-lg border border-gray-700">
                        <ChartBarIcon className="h-8 w-8 text-purple-400 mb-2" />
                        <p className="text-2xl font-bold">{overallStats.overallWinRate.toFixed(1)}%</p>
                        <p className="text-sm text-gray-400">Overall Win Rate</p>
                    </div>
                </div>
            </Card>

            {/* Team Leaderboard */}
            <Card title="Sales Team Leaderboard" className="bg-gray-800/70">
                {sortedPerformance.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No sales data available for leaderboard.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-700">
                            <thead className="bg-gray-700">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Rank</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('name')}>
                                        <div className="flex items-center">Name {getSortIndicator('name')}</div>
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('totalDealsWon')}>
                                        <div className="flex items-center">Deals Won {getSortIndicator('totalDealsWon')}</div>
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('totalValueWon')}>
                                        <div className="flex items-center">Value Won {getSortIndicator('totalValueWon')}</div>
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('winRate')}>
                                        <div className="flex items-center">Win Rate {getSortIndicator('winRate')}</div>
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('avgDealSizeWon')}>
                                        <div className="flex items-center">Avg Deal Size {getSortIndicator('avgDealSizeWon')}</div>
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('totalActivities')}>
                                        <div className="flex items-center">Activities {getSortIndicator('totalActivities')}</div>
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Achievements</th>
                                </tr>
                            </thead>
                            <tbody className="bg-gray-800 divide-y divide-gray-700">
                                {sortedPerformance.map((data, index) => (
                                    <tr key={data.member.id} className="hover:bg-gray-700/50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{index + 1}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-medium flex items-center">
                                            <img src={data.member.avatarUrl} alt={data.member.name} className="h-8 w-8 rounded-full mr-3 object-cover border border-gray-600" />
                                            {data.member.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-400">{data.totalDealsWon}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-cyan-400">{formatCurrency(data.totalValueWon)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-purple-400">{data.winRate.toFixed(1)}%</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-400">{formatCurrency(data.avgDealSizeWon)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-orange-400">{data.totalActivities}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <div className="flex flex-wrap gap-2">
                                                {Array.from(awardedAchievements.get(data.member.id) || []).map(achievementId => {
                                                    const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
                                                    if (!achievement) return null;
                                                    const IconComponent = achievement.icon;
                                                    return (
                                                        <span key={achievement.id} className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${achievement.backgroundColor} ${achievement.textColor}`} title={achievement.description}>
                                                            <IconComponent className="h-4 w-4 mr-1" />
                                                            {achievement.name}
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* General Team Achievements/Challenges (Static for now, could be dynamic) */}
            <Card title="Team Challenges & Rewards" className="bg-gray-800/70">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="p-4 bg-gray-900/50 rounded-lg border border-blue-700 flex flex-col items-start">
                        <div className="flex items-center mb-2">
                            <LightBulbIcon className="h-6 w-6 text-blue-400 mr-2" />
                            <h4 className="font-semibold text-lg text-white">Innovation Award</h4>
                        </div>
                        <p className="text-gray-400 text-sm mb-3">Recognizing the team member who proposes the most impactful new sales strategy or tool this quarter.</p>
                        <p className="text-cyan-400 text-sm">Current Leader: {sortedPerformance[0]?.member.name || 'N/A'}</p>
                    </div>
                    <div className="p-4 bg-gray-900/50 rounded-lg border border-purple-700 flex flex-col items-start">
                        <div className="flex items-center mb-2">
                            <TrophyIcon className="h-6 w-6 text-purple-400 mr-2" />
                            <h4 className="font-semibold text-lg text-white">"Deal Breaker" Streak</h4>
                        </div>
                        <p className="text-gray-400 text-sm mb-3">Awarded for closing 3 or more deals in a single week. Track your streak!</p>
                        <p className="text-cyan-400 text-sm">Highest Streak (Mock): Alice Johnson (5 deals)</p>
                    </div>
                    <div className="p-4 bg-gray-900/50 rounded-lg border border-orange-700 flex flex-col items-start">
                        <div className="flex items-center mb-2">
                            <ChartBarIcon className="h-6 w-6 text-orange-400 mr-2" />
                            <h4 className="font-semibold text-lg text-white">Pipeline Growth Challenge</h4>
                        </div>
                        <p className="text-gray-400 text-sm mb-3">The team member who adds the most new qualified deals to the pipeline in a month wins.</p>
                        <p className="text-cyan-400 text-sm">Target: 20 new deals. Current average: 12</p>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default SalesLeaderboard;