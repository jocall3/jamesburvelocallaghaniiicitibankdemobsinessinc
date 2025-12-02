<Create a new file `src/app/knowledge/graph/page.tsx` and populate it with the following code.>
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useAIContext } from '@/context/AIContext'; // Assuming AIContext is in '@/context/AIContext'
import { KnowledgeGraphNode, KnowledgeGraphEdge } from '@/types/AI'; // Assuming types are defined in '@/types/AI'
import ForceGraph2D from 'react-force-graph-2d';

// Dummy data generation for initial state or testing
const generateRandomNode = (): KnowledgeGraphNode => ({
    id: `node-${Math.random().toString(36).substring(7)}`,
    type: ['Concept', 'Entity', 'Event', 'Person', 'Organization', 'Tool'][Math.floor(Math.random() * 6)],
    label: `Node ${Math.random().toString(36).substring(7).slice(0, 6).toUpperCase()}`,
    properties: { description: `This is a simulated node of type ${'Concept'}` },
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    accessControl: ['public'],
    sourceSystem: 'simulated',
    confidenceScore: Math.random(),
    embeddingId: `emb-${Math.random().toString(36).substring(7)}`
});

const generateRandomEdge = (nodes: KnowledgeGraphNode[]): KnowledgeGraphEdge | null => {
    if (nodes.length < 2) return null;
    const source = nodes[Math.floor(Math.random() * nodes.length)];
    let target = nodes[Math.floor(Math.random() * nodes.length)];
    while (target.id === source.id) {
        target = nodes[Math.floor(Math.random() * nodes.length)];
    }
    return {
        id: `edge-${Math.random().toString(36).substring(7)}`,
        source: source.id,
        target: target.id,
        type: ['IS_A', 'HAS_PROPERTY', 'RELATED_TO', 'CAUSES', 'PRECEDES', 'IMPLEMENTS'][Math.floor(Math.random() * 6)],
        properties: { weight: Math.random() },
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(),
        confidenceScore: Math.random()
    };
};

