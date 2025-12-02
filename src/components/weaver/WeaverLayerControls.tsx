```typescript
import React, { useState, useCallback, useMemo } from 'react';

// Define a type for a single data layer
export interface WeaverDataLayer {
    id: string;
    name: string;
    category: 'Financial' | 'Logistical' | 'Geopolitical' | 'Environmental' | 'Social' | 'Health' | 'Technological' | 'Other';
    description: string;
    active: boolean;
    properties?: {
        opacity?: number; // 0.0 to 1.0
        colorScheme?: string; // e.g., 'viridis', 'plasma', '#RRGGBB'
        dataSource?: string; // e.g., 'live', 'historic', 'simulated'
        filter?: Record<string, any>; // e.g., { country: 'USA' }
        renderType?: 'heatmap' | 'flowlines' | 'points' | 'polygons' | 'markers';
    };
}

// Props for the WeaverLayerControls component
interface WeaverLayerControlsProps {
    initialLayers?: WeaverDataLayer[];
    onLayersUpdate: (updatedLayers: WeaverDataLayer[]) => void;
}

const WeaverLayerControls: React.FC<WeaverLayerControlsProps> = ({
    initialLayers = [],
    onLayersUpdate,
}) => {
    // Internal state for managing layers
    const [layers, setLayers] = useState<WeaverDataLayer[]>(initialLayers.length > 0 ? initialLayers : [
        // Default layers if none are provided
        { id: 'capital_flow', name: 'Capital Flow', category: 'Financial', description: 'Real-time global capital movement.', active: false, properties: { renderType: 'flowlines', colorScheme: '#00BFFF', opacity: 0.8 } },
        { id: 'supply_chains', name: 'Global Supply Chains', category: 'Logistical', description: 'Major trade routes and logistical hubs.', active: false, properties: { renderType: 'flowlines', colorScheme: '#FFA500', opacity: 0.7 } },
        { id: 'geopolitical_heat', name: 'Geopolitical Hotspots', category: 'Geopolitical', description: 'Areas of significant geopolitical activity or risk.', active: false, properties: { renderType: 'heatmap', colorScheme: 'reds', opacity: 0.9 } },
        { id: 'environmental_stress', name: 'Environmental Stress Index', category: 'Environmental', description: 'Indicators of climate and environmental stress.', active: false, properties: { renderType: 'heatmap', colorScheme: 'greens', opacity: 0.8 } },
        { id: 'social_sentiment', name: 'Global Social Sentiment', category: 'Social', description: 'Aggregated social media sentiment across regions.', active: false, properties: { renderType: 'points', colorScheme: 'blue-red', opacity: 0.6 } },
        { id: 'migration_patterns', name: 'Human Migration Patterns', category: 'Social', description: 'Major global migration flows.', active: false, properties: { renderType: 'flowlines', colorScheme: '#800080', opacity: 0.7 } },
        { id: 'disease_spread', name: 'Disease Spread Tracking', category: 'Health', description: 'Real-time tracking of infectious disease outbreaks.', active: false, properties: { renderType: 'heatmap', colorScheme: 'purples', opacity: 0.9 } },
        { id: 'internet_traffic', name: 'Internet Traffic Density', category: 'Technological', description: 'Global internet traffic density and network infrastructure.', active: false, properties: { renderType: 'heatmap', colorScheme: 'blues', opacity: 0.7 } },
    ]);

    // Group layers by category for display
    const groupedLayers = useMemo(() => {
        const groups: Record<string, WeaverDataLayer[]> = {};
        layers.forEach(layer => {
            if (!groups[layer.category]) {
                groups[layer.category] = [];
            }
            groups[layer.category].push(layer);
        });
        return groups;
    }, [layers]);

    // Handle toggling a layer's active state
    const handleToggleLayer = useCallback((layerId: string) => {
        setLayers(prevLayers => {
            const updatedLayers = prevLayers.map(layer =>
                layer.id === layerId ? { ...layer, active: !layer.active } : layer
            );
            onLayersUpdate(updatedLayers); // Notify parent component of changes
            return updatedLayers;
        });
    }, [onLayersUpdate]);

    // Handle changing a layer's property (e.g., opacity)
    const handleLayerPropertyChange = useCallback((layerId: string, propertyName: string, value: any) => {
        setLayers(prevLayers => {
            const updatedLayers = prevLayers.map(layer =>
                layer.id === layerId
                    ? { ...layer, properties: { ...layer.properties, [propertyName]: value } }
                    : layer
            );
            onLayersUpdate(updatedLayers); // Notify parent component of changes
            return updatedLayers;
        });
    }, [onLayersUpdate]);

    return (
        <div className="p-4 bg-gray-800 rounded-lg shadow-lg text-gray-100 max-h-[80vh] overflow-y-auto custom-scrollbar">
            <h3 className="text-xl font-semibold mb-4 text-cyan-400">Globe Data Layers</h3>
            <p className="text-sm text-gray-400 mb-6">Toggle and configure data overlays for a comprehensive global view.</p>

            {Object.entries(groupedLayers).sort(([catA], [catB]) => catA.localeCompare(catB)).map(([category, categoryLayers]) => (
                <div key={category} className="mb-6 border-b border-gray-700 pb-4 last:border-b-0 last:pb-0">
                    <h4 className="text-lg font-medium mb-3 flex items-center text-white">
                        {category === 'Financial' && <span className="mr-2 text-green-400">💰</span>}
                        {category === 'Logistical' && <span className="mr-2 text-yellow-400">🚚</span>}
                        {category === 'Geopolitical' && <span className="mr-2 text-red-400">🌍</span>}
                        {category === 'Environmental' && <span className="mr-2 text-blue-400">🌿</span>}
                        {category === 'Social' && <span className="mr-2 text-purple-400">👥</span>}
                        {category === 'Health' && <span className="mr-2 text-pink-400">⚕️</span>}
                        {category === 'Technological' && <span className="mr-2 text-indigo-400">💻</span>}
                        {category}
                    </h4>
                    <div className="space-y-3">
                        {categoryLayers.map(layer => (
                            <div key={layer.id} className="bg-gray-700/50 p-3 rounded-md border border-gray-600">
                                <label htmlFor={`layer-${layer.id}`} className="flex items-center justify-between cursor-pointer">
                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id={`layer-${layer.id}`}
                                            checked={layer.active}
                                            onChange={() => handleToggleLayer(layer.id)}
                                            className="form-checkbox h-4 w-4 text-cyan-600 bg-gray-900 border-gray-500 rounded focus:ring-cyan-500"
                                        />
                                        <span className={`ml-3 font-medium ${layer.active ? 'text-white' : 'text-gray-400'}`}>
                                            {layer.name}
                                        </span>
                                    </div>
                                    <span className="text-xs text-gray-400">{layer.description.split('.')[0]}</span>
                                </label>
                                {layer.active && layer.properties && (
                                    <div className="mt-3 pl-7 space-y-2">
                                        {layer.properties.opacity !== undefined && (
                                            <div>
                                                <label htmlFor={`opacity-${layer.id}`} className="block text-xs font-medium text-gray-400">
                                                    Opacity: {(layer.properties.opacity * 100).toFixed(0)}%
                                                </label>
                                                <input
                                                    type="range"
                                                    id={`opacity-${layer.id}`}
                                                    min="0"
                                                    max="1"
                                                    step="0.05"
                                                    value={layer.properties.opacity}
                                                    onChange={(e) => handleLayerPropertyChange(layer.id, 'opacity', parseFloat(e.target.value))}
                                                    className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                                                />
                                            </div>
                                        )}
                                        {/* Add more property controls here as needed, e.g., color scheme picker */}
                                        {layer.properties.colorScheme && (
                                            <div className="flex items-center text-xs">
                                                <span className="text-gray-400 mr-2">Color:</span>
                                                <span className="w-4 h-4 rounded-full inline-block mr-2" style={{ backgroundColor: layer.properties.colorScheme }}></span>
                                                <span className="text-gray-500">{layer.properties.colorScheme}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default WeaverLayerControls;
```