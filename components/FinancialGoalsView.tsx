import React, { useContext, useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { DataContext } from '../context/DataContext';
import Card from './Card';
import { FinancialGoal } from '../types';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Legend, CartesianGrid, BarChart, Bar, ScatterChart, Scatter, ZAxis, ReferenceLine } from 'recharts';

// --- Sub-Components for a Rich, App-like Experience ---

// A sophisticated progress bar with detailed labels
const GoalProgressBar: React.FC<{ current: number; target: number }> = ({ current, target }) => {
    const percentage = target > 0 ? Math.min((current / target) * 100, 100) : 0;
    return (
        <div className="w-full">
            <div className="flex justify-between items-center mb-1 text-sm font-medium text-gray-400">
                <span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(current)}</span>
                <span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(target)}</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-4">
                <div
                    className="bg-gradient-to-r from-teal-400 to-blue-500 h-4 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
            <div className="text-right mt-1 text-sm font-semibold text-teal-300">{percentage.toFixed(2)}% Complete</div>
        </div>
    );
};

// Form for adding or editing a financial goal
const GoalForm: React.FC<{ goal?: FinancialGoal; onSubmit: (goal: Omit<FinancialGoal, 'id' | 'creationDate'>) => void; onCancel: () => void }> = ({ goal, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
        name: goal?.name || '',
        targetAmount: goal?.targetAmount || 10000,
        currentAmount: goal?.currentAmount || 0,
        targetDate: goal?.targetDate || new Date(new Date().setFullYear(new Date().getFullYear() + 5)).toISOString().split('T')[0],
        monthlyContribution: goal?.monthlyContribution || 100,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? parseFloat(value) || 0 : value,
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 p-4 bg-gray-800 rounded-lg">
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-300">Goal Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full bg-gray-900 border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="targetAmount" className="block text-sm font-medium text-gray-300">Target Amount ($)</label>
                    <input type="number" name="targetAmount" value={formData.targetAmount} onChange={handleChange} required min="1" className="mt-1 block w-full bg-gray-900 border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                </div>
                <div>
                    <label htmlFor="currentAmount" className="block text-sm font-medium text-gray-300">Current Amount ($)</label>
                    <input type="number" name="currentAmount" value={formData.currentAmount} onChange={handleChange} required min="0" className="mt-1 block w-full bg-gray-900 border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="targetDate" className="block text-sm font-medium text-gray-300">Target Date</label>
                    <input type="date" name="targetDate" value={formData.targetDate} onChange={handleChange} required className="mt-1 block w-full bg-gray-900 border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                </div>
                <div>
                    <label htmlFor="monthlyContribution" className="block text-sm font-medium text-gray-300">Monthly Contribution ($)</label>
                    <input type="number" name="monthlyContribution" value={formData.monthlyContribution} onChange={handleChange} required min="0" className="mt-1 block w-full bg-gray-900 border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                </div>
            </div>
            <div className="flex justify-end space-x-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500">Save Goal</button>
            </div>
        </form>
    );
};

// --- Main Financial Goals View ---

