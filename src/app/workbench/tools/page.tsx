```tsx
'use client';

import React, { useState, useCallback, useContext, useEffect, FC } from 'react';
import { AIContextProvider, AIContext, IAIContext, AIToolDescriptor, AILogLevel } from '@/context/AIContext';

// Helper Hook
const useAIContext = () => {
    const context = useContext(AIContext);
    if (!context) {
        throw new Error('useAIContext must be used within an AIContextProvider');
    }
    return context;
};

// Sub-component: Tool Form Modal
const ToolFormModal: FC<{
    tool?: AIToolDescriptor;
    onClose: () => void;
    onSave: (tool: AIToolDescriptor) => Promise<void>;
}> = ({ tool, onClose, onSave }) => {
    const [formData, setFormData] = useState<AIToolDescriptor>(
        tool || {
            id: `tool-${Date.now()}`,
            name: '',
            description: '',
            schema: { type: 'object', properties: { query: { type: 'string' } } },
            functionRef: '',
            accessRequired: [],
            usageCount: 0,
            lastUsed: new Date(),
            isLocal: true,
            version: '1.0',
            securityContext: { requiresMFA: false, auditLevel: AILogLevel.Info },
            capabilities: [],
        }
    );
    const [schemaString, setSchemaString] = useState(JSON.stringify(formData.schema, null, 2));
    const [isSaving, setIsSaving] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleArrayChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value.split(',').map(s => s.trim()).filter(Boolean) }));
    };


    const handleSchemaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setSchemaString(e.target.value);
        try {
            const parsedSchema = JSON.parse(e.target.value);
            setFormData(prev => ({ ...prev, schema: parsedSchema }));
        } catch (error) {
            // Ignore parse errors while typing
        }
    };
    
    const handleSecurityContextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        const checked = isCheckbox ? (e.target as HTMLInputElement).checked : false;

        setFormData(prev => ({
            ...prev,
            securityContext: {
                ...prev.securityContext,
                [name]: isCheckbox ? checked : value,
            }
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await onSave(formData);
            onClose();
        } catch (error) {
            console.error("Failed to save tool:", error);
            // Optionally, show an error message to the user
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-white mb-4">{tool ? 'Edit Tool' : 'Register New Tool'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Tool Name</label>
                            <input type="text" name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Function Reference</label>
                            <input type="text" name="functionRef" value={formData.functionRef} onChange={handleChange} required placeholder="e.g., searchWeb" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} required rows={2} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white" />
                    </div>
                     {/* Schema */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Argument Schema (JSON)</label>
                        <textarea value={schemaString} onChange={handleSchemaChange} rows={6} className="font-mono mt-1 block w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-white" />
                    </div>
                    {/* Configuration */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Access Required (comma-separated roles)</label>
                            <input type="text" name="accessRequired" value={formData.accessRequired.join(', ')} onChange={handleArrayChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Capabilities (comma-separated)</label>
                            <input type="text" name="capabilities" value={formData.capabilities.join(', ')} onChange={handleArrayChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Version</label>
                            <input type="text" name="version" value={formData.version} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white" />
                        </div>
                    </div>
                     {/* Location */}
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                             <input type="checkbox" id="isLocal" name="isLocal" checked={formData.isLocal} onChange={handleChange} className="h-4 w-4 text-cyan-600 bg-gray-700 border-gray-600 rounded focus:ring-cyan-500" />
                            <label htmlFor="isLocal" className="ml-2 block text-sm text-gray-300">Is Local</label>
                        </div>
                        {!formData.isLocal && (
                             <div className="flex-grow">
                                <label className="block text-sm font-medium text-gray-300">API Endpoint</label>
                                <input type="text" name="apiEndpoint" value={formData.apiEndpoint || ''} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white" />
                            </div>
                        )}
                    </div>
                     {/* Security */}
                     <fieldset className="border border-gray-600 p-4 rounded-md">
                        <legend className="text-sm font-medium text-gray-300 px-2">Security Context</legend>
                        <div className="flex items-center space-x-8">
                             <div className="flex items-center">
                                <input type="checkbox" id="requiresMFA" name="requiresMFA" checked={formData.securityContext.requiresMFA} onChange={handleSecurityContextChange} className="h-4 w-4 text-cyan-600 bg-gray-700 border-gray-600 rounded focus:ring-cyan-500" />
                                <label htmlFor="requiresMFA" className="ml-2 block text-sm text-gray-300">Requires MFA</label>
                            </div>
                            <div>
                                <label htmlFor="auditLevel" className="block text-sm font-medium text-gray-300">Audit Level</label>
                                <select id="auditLevel" name="auditLevel" value={formData.securityContext.auditLevel} onChange={handleSecurityContextChange} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white">
                                    {Object.values(AILogLevel).map(level => <option key={level} value={level}>{level}</option>)}
                                </select>
                            </div>
                        </div>
                    </fieldset>

                    {/* Actions */}
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-gray-600 text-white hover:bg-gray-500">Cancel</button>
                        <button type="submit" disabled={isSaving} className="px-4 py-2 rounded-md bg-cyan-600 text-white hover:bg-cyan-500 disabled:bg-cyan-800 disabled:cursor-not-allowed">
                            {isSaving ? 'Saving...' : 'Save Tool'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// Sub-component: Tool Test Modal
const ToolTestModal: FC<{
    tool: AIToolDescriptor;
    onClose: () => void;
}> = ({ tool, onClose }) => {
    const { callAgentTool } = useAIContext();
    const [args, setArgs] = useState('{}');
    const [result, setResult] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isTesting, setIsTesting] = useState(false);

    const handleTest = async () => {
        setIsTesting(true);
        setError(null);
        setResult(null);
        try {
            const parsedArgs = JSON.parse(args);
            // A placeholder agent ID is sufficient for testing the tool call mechanism
            const response = await callAgentTool('test-agent', tool.id, parsedArgs);
            setResult(JSON.stringify(response, null, 2));
        } catch (e: any) {
            setError(e.message || 'An unknown error occurred.');
        } finally {
            setIsTesting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50">
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-2xl" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-white mb-2">Test Tool: <span className="text-cyan-400">{tool.name}</span></h2>
                <p className="text-sm text-gray-400 mb-4">{tool.description}</p>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Schema</label>
                        <pre className="mt-1 bg-gray-900 p-3 rounded-md text-cyan-300 text-xs overflow-x-auto">
                            {JSON.stringify(tool.schema, null, 2)}
                        </pre>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Arguments (JSON)</label>
                        <textarea 
                            value={args}
                            onChange={(e) => setArgs(e.target.value)}
                            rows={5}
                            className="font-mono mt-1 block w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-white"
                        />
                    </div>
                    {(result || error) && (
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Result</label>
                            <pre className={`mt-1 p-3 rounded-md text-xs overflow-x-auto ${error ? 'bg-red-900/50 text-red-300' : 'bg-green-900/50 text-green-300'}`}>
                                {result || error}
                            </pre>
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-4 pt-6">
                    <button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-gray-600 text-white hover:bg-gray-500">Close</button>
                    <button onClick={handleTest} disabled={isTesting} className="px-4 py-2 rounded-md bg-cyan-600 text-white hover:bg-cyan-500 disabled:bg-cyan-800 disabled:cursor-not-allowed">
                        {isTesting ? 'Running...' : 'Run Test'}
                    </button>
                </div>
            </div>
        </div>
    );
};


// Main Page Component
const ToolsWorkbench: FC = () => {
    const { state, registerTool, unregisterTool, initializeAIContext } = useAIContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTool, setSelectedTool] = useState<AIToolDescriptor | undefined>(undefined);
    const [isTestModalOpen, setIsTestModalOpen] = useState(false);
    const [testTool, setTestTool] = useState<AIToolDescriptor | undefined>(undefined);

    useEffect(() => {
        // Ensure context is initialized if it's not already
        if (state.isInitializing) {
            initializeAIContext();
        }
    }, [state.isInitializing, initializeAIContext]);


    const handleRegister = () => {
        setSelectedTool(undefined);
        setIsModalOpen(true);
    };

    const handleEdit = (tool: AIToolDescriptor) => {
        setSelectedTool(tool);
        setIsModalOpen(true);
    };

    const handleDelete = useCallback(async (toolId: string) => {
        if (window.confirm('Are you sure you want to unregister this tool? This action cannot be undone.')) {
            await unregisterTool(toolId);
        }
    }, [unregisterTool]);

    const handleTest = (tool: AIToolDescriptor) => {
        setTestTool(tool);
        setIsTestModalOpen(true);
    };

    const handleSave = useCallback(async (tool: AIToolDescriptor) => {
        await registerTool(tool);
    }, [registerTool]);

    if (state.isInitializing) {
        return <div className="text-center text-gray-400 p-8">Initializing AI Context...</div>;
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-gray-900 min-h-screen text-white">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold">Tools Workbench</h1>
                    <button onClick={handleRegister} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg shadow-md">
                        Register New Tool
                    </button>
                </div>
                
                <p className="text-gray-400 mb-6">Manage the registry of tools available to AI agents. These tools extend agent capabilities by allowing them to interact with external systems and perform complex operations.</p>

                <div className="bg-gray-800 shadow-lg rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-700">
                            <thead className="bg-gray-700">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Name / Version</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Description</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Function Ref</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Usage</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Access</th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-gray-800 divide-y divide-gray-700">
                                {state.toolRegistry.length > 0 ? state.toolRegistry.map(tool => (
                                    <tr key={tool.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-white">{tool.name}</div>
                                            <div className="text-xs text-gray-400">v{tool.version}</div>
                                        </td>
                                        <td className="px-6 py-4 max-w-sm">
                                            <p className="text-sm text-gray-300 truncate">{tool.description}</p>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <code className="text-sm text-cyan-400 bg-gray-900 px-2 py-1 rounded">{tool.functionRef}</code>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-300">{tool.usageCount.toLocaleString()} calls</div>
                                            <div className="text-xs text-gray-500">Last used: {new Date(tool.lastUsed).toLocaleDateString()}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                            {tool.accessRequired.join(', ') || 'Public'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            <div className="flex justify-center items-center space-x-2">
                                                <button onClick={() => handleTest(tool)} className="text-green-400 hover:text-green-300" title="Test Tool">Test</button>
                                                <button onClick={() => handleEdit(tool)} className="text-cyan-400 hover:text-cyan-300" title="Edit Tool">Edit</button>
                                                <button onClick={() => handleDelete(tool.id)} className="text-red-500 hover:text-red-400" title="Delete Tool">Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={6} className="text-center py-8 text-gray-500">No tools registered.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {isModalOpen && <ToolFormModal tool={selectedTool} onClose={() => setIsModalOpen(false)} onSave={handleSave} />}
            {isTestModalOpen && testTool && <ToolTestModal tool={testTool} onClose={() => setIsTestModalOpen(false)} />}
        </div>
    );
};

// The final Page component that wraps everything in the provider
export default function ToolsPage() {
    return (
        <AIContextProvider>
            <ToolsWorkbench />
        </AIContextProvider>
    );
}
```