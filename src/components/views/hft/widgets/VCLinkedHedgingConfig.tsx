import React, { useState, useEffect, useCallback, useContext } from 'react';
import { ChevronDownIcon, ChevronUpIcon, XMarkIcon, PlusIcon, TrashIcon, CurrencyDollarIcon, ChartBarIcon, InformationCircleIcon } from '@heroicons/react/24/outline';
import Input from '../../../../common/components/Input';
import Select from '../../../../common/components/Select';
import Button from '../../../../common/components/Button';
import Card from '../../../../common/components/Card';
import Modal from '../../../../common/components/Modal';
import { formatCurrency } from '../../../../common/utils/formatters';
import { DataContext, HFTStrategy, VCConfig, TradingPairConfig } from '../../../../contexts/DataContext';
import { debounce } from '../../../../common/utils/helpers';

// --- Interfaces (assuming they exist in DataContext or types) ---
// interface HFTStrategy { ... }
// interface VCConfig { ... }
// interface TradingPairConfig { ... }

const VCLinkedHedgingConfig: React.FC = () => {
    const { hftStrategy, updateHFTStrategy, tradingPairs } = useContext(DataContext)!;

    const [isVCConfigModalOpen, setIsVCConfigModalOpen] = useState(false);
    const [editingVCConfig, setEditingVCConfig] = useState<VCConfig | null>(null);
    const [isAddingVCConfig, setIsAddingVCConfig] = useState(false);

    const strategyVCConfig = hftStrategy?.vcConfig || [];

    const handleAddVCConfig = useCallback(() => {
        setEditingVCConfig({
            id: `vc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            linkedPairs: [],
            linkedThreshold: 0,
            linkedHedgeAmount: 0,
            hedgeStrategy: 'delta_neutral', // default
            isActive: true,
        });
        setIsAddingVCConfig(true);
        setIsVCConfigModalOpen(true);
    }, []);

    const handleEditVCConfig = useCallback((config: VCConfig) => {
        setEditingVCConfig({ ...config });
        setIsAddingVCConfig(false);
        setIsVCConfigModalOpen(true);
    }, []);

    const handleDeleteVCConfig = useCallback((id: string) => {
        const updatedVCConfigs = strategyVCConfig.filter(cfg => cfg.id !== id);
        updateHFTStrategy({ ...hftStrategy, vcConfig: updatedVCConfigs });
    }, [strategyVCConfig, updateHFTStrategy, hftStrategy]);

    const handleSaveVCConfig = useCallback((config: VCConfig) => {
        let updatedVCConfigs = [...strategyVCConfig];
        if (isAddingVCConfig) {
            updatedVCConfigs.push(config);
        } else {
            updatedVCConfigs = updatedVCConfigs.map(cfg => cfg.id === config.id ? config : cfg);
        }
        updateHFTStrategy({ ...hftStrategy, vcConfig: updatedVCConfigs });
        setIsVCConfigModalOpen(false);
        setEditingVCConfig(null);
        setIsAddingVCConfig(false);
    }, [isAddingVCConfig, strategyVCConfig, updateHFTStrategy, hftStrategy, editingVCConfig]);

    const handleCloseVCModal = useCallback(() => {
        setIsVCConfigModalOpen(false);
        setEditingVCConfig(null);
        setIsAddingVCConfig(false);
    }, []);

    const handleToggleActive = useCallback((id: string) => {
        const updatedVCConfigs = strategyVCConfig.map(cfg =>
            cfg.id === id ? { ...cfg, isActive: !cfg.isActive } : cfg
        );
        updateHFTStrategy({ ...hftStrategy, vcConfig: updatedVCConfigs });
    }, [strategyVCConfig, updateHFTStrategy, hftStrategy]);

    return (
        <Card title="VC-Linked Hedging Configuration" className="bg-gray-800/70">
            <div className="flex justify-end mb-4">
                <Button onClick={handleAddVCConfig} className="bg-cyan-600 hover:bg-cyan-700">
                    <PlusIcon className="h-4 w-4 mr-1" /> Add VC Link
                </Button>
            </div>

            {strategyVCConfig.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                    No VC-linked hedging configurations defined. Add one to start.
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                            <tr>
                                <th scope="col" className="px-4 py-2 text-left">Pairs</th>
                                <th scope="col" className="px-4 py-2 text-right">Threshold</th>
                                <th scope="col" className="px-4 py-2 text-right">Hedge Amount</th>
                                <th scope="col" className="px-4 py-2 text-left">Strategy</th>
                                <th scope="col" className="px-4 py-2 text-center">Status</th>
                                <th scope="col" className="px-4 py-2 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {strategyVCConfig.map(config => (
                                <tr key={config.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="px-4 py-2 text-white max-w-xs truncate">
                                        {config.linkedPairs.map((pair, index) => (
                                            <span key={index} className="inline-block mr-1">
                                                {pair.baseAsset}/{pair.quoteAsset}{index < config.linkedPairs.length - 1 ? ',' : ''}
                                            </span>
                                        )) || 'N/A'}
                                    </td>
                                    <td className="px-4 py-2 text-right text-gray-300">{config.linkedThreshold}%</td>
                                    <td className="px-4 py-2 text-right text-cyan-300">{formatCurrency(config.linkedHedgeAmount)}</td>
                                    <td className="px-4 py-2 text-left capitalize text-gray-300">{config.hedgeStrategy.replace('_', ' ')}</td>
                                    <td className="px-4 py-2 text-center">
                                        <Button onClick={() => handleToggleActive(config.id)} className={`px-3 py-1 rounded-full text-xs font-medium ${config.isActive ? 'bg-green-600' : 'bg-red-600'} hover:opacity-90`}>
                                            {config.isActive ? 'Active' : 'Inactive'}
                                        </Button>
                                    </td>
                                    <td className="px-4 py-2 text-right">
                                        <div className="flex justify-end items-center gap-2">
                                            <Button onClick={() => handleEditVCConfig(config)} className="text-blue-400 hover:text-blue-300 p-1 rounded-md hover:bg-gray-700" title="Edit"><PencilSquareIcon className="h-5 w-5" /></Button>
                                            <Button onClick={() => handleDeleteVCConfig(config.id)} className="text-red-400 hover:text-red-300 p-1 rounded-md hover:bg-gray-700" title="Delete"><TrashIcon className="h-5 w-5" /></Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {isVCConfigModalOpen && editingVCConfig && (
                <VCConfigModal
                    isOpen={isVCConfigModalOpen}
                    onClose={handleCloseVCModal}
                    config={editingVCConfig}
                    isAdding={isAddingVCConfig}
                    onSave={handleSaveVCConfig}
                    tradingPairs={tradingPairs}
                />
            )}
        </Card>
    );
};

interface VCConfigModalProps {
    isOpen: boolean;
    onClose: () => void;
    config: VCConfig;
    isAdding: boolean;
    onSave: (config: VCConfig) => void;
    tradingPairs: TradingPairConfig[];
}

const VCConfigModal: React.FC<VCConfigModalProps> = ({ isOpen, onClose, config, isAdding, onSave, tradingPairs }) => {
    const [currentConfig, setCurrentConfig] = useState<VCConfig>(config);
    const [selectedPair, setSelectedPair] = useState<string>('');

    const hedgeStrategyOptions = [
        { value: 'delta_neutral', label: 'Delta Neutral' },
        { value: 'market_neutral', label: 'Market Neutral' },
        { value: 'fixed_hedge', label: 'Fixed Hedge Amount' },
        { value: 'percentage_of_position', label: 'Percentage of Position' },
    ];

    const pairOptions = [
        { value: '', label: '-- Select Trading Pair --' },
        ...tradingPairs.map(tp => ({ value: `${tp.baseAsset}-${tp.quoteAsset}`, label: `${tp.baseAsset}/${tp.quoteAsset}` }))
    ];

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setCurrentConfig(prev => ({ ...prev, [name]: value }));
    };

    const handleAddPair = () => {
        if (selectedPair) {
            const [baseAsset, quoteAsset] = selectedPair.split('-');
            if (!currentConfig.linkedPairs.some(p => p.baseAsset === baseAsset && p.quoteAsset === quoteAsset)) {
                setCurrentConfig(prev => ({
                    ...prev,
                    linkedPairs: [...prev.linkedPairs, { baseAsset, quoteAsset }]
                }));
                setSelectedPair(''); // Reset dropdown
            }
        }
    };

    const handleRemovePair = (baseAsset: string, quoteAsset: string) => {
        setCurrentConfig(prev => ({
            ...prev,
            linkedPairs: prev.linkedPairs.filter(p => !(p.baseAsset === baseAsset && p.quoteAsset === quoteAsset))
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentConfig.linkedPairs.length) {
            alert("Please link at least one trading pair.");
            return;
        }
        if (currentConfig.linkedThreshold <= 0) {
            alert("Threshold must be greater than 0.");
            return;
        }
        onSave(currentConfig);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isAdding ? "Add VC-Linked Hedging Config" : `Edit VC-Linked Hedging Config: ${config.id.substring(0, 8)}...`} size="xl">
            <form onSubmit={handleSubmit} className="space-y-4 p-6 bg-gray-900 overflow-y-auto max-h-[70vh]">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Linked Trading Pairs</label>
                    <div className="flex flex-col sm:flex-row gap-2 mb-2">
                        <Select
                            value={selectedPair}
                            onChange={(e) => setSelectedPair(e.target.value)}
                            options={pairOptions}
                            className="bg-gray-700 border-gray-600 text-white flex-grow"
                        />
                        <Button onClick={handleAddPair} className="bg-cyan-600 hover:bg-cyan-700 px-4">Add Pair</Button>
                    </div>
                    <div className="flex flex-wrap gap-2 p-3 bg-gray-800 rounded-lg border border-gray-700">
                        {currentConfig.linkedPairs.length === 0 ? (
                            <span className="text-gray-500 text-sm">No pairs linked yet.</span>
                        ) : (
                            currentConfig.linkedPairs.map((pair, index) => (
                                <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-cyan-800 text-cyan-100">
                                    {pair.baseAsset}/{pair.quoteAsset}
                                    <button type="button" onClick={() => handleRemovePair(pair.baseAsset, pair.quoteAsset)} className="ml-2 text-cyan-200 hover:text-red-400">
                                        <XMarkIcon className="h-4 w-4" />
                                    </button>
                                </span>
                            ))
                        )}
                    </div>
                </div>

                <Input
                    label="Hedging Threshold (%)"
                    type="number"
                    name="linkedThreshold"
                    value={currentConfig.linkedThreshold}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0.01"
                    max="100"
                    required
                    placeholder="e.g., 5"
                    postfix="%"
                />

                <Input
                    label="Fixed Hedge Amount"
                    type="number"
                    name="linkedHedgeAmount"
                    value={currentConfig.linkedHedgeAmount}
                    onChange={handleInputChange}
                    step="0.0001" // Allow for fine-grained amounts
                    min="0"
                    required
                    placeholder="e.g., 10000"
                    prefix="$"
                />

                <Select
                    label="Hedge Strategy"
                    name="hedgeStrategy"
                    value={currentConfig.hedgeStrategy}
                    onChange={handleInputChange}
                    options={hedgeStrategyOptions}
                />

                <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                    <Button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-semibold"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-semibold flex items-center"
                    >
                        <PlusIcon className="h-4 w-4 mr-1" /> {isAdding ? 'Add Config' : 'Save Changes'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default VCLinkedHedgingConfig;
