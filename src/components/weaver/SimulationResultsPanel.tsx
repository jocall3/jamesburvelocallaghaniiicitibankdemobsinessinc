```typescript
import React, { useMemo, useState, useEffect } from 'react';
import { Card } from '../../../Card'; // Assuming Card component is available
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { generatePaginationControls, formatDate, formatCurrency } from '../../../../utils'; // Assuming these utils are available
import { SimulationResult, SimulationMetric } from '../../../../types'; // Assuming types are defined elsewhere

interface SimulationResultsPanelProps {
    simulationResult: SimulationResult;
    isLoading?: boolean;
}

const SimulationResultsPanel: React.FC<SimulationResultsPanelProps> = ({ simulationResult, isLoading }) => {
    const { projectedOutcomes, keyMetrics, impactAnalysis, simulationId } = simulationResult;

    const metricData = useMemo(() => {
        return Object.entries(keyMetrics || {}).map(([name, value]) => ({
            name: name.replace(/([A-Z])/g, ' $1').trim(), // Format metric names
            value: typeof value === 'number' ? value : 0,
            unit: 'units', // Placeholder, ideally derive from metric definition
        }));
    }, [keyMetrics]);

    const outcomeData = useMemo(() => {
        return Object.entries(projectedOutcomes || {}).map(([name, value]) => ({
            name: name.replace(/([A-Z])/g, ' $1').trim(),
            value: typeof value === 'number' ? value : 0,
        }));
    }, [projectedOutcomes]);

    const impactData = useMemo(() => {
        const data: { name: string; value: number }[] = [];
        if (impactAnalysis?.cost) data.push({ name: 'Projected Cost', value: impactAnalysis.cost });
        if (impactAnalysis?.revenue) data.push({ name: 'Projected Revenue', value: impactAnalysis.revenue });
        if (impactAnalysis?.roi !== undefined) data.push({ name: 'Projected ROI (%)', value: impactAnalysis.roi });
        if (impactAnalysis?.cpa !== undefined) data.push({ name: 'Projected CPA', value: impactAnalysis.cpa });
        return data;
    }, [impactAnalysis]);

    const chartColors = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF19A0'];

    return (
        <Card title={`Simulation Results: ${simulationId || 'N/A'}`}>
            {isLoading ? (
                <div className="flex justify-center items-center h-48">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
                </div>
            ) : (
                <div className="space-y-6">
                    {impactData.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {impactData.map((item, index) => (
                                <div key={item.name} className="bg-gray-700/50 p-4 rounded-lg flex flex-col items-center">
                                    <p className="text-xl font-bold text-white">{item.name.includes('ROI') || item.name.includes('CPA') ? item.value.toFixed(2) + (item.name.includes('ROI') ? '%' : '') : formatCurrency(item.value)}</p>
                                    <p className="text-sm text-gray-400 mt-1">{item.name}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card title="Key Performance Metrics">
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={metricData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                    <XAxis dataKey="name" stroke="#9ca3af" />
                                    <YAxis stroke="#9ca3af" />
                                    <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }} formatter={(value: number) => value.toLocaleString()} />
                                    <Bar dataKey="value">
                                        {metricData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </Card>

                        <Card title="Projected Outcomes">
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={outcomeData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                    <XAxis dataKey="name" stroke="#9ca3af" />
                                    <YAxis stroke="#9ca3af" />
                                    <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }} formatter={(value: number) => value.toLocaleString()} />
                                    <Bar dataKey="value">
                                        {outcomeData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </Card>
                    </div>
                </div>
            )}
        </Card>
    );
};
```