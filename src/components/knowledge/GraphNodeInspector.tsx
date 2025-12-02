import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { KnowledgeGraphNode, KnowledgeGraphEdge } from './AIContext'; // Assuming these types are exported from AIContext or a shared types file
import { useAIContext } from './AIContext'; // Hook to access AIContext
import { formatDate } from '../utils'; // Assuming formatDate utility exists

interface GraphNodeInspectorProps {
    node: KnowledgeGraphNode | null;
    onClose: () => void;
    onEditNode: (node: KnowledgeGraphNode) => void;
    onDeleteNode: (nodeId: string) => void;
    relatedEdges: KnowledgeGraphEdge[];
    onSelectEdge: (edge: KnowledgeGraphEdge) => void;
    onAddEdge: (sourceId: string, targetId: string) => void;
}

const GraphNodeInspector: React.FC<GraphNodeInspectorProps> = ({
    node,
    onClose,
    onEditNode,
    onDeleteNode,
    relatedEdges,
    onSelectEdge,
    onAddEdge,
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedNode, setEditedNode] = useState<KnowledgeGraphNode | null>(null);
    const [newEdgeTarget, setNewEdgeTarget] = useState('');

    const { state: aiContextState } = useAIContext(); // Accessing global AI state if needed

    useEffect(() => {
        if (node) {
            setEditedNode({ ...node });
        } else {
            setIsEditing(false);
            setEditedNode(null);
        }
    }, [node]);

    const handleFieldChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setEditedNode(prev => prev ? { ...prev, [name]: value } : null);
    }, []);

    const handlePropertiesChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setEditedNode(prev => prev ? { ...prev, properties: { ...prev.properties, [name]: value } } : null);
    }, []);

    const handleSave = useCallback(() => {
        if (editedNode) {
            onEditNode(editedNode);
            setIsEditing(false);
        }
    }, [editedNode, onEditNode]);

    const handleCancelEdit = useCallback(() => {
        setIsEditing(false);
        setEditedNode(node);
    }, [node]);

    const handleAddEdge = useCallback(() => {
        if (editedNode && newEdgeTarget.trim()) {
            onAddEdge(editedNode.id, newEdgeTarget.trim());
            setNewEdgeTarget('');
        }
    }, [editedNode, newEdgeTarget, onAddEdge]);

    if (!node) return null;

    return (
        <div className="fixed inset-0 bg-black/70 z-40 flex justify-end">
            <div className="w-96 bg-gray-800 text-gray-300 p-6 shadow-xl flex flex-col overflow-y-auto">
                <div className="flex justify-between items-center border-b border-gray-700 pb-4 mb-4">
                    <h3 className="text-lg font-semibold text-white">
                        {isEditing ? 'Editing Node' : 'Node Inspector'}
                    </h3>
                    <div className="flex space-x-2">
                        {!isEditing && (
                            <button onClick={() => setIsEditing(true)} className="text-cyan-500 hover:text-cyan-400">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                            </button>
                        )}
                        <button onClick={onClose} className="text-gray-400 hover:text-white">
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                </div>

                {isEditing && editedNode ? (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium">Node ID</label>
                            <input type="text" value={editedNode.id} readOnly className="input-disabled" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Type</label>
                            <input type="text" name="type" value={editedNode.type} onChange={handleFieldChange} className="input-field" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Label</label>
                            <input type="text" name="label" value={editedNode.label} onChange={handleFieldChange} className="input-field" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Source System</label>
                            <input type="text" name="sourceSystem" value={editedNode.sourceSystem} onChange={handleFieldChange} className="input-field" />
                        </div>
                         <div>
                            <label className="block text-sm font-medium">Confidence Score</label>
                            <input type="number" name="confidenceScore" value={editedNode.confidenceScore ?? ''} onChange={(e) => handleFieldChange(e as any)} className="input-field" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Properties</label>
                            <div className="bg-gray-700 p-3 rounded-md">
                                {Object.entries(editedNode.properties || {}).map(([key, value]) => (
                                    <div key={key} className="flex items-center mb-2 space-x-2">
                                        <input type="text" name={key} value={key} readOnly className="input-field w-1/3" />
                                        <input type="text" name={key} value={value as string} onChange={handlePropertiesChange} className="input-field flex-grow" />
                                    </div>
                                ))}
                                {/* Add ability to add new properties */}
                                <button onClick={() => setEditedNode(prev => prev ? { ...prev, properties: { ...(prev.properties || {}), [`new_prop_${Date.now()}`]: '' } } : null)} className="mt-2 text-cyan-500 hover:text-cyan-400 text-sm">Add Property</button>
                            </div>
                        </div>

                        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-700">
                            <button onClick={handleCancelEdit} className="px-4 py-2 text-sm font-medium text-gray-300 rounded-md border border-gray-600 hover:bg-gray-700">Cancel</button>
                            <button onClick={handleSave} className="px-4 py-2 text-sm font-medium bg-cyan-600 text-white rounded-md hover:bg-cyan-700">Save</button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="text-lg font-semibold text-white flex items-center justify-between">
                            <span>{node.label}</span>
                            <span>(ID: {node.id})</span>
                        </div>
                        <div className="text-sm">Type: <span className="text-cyan-400">{node.type}</span></div>
                        <div className="text-sm">Source: <span className="text-cyan-400">{node.sourceSystem}</span></div>
                        {node.confidenceScore !== undefined && (
                             <div className="text-sm">Confidence: <span className="text-cyan-400">{node.confidenceScore.toFixed(2)}</span></div>
                        )}

                        <div className="border-t border-gray-700 pt-4">
                            <h4 className="text-md font-semibold text-white mb-2">Properties</h4>
                            {Object.entries(node.properties || {}).length > 0 ? (
                                <div className="bg-gray-700/50 p-3 rounded-md">
                                    {Object.entries(node.properties).map(([key, value]) => (
                                        <div key={key} className="flex justify-between text-sm mb-1">
                                            <span className="text-gray-400">{key}:</span>
                                            <span className="text-white">{String(value)}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-sm">No properties defined.</p>
                            )}
                        </div>

                        <div className="border-t border-gray-700 pt-4">
                            <h4 className="text-md font-semibold text-white mb-2 flex justify-between items-center">
                                <span>Related Edges ({relatedEdges.length})</span>
                                <button onClick={() => setIsEditing(true)} className="text-cyan-500 hover:text-cyan-400 text-sm">Edit</button>
                            </h4>
                            {relatedEdges.length > 0 ? (
                                <div className="max-h-64 overflow-y-auto">
                                    {relatedEdges.map(edge => (
                                        <div
                                            key={edge.id}
                                            className="flex justify-between items-center p-2 mb-1 bg-gray-700/50 rounded-md text-sm cursor-pointer hover:bg-gray-600"
                                            onClick={() => onSelectEdge(edge)}
                                        >
                                            <span>{edge.type} ({edge.source} -> {edge.target})</span>
                                            <span className="text-gray-400">{formatDate(edge.createdAt).split(',')[0]}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-sm">No related edges found.</p>
                            )}
                            <div className="mt-3 flex items-center space-x-2">
                                <input
                                    type="text"
                                    placeholder="Target Node ID for new edge..."
                                    value={newEdgeTarget}
                                    onChange={(e) => setNewEdgeTarget(e.target.value)}
                                    className="input-field flex-grow text-sm p-2"
                                />
                                <button onClick={handleAddEdge} disabled={!newEdgeTarget.trim()} className="px-3 py-1 bg-cyan-600 text-white rounded-md text-sm disabled:opacity-50">
                                    Add Edge
                                </button>
                            </div>
                        </div>

                        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-700">
                            <button onClick={() => onDeleteNode(node.id)} className="px-4 py-2 text-sm font-medium text-red-400 rounded-md border border-red-600 hover:bg-red-700">Delete Node</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Basic input styling helper
const inputStyles = `
    bg-gray-700/50 p-2 border border-gray-600 rounded-md text-white focus:ring-cyan-500 focus:border-cyan-500
`;
// Apply styles directly in JSX
const inputFieldClass = `
    ${inputStyles}
`;
const inputDisabledClass = `
    ${inputStyles} text-gray-500 cursor-not-allowed
`;
// Add these classes to the input elements in the component

export default GraphNodeInspector;