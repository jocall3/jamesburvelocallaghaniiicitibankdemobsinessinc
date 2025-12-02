```typescript
import React, { useState, useEffect, useCallback, useRef, useContext } from 'react';
import {
    Card,
    ExportedModal,
    ExportedTable,
    generatePaginationControls,
    formatDate,
    formatCurrency,
    debounce
} from '../common'; // Assuming common components are in '../common'
import {
    KnowledgeBaseEntry,
    AIModelConfig,
    AIContextState,
    IAIContext,
    SkillCategory,
    AIModelType,
    DataPrivacyLevel,
    AILogLevel,
    EthicsPrinciple,
    KnowledgeGraphNode,
    KnowledgeGraphEdge,
    SearchOptions
} from '../../types'; // Adjust path as needed for types
import { AIContext } from '../../context/AIContext'; // Adjust path as needed for context
import { IconEdit, IconDelete, IconPlus, IconLightBulb, IconPaperAirplane, IconCloudUpload, IconTag } from '../icons'; // Assuming icons are available

// Mock API or service functions for AI interactions (replace with actual API calls)
const mockAIService = {
    summarizeText: async (text: string, options?: { maxLength?: number; style?: string }): Promise<string> => {
        console.log(`Mock AI: Summarizing text (maxLength: ${options?.maxLength || 'auto'})...`);
        await new Promise(resolve => setTimeout(resolve, 500));
        const summary = text.length > (options?.maxLength || 100) ? text.substring(0, options?.maxLength || 100) + '...' : text;
        return `AI Summary: ${summary}`;
    },
    generateTags: async (text: string, options?: { count?: number }): Promise<string[]> => {
        console.log(`Mock AI: Generating tags for text (count: ${options?.count || 5})...`);
        await new Promise(resolve => setTimeout(resolve, 400));
        const allTags = ['AI', 'Knowledge Management', 'Editor', 'Documentation', 'Content Creation', 'User Experience', 'Data', 'Information'];
        const generated = Array.from({ length: options?.count || 5 }).map(() => allTags[Math.floor(Math.random() * allTags.length)]);
        return Array.from(new Set(generated)); // Return unique tags
    },
    getKeywords: async (text: string): Promise<string[]> => {
        console.log("Mock AI: Extracting keywords...");
        await new Promise(resolve => setTimeout(resolve, 300));
        const keywords = text.toLowerCase().match(/\b\w{4,}\b/g) || []; // Simple keyword extraction
        return Array.from(new Set(keywords)).slice(0, 5);
    }
};

interface KnowledgeBaseEditorProps {
    entry?: KnowledgeBaseEntry;
    onSave: (entry: KnowledgeBaseEntry) => Promise<void>;
    onCancel: () => void;
    isLoading?: boolean;
}

export const KnowledgeBaseEditor: React.FC<KnowledgeBaseEditorProps> = ({ entry, onSave, onCancel, isLoading }) => {
    const aiContext = useContext(AIContext);
    if (!aiContext) throw new Error("KnowledgeBaseEditor must be used within an AIContextProvider");

    const {
        state: aiState,
        searchKnowledgeBase,
        generateText: generateAIDescription,
        generateTags: generateAITags,
        getEmbeddings
    } = aiContext;

    const [title, setTitle] = useState(entry?.title || '');
    const [content, setContent] = useState(entry?.content || '');
    const [tags, setTags] = useState<string[]>(entry?.tags || []);
    const [currentEntry, setCurrentEntry] = useState<KnowledgeBaseEntry | undefined>(entry);
    const [editingDescription, setEditingDescription] = useState<boolean>(false);
    const [description, setDescription] = useState<string>(entry?.summary || '');
    const [showAISettings, setShowAISettings] = useState<boolean>(false);
    const [aiOptions, setAIOptions] = useState({
        summaryLength: 150,
        tagCount: 5,
        useSemanticSearch: false
    });

    const editorRef = useRef<any>(null); // Assuming a rich text editor library might use a ref

    // Effect to update state when entry prop changes
    useEffect(() => {
        setTitle(entry?.title || '');
        setContent(entry?.content || '');
        setTags(entry?.tags || []);
        setDescription(entry?.summary || '');
        setCurrentEntry(entry);
    }, [entry]);

    const debouncedSave = useCallback(debounce(async (currentContent: string) => {
        if (!currentEntry || !title) return; // Only save if entry exists and has a title

        const updatedEntry: KnowledgeBaseEntry = {
            ...currentEntry,
            title: title,
            content: currentContent,
            tags: tags,
            updatedAt: new Date(),
            summary: description, // Save the current description
            // Other fields might be set on save if they are editable
        };
        await onSave(updatedEntry);
    }, 1000), [currentEntry, title, tags, description, onSave]);

    const handleContentChange = (newContent: string) => {
        setContent(newContent);
        debouncedSave(newContent);
    };

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTitle(e.target.value);
        if (currentEntry) {
            debouncedSave(content); // Trigger save on title change if entry exists
        }
    };

    const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value.endsWith(',') || value.endsWith(' ')) {
            const tag = value.replace(/,/g, '').trim();
            if (tag && !tags.includes(tag)) {
                setTags([...tags, tag]);
                e.target.value = ''; // Clear input after adding tag
            } else if (tag) {
                e.target.value = ''; // Clear if tag already exists
            }
        } else {
            // For single tag input, direct update is fine
            // If comma-separated input, this will handle intermediate values
            setTags(prevTags => {
                const currentTags = prevTags.filter(t => t !== value.replace(/,/g, '').trim()); // Remove if it's an attempt to re-add existing
                if (value.endsWith(',') || value.endsWith(' ')) {
                    const tagToAdd = value.replace(/,/g, '').trim();
                    if (tagToAdd && !currentTags.includes(tagToAdd)) {
                        return [...currentTags, tagToAdd];
                    }
                }
                return currentTags;
            });
        }
    };

    const removeTag = (tagToRemove: string) => {
        setTags(tags.filter(tag => tag !== tagToRemove));
        if (currentEntry) debouncedSave(content);
    };

    const handleGenerateDescription = async () => {
        if (!content.trim()) {
            alert('Please add some content before generating a description.');
            return;
        }
        try {
            const summary = await mockAIService.summarizeText(content, { maxLength: aiOptions.summaryLength });
            setDescription(summary);
            if (currentEntry) debouncedSave(content); // Save with updated description
        } catch (error) {
            console.error("Error generating description:", error);
            alert('Failed to generate description. Please try again.');
        }
    };

    const handleGenerateTags = async () => {
        if (!content.trim()) {
            alert('Please add some content before generating tags.');
            return;
        }
        try {
            const generatedTags = await mockAIService.generateTags(content, { count: aiOptions.tagCount });
            setTags(prev => Array.from(new Set([...prev, ...generatedTags]))); // Add unique generated tags
        } catch (error) {
            console.error("Error generating tags:", error);
            alert('Failed to generate tags. Please try again.');
        }
    };

    const handleSaveEntry = async () => {
        if (!title.trim() || !content.trim()) {
            alert('Title and content cannot be empty.');
            return;
        }
        const finalEntry: KnowledgeBaseEntry = {
            ...(entry || {}), // Use existing entry data if available
            id: currentEntry?.id || `kb-${Date.now()}`,
            title: title,
            content: content,
            tags: tags,
            summary: description,
            // Other fields like privacyLevel, classification, etc., could be added here if editable
            privacyLevel: currentEntry?.privacyLevel || DataPrivacyLevel.Private,
            classification: currentEntry?.classification || ['General'],
            reviewStatus: currentEntry?.reviewStatus || 'draft',
            createdAt: currentEntry?.createdAt || new Date(),
            updatedAt: new Date(),
            versionHistory: currentEntry?.versionHistory || [{ version: 1, contentHash: 'initial', changedBy: 'system', changedAt: new Date(), changeSummary: 'Initial content' }]
        };
        await onSave(finalEntry);
    };

    const handleAICall = async (type: 'description' | 'tags') => {
        if (type === 'description') {
            await handleGenerateDescription();
        } else if (type === 'tags') {
            await handleGenerateTags();
        }
    };

    const aiSettingsControls = (
        <div className="p-4 border-t border-gray-700 mt-4 space-y-3">
            <div className="flex justify-between items-center">
                <h4 className="text-lg font-semibold text-white">AI Assistance Settings</h4>
                <button onClick={() => setShowAISettings(!showAISettings)} className="text-gray-400 hover:text-white">
                    {showAISettings ? <IconDelete /> : <IconEdit />}
                </button>
            </div>
            {showAISettings && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Summary Length (chars)</label>
                        <input type="number" value={aiOptions.summaryLength} onChange={(e) => setAIOptions({ ...aiOptions, summaryLength: parseInt(e.target.value) || 150 })} min="50" max="500"
                            className="mt-1 block w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Number of Tags</label>
                        <input type="number" value={aiOptions.tagCount} onChange={(e) => setAIOptions({ ...aiOptions, tagCount: parseInt(e.target.value) || 5 })} min="1" max="10"
                            className="mt-1 block w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md" />
                    </div>
                </div>
            )}
        </div>
    );

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <input
                    type="text"
                    value={title}
                    onChange={handleTitleChange}
                    placeholder="Knowledge Base Article Title"
                    className="text-2xl font-bold bg-transparent border-b border-gray-700 text-white w-full p-2 focus:outline-none focus:border-cyan-500"
                    required
                />
                <div className="flex space-x-3">
                    <button onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-300 rounded-md border border-gray-600 hover:bg-gray-700">Cancel</button>
                    <button onClick={handleSaveEntry} disabled={isLoading || !title.trim() || !content.trim()} className="px-4 py-2 text-sm font-medium bg-cyan-600 text-white rounded-md hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed">
                        {isLoading ? 'Saving...' : (entry ? 'Update Entry' : 'Save Entry')}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Content Editor Area */}
                <div className="md:col-span-2">
                    <div className="bg-gray-800 p-4 rounded-lg">
                        <label className="block text-sm font-medium text-gray-400 mb-2">Content</label>
                        <textarea
                            ref={editorRef}
                            value={content}
                            onChange={(e) => handleContentChange(e.target.value)}
                            placeholder="Write your knowledge base article here..."
                            rows={20}
                            className="w-full bg-transparent border border-gray-700 p-3 rounded-md text-gray-200 focus:outline-none focus:ring-cyan-500 focus:border-cyan-500"
                        />
                    </div>
                </div>

                {/* Sidebar for Tags, AI Assist, and Metadata */}
                <div className="space-y-4">
                    {/* AI Assistance Section */}
                    <Card title="AI Assistance">
                        <div className="grid grid-cols-2 gap-4">
                            <button onClick={() => handleAICall('description')} disabled={isLoading || !content.trim()}
                                className="px-3 py-2 bg-cyan-700 hover:bg-cyan-800 text-white rounded-md text-sm font-medium flex items-center justify-center space-x-2 disabled:opacity-50">
                                <IconLightBulb /> <span>Generate Description</span>
                            </button>
                            <button onClick={() => handleAICall('tags')} disabled={isLoading || !content.trim()}
                                className="px-3 py-2 bg-cyan-700 hover:bg-cyan-800 text-white rounded-md text-sm font-medium flex items-center justify-center space-x-2 disabled:opacity-50">
                                <IconTag /> <span>Generate Tags</span>
                            </button>
                        </div>
                        {aiSettingsControls}
                    </Card>

                    {/* Tags Section */}
                    <Card title="Tags">
                        <div className="flex flex-wrap gap-2 mb-3">
                            {tags.map(tag => (
                                <span key={tag} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-700 text-blue-100">
                                    {tag}
                                    <button onClick={() => removeTag(tag)} className="ml-1 text-blue-300 hover:text-blue-100">
                                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                                    </button>
                                </span>
                            ))}
                        </div>
                        <input
                            type="text"
                            placeholder="Add tags (separate by comma)"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ',' || e.key === ' ') {
                                    e.preventDefault();
                                    const tag = e.currentTarget.value.replace(/,/g, '').trim();
                                    if (tag && !tags.includes(tag)) {
                                        setTags([...tags, tag]);
                                        e.currentTarget.value = '';
                                    }
                                }
                            }}
                            className="w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md text-white placeholder-gray-400"
                        />
                    </Card>

                    {/* Description/Summary Section */}
                    <Card title="Summary / Description">
                        <div className="flex flex-col">
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="A brief summary of the article..."
                                rows={5}
                                className="w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md text-gray-200 focus:outline-none focus:ring-cyan-500 focus:border-cyan-500"
                            />
                            <div className="flex justify-end mt-2">
                                <button onClick={() => handleAICall('description')} disabled={isLoading || !content.trim()} className="text-sm text-cyan-400 hover:text-cyan-300 disabled:opacity-50">
                                    Generate with AI
                                </button>
                            </div>
                        </div>
                    </Card>

                    {/* Metadata Section */}
                    <Card title="Metadata">
                        <div className="text-sm space-y-2">
                            <p><span className="text-gray-400">Status:</span> <span className="text-white font-semibold">{currentEntry?.reviewStatus || 'Draft'}</span></p>
                            <p><span className="text-gray-400">Privacy:</span> <span className="text-white font-semibold">{currentEntry?.privacyLevel || DataPrivacyLevel.Private}</span></p>
                            <p><span className="text-gray-400">Created:</span> <span className="text-white font-semibold">{currentEntry?.createdAt ? formatDate(currentEntry.createdAt) : 'N/A'}</span></p>
                            <p><span className="text-gray-400">Last Modified:</span> <span className="text-white font-semibold">{currentEntry?.updatedAt ? formatDate(currentEntry.updatedAt) : 'N/A'}</span></p>
                            <p><span className="text-gray-400">Version:</span> <span className="text-white font-semibold">{currentEntry?.versionHistory?.length || 1}</span></p>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

interface KnowledgeBaseViewProps {
    // Potentially props for filtering or initial data loading if not handled by context
}

export const KnowledgeBaseView: React.FC<KnowledgeBaseViewProps> = () => {
    const aiContext = useContext(AIContext);
    if (!aiContext) throw new Error("KnowledgeBaseView must be used within an AIContextProvider");

    const {
        state: aiState,
        searchKnowledgeBase,
        addKnowledgeBaseEntry,
        updateKnowledgeBaseEntry,
        deleteKnowledgeBaseEntry,
        getEmbeddings // For potential future use: generate embeddings on save
    } = aiContext;

    const [entries, setEntries] = useState<KnowledgeBaseEntry[]>([]);
    const [isEditorModalOpen, setEditorModalOpen] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState<KnowledgeBaseEntry | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);
    const [sortKey, setSortKey] = useState('title');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
    const [searchTerm, setSearchTerm] = useState('');

    const fetchEntries = useCallback(async () => {
        setIsLoading(true);
        try {
            // Simulate fetching from mock data or API
            const fetchedEntries = await searchKnowledgeBase('', { limit: 1000 }); // Fetch all for mock
            setEntries(fetchedEntries);
        } catch (error) {
            console.error("Failed to fetch knowledge base entries:", error);
            alert("Failed to load knowledge base entries.");
        } finally {
            setIsLoading(false);
        }
    }, [searchKnowledgeBase]);

    useEffect(() => {
        fetchEntries();
    }, [fetchEntries]);

    const filteredAndSortedEntries = useMemo(() => {
        let sorted = [...entries];
        if (sortKey) {
            sorted.sort((a, b) => {
                const aVal = a[sortKey as keyof KnowledgeBaseEntry];
                const bVal = b[sortKey as keyof KnowledgeBaseEntry];

                if (typeof aVal === 'string' && typeof bVal === 'string') {
                    return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
                }
                if (aVal instanceof Date && bVal instanceof Date) {
                    return sortDirection === 'asc' ? aVal.getTime() - bVal.getTime() : bVal.getTime() - aVal.getTime();
                }
                return 0;
            });
        }

        if (searchTerm) {
            sorted = sorted.filter(entry =>
                entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                entry.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                entry.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())) ||
                entry.summary?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                entry.classification.some(cls => cls.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }
        return sorted;
    }, [entries, sortKey, sortDirection, searchTerm]);

    const paginatedEntries = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return filteredAndSortedEntries.slice(startIndex, startIndex + pageSize);
    }, [filteredAndSortedEntries, currentPage, pageSize]);

    const totalPages = Math.ceil(filteredAndSortedEntries.length / pageSize);
    const pagination: Pagination = { currentPage, totalPages, pageSize, totalItems: filteredAndSortedEntries.length };

    const handlePageChange = (page: number) => setCurrentPage(page);
    const handleSort = (key: string) => {
        if (key === sortKey) {
            setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortKey(key);
            setSortDirection('asc');
        }
    };

    const handleAddEntry = () => {
        setSelectedEntry(undefined);
        setEditorModalOpen(true);
    };

    const handleEditEntry = (entry: KnowledgeBaseEntry) => {
        setSelectedEntry(entry);
        setEditorModalOpen(true);
    };

    const handleSaveEntry = async (entryData: KnowledgeBaseEntry) => {
        setIsLoading(true);
        try {
            // First, potentially generate embeddings if needed
            if (entryData.content && !entryData.embeddingId) { // Simple check for initial save or content change
                // In a real scenario, this might be triggered by a dedicated AI action or on backend save.
                // For this example, we'll simulate embedding generation if needed.
                // console.log("Generating embeddings for new/updated entry...");
                // const { embeddings } = await getEmbeddings(entryData.content);
                // entryData.embeddingId = `emb-${Date.now()}`; // Assign a mock embedding ID
                // console.log(`Generated embedding ID: ${entryData.embeddingId}`);
            }

            if (entryData.id && entryData.id.startsWith('kb-')) { // Existing entry (mock ID prefix)
                await updateKnowledgeBaseEntry(entryData.id, entryData);
            } else { // New entry
                await addKnowledgeBaseEntry(entryData);
            }
            await fetchEntries(); // Refresh list after save
            setEditorModalOpen(false);
        } catch (error) {
            console.error("Error saving knowledge base entry:", error);
            alert("Failed to save entry. Please check the console for details.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteEntry = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this knowledge base entry?')) {
            setIsLoading(true);
            try {
                await deleteKnowledgeBaseEntry(id);
                await fetchEntries(); // Refresh list after delete
            } catch (error) {
                console.error("Error deleting knowledge base entry:", error);
                alert("Failed to delete entry. Please check the console for details.");
            } finally {
                setIsLoading(false);
            }
        }
    };

    const columns = useMemo(() => [
        { key: 'title', label: 'Title', sortable: true },
        { key: 'summary', label: 'Summary', render: (entry: KnowledgeBaseEntry) => entry.summary?.substring(0, 60) + '...' || 'N/A' },
        { key: 'tags', label: 'Tags', render: (entry: KnowledgeBaseEntry) => entry.tags.join(', ') || 'N/A' },
        { key: 'classification', label: 'Classification', render: (entry: KnowledgeBaseEntry) => entry.classification.join(', ') || 'N/A' },
        { key: 'updatedAt', label: 'Last Modified', sortable: true, render: (entry: KnowledgeBaseEntry) => formatDate(entry.updatedAt) },
        {
            key: 'actions',
            label: 'Actions',
            render: (entry: KnowledgeBaseEntry) => (
                <div className="flex space-x-2">
                    <button onClick={() => handleEditEntry(entry)} className="text-cyan-500 hover:text-cyan-400"><IconEdit /></button>
                    <button onClick={() => handleDeleteEntry(entry.id)} className="text-red-500 hover:text-red-400"><IconDelete /></button>
                </div>
            )
        },
    ], []);

    return (
        <Card title="Knowledge Base">
            <div className="mb-4 flex justify-between items-center">
                <input
                    type="text"
                    placeholder="Search knowledge base..."
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                    className="p-2 rounded bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:ring-cyan-500 focus:border-cyan-500"
                />
                <button onClick={handleAddEntry} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium flex items-center space-x-2">
                    <IconPlus /> <span>Add New Article</span>
                </button>
            </div>
            <ExportedTable
                data={paginatedEntries}
                columns={columns}
                keyField="id"
                pagination={pagination}
                onPageChange={handlePageChange}
                onSort={handleSort}
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                isLoading={isLoading}
            />

            <ExportedModal
                title={selectedEntry ? "Edit Knowledge Base Article" : "Create New Knowledge Base Article"}
                isOpen={isEditorModalOpen}
                onClose={() => setEditorModalOpen(false)}
                className="max-w-5xl w-[90vw] h-[90vh] flex flex-col" // Make modal larger and flexible
            >
                <KnowledgeBaseEditor
                    entry={selectedEntry}
                    onSave={handleSaveEntry}
                    onCancel={() => setEditorModalOpen(false)}
                    isLoading={isLoading}
                />
            </ExportedModal>
        </Card>
    );
};

// Example usage of AIContext within another component (e.g., Dashboard Page)
// This is illustrative and assumes AIContextProvider is wrapping the App or relevant part of the tree.

// const MockDashboardComponent: React.FC = () => {
//     const aiContext = useContext(AIContext);
//     if (!aiContext) throw new Error("MockDashboardComponent must be used within an AIContextProvider");

//     const { state: aiState, generateText, getRecommendations, updateGlobalConfiguration } = aiContext;

//     const [dashboardMessage, setDashboardMessage] = useState<string>('');
//     const [aiRecommendations, setAiRecommendations] = useState<Recommendation[]>([]);

//     useEffect(() => {
//         async function loadDashboardData() {
//             try {
//                 // Fetch some initial data or trigger AI actions
//                 const welcomeMessage = await generateText("Generate a brief, encouraging welcome message for a user logging into the AI dashboard.");
//                 setDashboardMessage(welcomeMessage.text);

//                 const recs = await getRecommendations('user-123', {}, { limit: 3, itemType: 'feature' });
//                 setAiRecommendations(recs);
//             } catch (error) {
//                 console.error("Error loading dashboard data:", error);
//                 setDashboardMessage("Failed to load dashboard data.");
//             }
//         }
//         loadDashboardData();
//     }, [generateText, getRecommendations]);

//     const handleToggleDevMode = async () => {
//         const newMode = !aiState.globalConfiguration.developerMode;
//         await updateGlobalConfiguration({ developerMode: newMode });
//         alert(`Developer mode ${newMode ? 'enabled' : 'disabled'}.`);
//     };

//     return (
//         <div className="p-6 bg-gray-900 text-white min-h-screen">
//             <h1 className="text-4xl font-bold mb-8">AI Dashboard</h1>
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                 <Card title="Welcome">
//                     <p>{dashboardMessage}</p>
//                 </Card>
//                 <Card title="Quick Actions">
//                     <button onClick={handleToggleDevMode} className={`px-4 py-2 rounded-lg text-sm font-medium ${aiState.globalConfiguration.developerMode ? 'bg-red-600' : 'bg-blue-600'} hover:${aiState.globalConfiguration.developerMode ? 'bg-red-700' : 'bg-blue-700'}`}>
//                         {aiState.globalConfiguration.developerMode ? 'Disable Developer Mode' : 'Enable Developer Mode'}
//                     </button>
//                 </Card>
//                 <Card title="Recommended for You">
//                     {aiRecommendations.length > 0 ? (
//                         <ul className="list-disc list-inside space-y-2">
//                             {aiRecommendations.map(rec => (
//                                 <li key={rec.id}>
//                                     <span className="font-semibold">{rec.title}</span> - {rec.description}
//                                     <button onClick={() => dismissRecommendation('user-123', rec.id)} className="ml-2 text-gray-400 hover:text-red-400 text-xs">Dismiss</button>
//                                 </li>
//                             ))}
//                         </ul>
//                     ) : (
//                         <p className="text-gray-400">No recommendations available.</p>
//                     )}
//                 </Card>
//                 {/* Add more dashboard widgets here */}
//             </div>
//         </div>
//     );
// };
```