const FinancialGoalsView: React.FC = () => {
    const { financialGoals, addFinancialGoal, updateFinancialGoal, deleteFinancialGoal } = useContext(DataContext);
    const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
    const [isAdding, setIsAdding] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (!selectedGoalId && financialGoals.length > 0) {
            setSelectedGoalId(financialGoals[0].id);
        }
    }, [financialGoals, selectedGoalId]);

    const selectedGoal = useMemo(() => financialGoals.find(g => g.id === selectedGoalId), [financialGoals, selectedGoalId]);

    const handleAddGoal = (goalData: Omit<FinancialGoal, 'id' | 'creationDate'>) => {
        const newGoal: Omit<FinancialGoal, 'id'> = {
            ...goalData,
            creationDate: new Date().toISOString(),
        };
        addFinancialGoal(newGoal);
        setIsAdding(false);
    };

    const handleUpdateGoal = (goalData: Omit<FinancialGoal, 'id' | 'creationDate'>) => {
        if (selectedGoal) {
            updateFinancialGoal({ ...selectedGoal, ...goalData });
            setIsEditing(false);
        }
    };

    const handleDeleteGoal = (id: string) => {
        if (window.confirm('Are you sure you want to delete this goal? This action cannot be undone.')) {
            deleteFinancialGoal(id);
            setSelectedGoalId(null);
        }
    };

    const projectionData = useMemo(() => {
        if (!selectedGoal) return [];
        const data = [];
        let currentAmount = selectedGoal.currentAmount;
        const monthlyRate = 0.05 / 12; // Assume 5% annual return
        const months = Math.max(1, Math.ceil((new Date(selectedGoal.targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 30)));

        for (let i = 0; i <= months; i++) {
            const date = new Date();
            date.setMonth(date.getMonth() + i);
            data.push({
                date: date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' }),
                value: currentAmount,
            });
            currentAmount = currentAmount * (1 + monthlyRate) + selectedGoal.monthlyContribution;
        }
        return data;
    }, [selectedGoal]);

    return (
        <div className="h-full flex flex-col p-4 space-y-4">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-white">Financial Goals</h1>
                <button
                    onClick={() => { setIsAdding(true); setIsEditing(false); }}
                    className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-green-500"
                >
                    + New Goal
                </button>
            </div>

            {isAdding && (
                <Card title="Create a New Financial Goal">
                    <GoalForm onSubmit={handleAddGoal} onCancel={() => setIsAdding(false)} />
                </Card>
            )}

            <div className="flex-grow grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-0">
                {/* Goals List */}
                <div className="lg:col-span-1 flex flex-col space-y-3 overflow-y-auto pr-2">
                    {financialGoals.map(goal => (
                        <div
                            key={goal.id}
                            onClick={() => { setSelectedGoalId(goal.id); setIsAdding(false); setIsEditing(false); }}
                            className={`p-4 rounded-lg cursor-pointer transition-all duration-200 ${selectedGoalId === goal.id ? 'bg-gray-700 ring-2 ring-indigo-500' : 'bg-gray-800 hover:bg-gray-700'}`}
                        >
                            <h3 className="font-bold text-white truncate">{goal.name}</h3>
                            <p className="text-sm text-gray-400 mb-2">Target: {new Date(goal.targetDate).toLocaleDateString()}</p>
                            <GoalProgressBar current={goal.currentAmount} target={goal.targetAmount} />
                        </div>
                    ))}
                </div>

                {/* Selected Goal Details */}
                <div className="lg:col-span-2 flex flex-col space-y-4 overflow-y-auto">
                    {selectedGoal && !isAdding && !isEditing && (
                        <>
                            <Card title={selectedGoal.name}>
                                <div className="p-4">
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-center">
                                        <div>
                                            <p className="text-sm text-gray-400">Target Amount</p>
                                            <p className="text-xl font-bold text-white">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(selectedGoal.targetAmount)}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-400">Current Savings</p>
                                            <p className="text-xl font-bold text-green-400">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(selectedGoal.currentAmount)}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-400">Target Date</p>
                                            <p className="text-xl font-bold text-white">{new Date(selectedGoal.targetDate).toLocaleDateString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-400">Monthly Input</p>
                                            <p className="text-xl font-bold text-white">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(selectedGoal.monthlyContribution)}</p>
                                        </div>
                                    </div>
                                    <GoalProgressBar current={selectedGoal.currentAmount} target={selectedGoal.targetAmount} />
                                    <div className="mt-4 flex justify-end space-x-2">
                                        <button onClick={() => setIsEditing(true)} className="px-3 py-1 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Edit</button>
                                        <button onClick={() => handleDeleteGoal(selectedGoal.id)} className="px-3 py-1 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700">Delete</button>
                                    </div>
                                </div>
                            </Card>

                            <Card title="Growth Projection (5% Annual Return)">
                                <div className="h-80 p-4">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={projectionData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                                            <defs>
                                                <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                                                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
                                            <XAxis dataKey="date" stroke="#9CA3AF" />
                                            <YAxis stroke="#9CA3AF" tickFormatter={(value) => `$${(Number(value) / 1000)}k`} />
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #4A5568' }}
                                                labelStyle={{ color: '#E5E7EB' }}
                                                formatter={(value: number) => [new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value), 'Projected Value']}
                                            />
                                            <ReferenceLine y={selectedGoal.targetAmount} label={{ value: 'Target', position: 'insideTopRight', fill: '#10B981' }} stroke="#10B981" strokeDasharray="3 3" />
                                            <Area type="monotone" dataKey="value" stroke="#8884d8" fillOpacity={1} fill="url(#colorUv)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </Card>
                        </>
                    )}
                    {selectedGoal && isEditing && (
                        <Card title={`Editing: ${selectedGoal.name}`}>
                            <GoalForm goal={selectedGoal} onSubmit={handleUpdateGoal} onCancel={() => setIsEditing(false)} />
                        </Card>
                    )}
                    {!selectedGoal && !isAdding && (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center">
                                <h2 className="text-xl font-semibold text-gray-300">No Goal Selected</h2>
                                <p className="text-gray-500 mt-2">Select a goal from the list or create a new one to get started.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FinancialGoalsView;