```typescript
import React, { useState, useMemo, useCallback } from 'react';
import { useAIContext, AIContextState } from '@/context/AIContext'; 
import { PerformanceMetric, AuditLogEntry, EthicalGuideline, DigitalTwinSensorData } from '@/context/AIContext'; // Importing necessary types

// Placeholder UI Components (assuming minimal styling)
const Card: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
    <div className={`bg-gray-800 rounded-lg shadow-xl p-6 ${className}`}>
        <h3 className="text-xl font-semibold text-white mb-4 border-b border-gray-700 pb-2">{title}</h3>
        {children}
    </div>
);

const Button: React.FC<{ onClick: () => void; children: React.ReactNode; disabled?: boolean; className?: string; type?: 'button' | 'submit' }> = ({ onClick, children, disabled = false, className = '', type = 'button' }) => (
    <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={`px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition duration-150 ${className}`}
    >
        {children}
    </button>
);

const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={onClose}>
            <div className="bg-gray-800 rounded-xl shadow-2xl max-w-lg w-full" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl leading-none">&times;</button>
                </div>
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    );
};

// --- Helper Functions ---
const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

interface IndexDisplayProps {
    indexId: string;
    index: AIContextState['vectorDatabaseIndices'][string];
    onAddVectors: (indexId: string, dimension: number) => void;
}

const IndexDisplay: React.FC<IndexDisplayProps> = ({ indexId, index, onAddVectors }) => {
    return (
        <Card title={index.name} className="flex flex-col h-full border border-gray-700 hover:border-cyan-500 transition duration-150">
            <div className="flex-grow space-y-2 text-gray-300 text-sm">
                <p><strong>ID:</strong> {indexId}</p>
                <p><strong>Dimension:</strong> <span className="text-cyan-400 font-mono">{index.dimension}</span></p>
                <p><strong>Indexed Documents:</strong> <span className="font-semibold">{index.indexedDocumentCount.toLocaleString()}</span></p>
                <p><strong>Total Size:</strong> <span className="font-semibold">{formatBytes(index.size)}</span></p>
                <p><strong>Last Indexed:</strong> {new Date(index.lastIndexed).toLocaleString()}</p>
            </div>
            <div className="mt-4 flex justify-end">
                <Button onClick={() => onAddVectors(indexId, index.dimension)} className="bg-blue-600 hover:bg-blue-700">
                    + Simulate Indexing (100)
                </Button>
            </div>
        </Card>
    );
};

// --- New Index Form ---
interface NewIndexFormProps {
    onCreate: (name: string, dimension: number) => void;
    onClose: () => void;
    isLoading: boolean;
}

const NewIndexForm: React.FC<NewIndexFormProps> = ({ onCreate, onClose, isLoading }) => {
    const [name, setName] = useState('');
    const [dimension, setDimension] = useState(1536);
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            setError('Index name is required.');
            return;
        }
        if (dimension <= 0 || dimension % 1 !== 0) {
            setError('Dimension must be a positive integer.');
            return;
        }
        setError('');
        onCreate(name, dimension);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-300">Index Name</label>
                <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="mt-1 block w-full rounded-md border-gray-600 bg-gray-700 text-white shadow-sm p-2 focus:ring-cyan-500 focus:border-cyan-500"
                    placeholder="e.g., ProductCatalog_Embeddings"
                    disabled={isLoading}
                />
            </div>
            <div>
                <label htmlFor="dimension" className="block text-sm font-medium text-gray-300">Vector Dimension</label>
                <input
                    type="number"
                    id="dimension"
                    value={dimension}
                    onChange={(e) => setDimension(Math.floor(parseInt(e.target.value) || 0))}
                    required
                    min={1}
                    className="mt-1 block w-full rounded-md border-gray-600 bg-gray-700 text-white shadow-sm p-2 focus:ring-cyan-500 focus:border-cyan-500"
                    placeholder="1536"
                    disabled={isLoading}
                />
                <p className="text-xs text-gray-500 mt-1">Typical values: 768, 1024, 1536. Must match embedding model output.</p>
            </div>
            <div className="flex justify-end space-x-3 pt-2">
                <Button onClick={onClose} className="bg-gray-600 hover:bg-gray-500" disabled={isLoading}>Cancel</Button>
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? 'Creating...' : 'Create Index'}
                </Button>
            </div>
        </form>
    );
};


const VectorDbManagementPage: React.FC = () => {
    const { state, createVectorIndex, getEmbeddings, addVectorsToIndex } = useAIContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState('');

    const indices = state.vectorDatabaseIndices;

    const handleCreateIndex = useCallback(async (name: string, dimension: number) => {
        setIsLoading(true);
        setStatusMessage(`Attempting to create index '${name}'...`);
        try {
            await createVectorIndex(name, undefined, dimension);
            setIsModalOpen(false);
            setStatusMessage(`Index '${name}' created successfully!`);
        } catch (error) {
            console.error("Failed to create vector index:", error);
            setStatusMessage(`Error creating index: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            setIsLoading(false);
        }
    }, [createVectorIndex]);

    const handleAddVectors = useCallback(async (indexId: string, dimension: number) => {
        if (!window.confirm(`Simulate adding 100 vectors (Dimension: ${dimension}) to index ${indexId}? This requires embedding generation.`)) {
            return;
        }

        setIsLoading(true);
        setStatusMessage(`Starting simulation: Generating 100 vectors for index ${indexId} (Dim: ${dimension})...`);

        try {
            const numVectors = 100;
            const batchSize = 10;
            let allVectors: { id: string; vector: number[]; metadata: { source: string } }[] = [];
            
            for (let i = 0; i < numVectors / batchSize; i++) {
                setStatusMessage(`Generating and indexing batch ${i + 1} of ${numVectors / batchSize}...`);
                
                const batch = Array.from({ length: batchSize }).map((_, j) => ({
                    text: `document for index ${indexId} item ${(i * batchSize) + j}`,
                    id: `doc-${indexId}-${Date.now()}-${(i * batchSize) + j}`
                }));

                // Simulate fetching/generating embeddings
                const results = await Promise.all(batch.map(item => getEmbeddings(item.text, { dimension: dimension })));
                
                const vectors = results.map((res, j) => ({
                    id: batch[j].id,
                    vector: res.embeddings,
                    metadata: { source: 'simulated_data' }
                }));
                allVectors = allVectors.concat(vectors);
                
                // Simulate indexing delay
                await new Promise(resolve => setTimeout(resolve, 500)); 
            }
            
            await addVectorsToIndex(indexId, allVectors);
            setStatusMessage(`Successfully indexed ${allVectors.length} vectors into ${indexId}. Health metrics updated.`);

        } catch (error) {
            console.error("Failed to add vectors to index:", error);
            setStatusMessage(`Indexing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            setIsLoading(false);
            setTimeout(() => setStatusMessage(''), 5000); // Clear message after a delay
        }
    }, [addVectorsToIndex, getEmbeddings]);


    const sortedIndices = useMemo(() => {
        return Object.entries(indices).sort(([idA, indexA], [idB, indexB]) => {
            return indexB.lastIndexed.getTime() - indexA.lastIndexed.getTime();
        });
    }, [indices]);

    return (
        <div className="p-8 space-y-8 bg-gray-900 min-h-screen text-white">
            <header className="flex justify-between items-center border-b border-gray-700 pb-4">
                <h1 className="text-3xl font-bold tracking-wider">Vector Database Management</h1>
                <Button onClick={() => setIsModalOpen(true)}>
                    + Create New Index
                </Button>
            </header>

            {statusMessage && (
                <div className={`p-3 rounded text-sm ${isLoading ? 'bg-yellow-800 text-yellow-100' : (statusMessage.includes('Error') ? 'bg-red-800 text-red-100' : 'bg-cyan-800 text-cyan-100')} flex items-center space-x-2`}>
                    {isLoading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>}
                    <span>{statusMessage}</span>
                </div>
            )}

            <Card title="Current Vector Indices">
                {Object.keys(indices).length === 0 ? (
                    <p className="text-gray-400 italic">No vector indices found. Start by creating one!</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {sortedIndices.map(([id, index]) => (
                            <IndexDisplay
                                key={id}
                                indexId={id}
                                index={index}
                                onAddVectors={handleAddVectors}
                            />
                        ))}
                    </div>
                )}
            </Card>

            <Card title="Vector Index Health Metrics">
                <div className="space-y-4">
                    <div className="grid grid-cols-4 gap-4 text-sm font-medium text-gray-400 uppercase border-b border-gray-600 pb-2">
                        <span>Index Name</span>
                        <span className="text-center">Indexed Count</span>
                        <span className="text-center">Dimension</span>
                        <span className="text-right">Total Size</span>
                    </div>
                    <div className="space-y-3">
                        {sortedIndices.map(([id, index]) => (
                            <div key={id} className="grid grid-cols-4 gap-4 items-center p-2 text-sm hover:bg-gray-800/50 rounded">
                                <span className="text-white truncate">{index.name}</span>
                                <span className="text-center text-cyan-400">{index.indexedDocumentCount.toLocaleString()}</span>
                                <span className="text-center text-gray-300">{index.dimension}</span>
                                <span className="text-right text-gray-300">{formatBytes(index.size)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </Card>

            <Modal
                title="Create New Vector Index"
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            >
                <NewIndexForm
                    onCreate={handleCreateIndex}
                    onClose={() => setIsModalOpen(false)}
                    isLoading={isLoading}
                />
            </Modal>
        </div>
    );
};

export default VectorDbManagementPage;
```