const KnowledgeGraphExplorer: React.FC = () => {
    const { state: aiState, queryKnowledgeGraph, searchKnowledgeBase, addKnowledgeBaseEntry, updateKnowledgeBaseEntry, deleteKnowledgeBaseEntry } = useAIContext();
    const [nodes, setNodes] = useState<KnowledgeGraphNode[]>([]);
    const [edges, setEdges] = useState<KnowledgeGraphEdge[]>([]);
    const [query, setQuery] = useState('');
    const [currentNode, setCurrentNode] = useState<KnowledgeGraphNode | null>(null);
    const [nodeData, setNodeData] = useState<Record<string, any> | null>(null);
    const [isNodeModalOpen, setIsNodeModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const graphRef = useRef<any>(null); // For interacting with the ForceGraph component

    // Fetch initial graph data or use dummy data if unavailable
    useEffect(() => {
        if (aiState.knowledgeGraph.nodes.length > 0 || aiState.knowledgeGraph.edges.length > 0) {
            setNodes(aiState.knowledgeGraph.nodes);
            setEdges(aiState.knowledgeGraph.edges);
        } else {
            // Fallback to dummy data if context is empty
            const dummyNodes = Array.from({ length: 30 }, generateRandomNode);
            const dummyEdges = Array.from({ length: 40 }, () => generateRandomEdge(dummyNodes)).filter((e): e is KnowledgeGraphEdge => e !== null);
            setNodes(dummyNodes);
            setEdges(dummyEdges);
        }
    }, [aiState.knowledgeGraph.nodes, aiState.knowledgeGraph.edges]);

    const handleSearch = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;
        setIsLoading(true);
        try {
            // Query the knowledge graph directly for nodes/edges matching the query
            // For simplicity, let's assume queryKnowledgeGraph can also perform semantic search on nodes/labels
            const graphData = await queryKnowledgeGraph(query, 'NaturalLanguage'); // NaturalLanguage is a placeholder for semantic query
            if (graphData) {
                setNodes(graphData.nodes);
                setEdges(graphData.edges);
                // Optionally highlight search results
                graphRef.current?.zoomToFit(500);
            } else {
                // As a fallback or alternative, search knowledge base and try to link
                const kbResults = await searchKnowledgeBase(query, { limit: 10 });
                // For simplicity, just log KB results. In a real app, you'd convert KB entries to nodes/edges.
                console.log("KB Search Results (potential nodes/edges):", kbResults);
            }
        } catch (error) {
            console.error("Error querying knowledge graph:", error);
            // Handle error display
        } finally {
            setIsLoading(false);
        }
    }, [query, queryKnowledgeGraph, searchKnowledgeBase]);

    const handleNodeClick = useCallback((node: KnowledgeGraphNode) => {
        setCurrentNode(node);
        setIsNodeModalOpen(true);
        // Fetch detailed data if available (e.g., from AI context or other sources)
        setNodeData({ ...node, relatedEntries: aiState.knowledgeBases.filter(kb => kb.tags.includes(node.type.toLowerCase()) || kb.tags.some(t => node.label.toLowerCase().includes(t))) });
    }, [aiState.knowledgeBases]);

    const handleNodeModalClose = () => {
        setIsNodeModalOpen(false);
        setCurrentNode(null);
        setNodeData(null);
    };

    // Placeholder functions for node editing - would typically use modals and context APIs
    const handleSaveNode = async (updatedNode: Partial<KnowledgeGraphNode>) => {
        console.log("Saving node:", updatedNode);
        // Assume updateKnowledgeGraphNode exists in AIContext or similar
        // const newNode = await updateKnowledgeGraphNode(currentNode!.id, updatedNode);
        // setNodes(prev => prev.map(n => n.id === currentNode!.id ? newNode : n));
        // For now, just update local state for modal closure
        setCurrentNode(prev => prev ? { ...prev, ...updatedNode, updatedAt: new Date() } as KnowledgeGraphNode : null);
        handleNodeModalClose();
    };

    const handleAddNode = () => {
        const newNode = generateRandomNode();
        setNodes(prev => [...prev, newNode]);
        console.log("Added new node:", newNode);
    };

    const handleDeleteNode = (nodeId: string) => {
        setNodes(prev => prev.filter(n => n.id !== nodeId));
        setEdges(prev => prev.filter(e => e.source !== nodeId && e.target !== nodeId));
        if (currentNode?.id === nodeId) {
            handleNodeModalClose();
        }
        console.log("Deleted node:", nodeId);
    };

    // Configure the ForceGraph component
    const graphData = useMemo(() => ({ nodes, links: edges }), [nodes, edges]);

    return (
        <div className="p-6 bg-gray-900 text-gray-300 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-4xl font-bold text-white">Knowledge Graph Explorer</h1>
                <form onSubmit={handleSearch} className="flex items-center space-x-3">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search nodes or concepts..."
                        className="p-2 rounded bg-gray-700/50 border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
                    />
                    <button type="submit" className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md font-medium flex items-center space-x-2">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        <span>Search</span>
                    </button>
                    <button onClick={() => { setNodes([]); setEdges([]); queryKnowledgeGraph('reset_graph_query').then(data => { setNodes(data.nodes); setEdges(data.edges); }); }} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md font-medium">Reset</button>
                </form>
                <button onClick={handleAddNode} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md font-medium flex items-center space-x-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                    <span>Add Node</span>
                </button>
            </div>

            <div className="border border-gray-700 rounded-lg overflow-hidden shadow-lg bg-gray-800 h-[70vh]">
                {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-900/75 z-10">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
                    </div>
                )}
                <ForceGraph2D
                    ref={graphRef}
                    graphData={graphData}
                    width={1200} // Consider dynamic width/height or use a container
                    height={700}
                    nodeId="id"
                    nodeLabel="label"
                    // Use a function to render custom node content
                    nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
                        const label = node.label || node.id;
                        const fontSize = 12 / globalScale;
                        ctx.font = `${fontSize}px Sans-Serif`;
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillStyle = 'white';
                        ctx.fillText(label, node.x ?? 0, node.y ?? 0);

                        // Draw node type indicator (e.g., a small colored circle)
                        ctx.beginPath();
                        let color = '#cccccc'; // Default color
                        if (node.type === 'Concept') color = '#3b82f6'; // Blue
                        else if (node.type === 'Entity') color = '#10b981'; // Green
                        else if (node.type === 'Event') color = '#f59e0b'; // Orange
                        else if (node.type === 'Person') color = '#8b5cf6'; // Purple
                        else if (node.type === 'Organization') color = '#60a5fa'; // Light Blue
                        else if (node.type === 'Tool') color = '#eab308'; // Yellow
                        
                        ctx.arc(node.x ?? 0, node.y ?? 0, 5 / globalScale, 0, 2 * Math.PI);
                        ctx.fillStyle = color;
                        ctx.fill();
                    }}
                    nodeAutoColorPaint={node => {
                        // Basic coloring based on type, can be customized further
                        if (node.type === 'Concept') return '#3b82f6';
                        if (node.type === 'Entity') return '#10b981';
                        if (node.type === 'Event') return '#f59e0b';
                        if (node.type === 'Person') return '#8b5cf6';
                        if (node.type === 'Organization') return '#60a5fa';
                        if (node.type === 'Tool') return '#eab308';
                        return '#cccccc';
                    }}
                    onNodeClick={handleNodeClick}
                    linkDirectionalParticles={2} // Number of particles moving along the link
                    linkDirectionalParticleSpeed={0.005}
                    linkWidth={1}
                    linkCurvature={0.1}
                    linkHoverPrecision={10} // Higher precision for hovering over links
                    onLinkHover={hoveredLink => { if (graphRef.current && hoveredLink) graphRef.current.graphData().nodes.forEach((node: any) => { if (node.id === hoveredLink.source.id || node.id === hoveredLink.target.id) node.fx = node.x; node.fy = node.y; }); else graphRef.current?.nodeRelSize(1); }}
                    onNodeHover={hoveredNode => { if (graphRef.current && hoveredNode) { graphRef.current.emitParticle([(hoveredNode as any).x, (hoveredNode as any).y]); } }}
                />
            </div>

            {/* Node Detail Modal */}
            {currentNode && (
                <div className={`fixed inset-0 z-50 ${isNodeModalOpen ? 'flex' : 'hidden'} items-center justify-center bg-black bg-opacity-70`} onClick={handleNodeModalClose}>
                    <div className="bg-gray-800 p-6 rounded-lg shadow-2xl w-4/5 max-w-3xl max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center border-b border-gray-700 pb-3 mb-4">
                            <h3 className="text-xl font-semibold text-white">{currentNode.label} ({currentNode.type})</h3>
                            <button onClick={handleNodeModalClose} className="text-gray-400 hover:text-white">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <div className="space-y-4">
                            <p><span className="font-medium text-gray-400">ID:</span> <span className="text-white">{currentNode.id}</span></p>
                            <p><span className="font-medium text-gray-400">Type:</span> <span className="text-white">{currentNode.type}</span></p>
                            <p><span className="font-medium text-gray-400">Source:</span> <span className="text-white">{currentNode.sourceSystem}</span></p>
                            <p><span className="font-medium text-gray-400">Confidence:</span> <span className="text-white">{currentNode.confidenceScore?.toFixed(2)}</span></p>
                            <p><span className="font-medium text-gray-400">Embedding ID:</span> <span className="text-white">{currentNode.embeddingId || 'N/A'}</span></p>

                            {nodeData?.properties && (
                                <>
                                    <h4 className="text-lg font-semibold text-white">Properties</h4>
                                    <pre className="bg-gray-700 p-3 rounded text-sm whitespace-pre-wrap text-gray-300">{JSON.stringify(nodeData.properties, null, 2)}</pre>
                                </>
                            )}
                            {nodeData?.relatedEntries && nodeData.relatedEntries.length > 0 && (
                                <>
                                    <h4 className="text-lg font-semibold text-white">Related KB Entries</h4>
                                    <ul className="list-disc list-inside text-sm text-blue-400">
                                        {nodeData.relatedEntries.map((entry: any, index: number) => (
                                            <li key={index} className="hover:underline cursor-pointer" onClick={() => window.open(entry.sourceUrl || '#', '_blank')}>{entry.title}</li>
                                        ))}
                                    </ul>
                                </>
                            )}
                        </div>
                        <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-700">
                            <button onClick={() => handleDeleteNode(currentNode.id)} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-sm font-medium flex items-center space-x-2">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                <span>Delete Node</span>
                            </button>
                            {/* Add Edit Node functionality here if needed */}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default KnowledgeGraphExplorer;
