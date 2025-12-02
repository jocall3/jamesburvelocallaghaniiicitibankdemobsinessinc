```typescript
"use client";

import React, { useState, useCallback, useMemo, useRef, useEffect, useContext } from 'react';
import { AIContext } from '@/src/app/contexts/AIContext'; // Assuming AIContext is provided here
import { KnowledgeBaseEntry, DataPrivacyLevel, AIModelType } from '@/src/types/AI'; // Import necessary types
import { IconSearch, IconFilter, IconDatabase, IconBrain, IconList, IconFileText, IconTag, IconUser, IconClock, IconShield, IconRefresh, IconCheckCircle, IconXCircle } from '@tabler/icons-react'; // Assuming tabler-icons-react or similar is used for icons

// --- Utility Components (reused or adapted for search context) ---

// Placeholder for a generic Card component
const Card: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
    <div className={`bg-gray-800 rounded-xl shadow-lg p-6 ${className}`}>
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <IconDatabase className="mr-2 text-cyan-400" /> {title}
        </h3>
        {children}
    </div>
);

// Placeholder for Pagination controls
interface Pagination {
    currentPage: number;
    totalPages: number;
    pageSize: number;
    totalItems: number;
}

const generatePaginationControls = (pagination: Pagination): (number | string)[] => {
    const { currentPage, totalPages } = pagination;
    const pageNumbers: (number | string)[] = [];
    if (totalPages <= 7) {
        for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
    } else {
        pageNumbers.push(1);
        if (currentPage > 3) pageNumbers.push('...');
        if (currentPage > 2) pageNumbers.push(currentPage - 1);
        pageNumbers.push(currentPage);
        if (currentPage < totalPages - 1) pageNumbers.push(currentPage + 1);
        if (currentPage < totalPages - 2) pageNumbers.push('...');
        pageNumbers.push(totalPages);
    }
    return Array.from(new Set(pageNumbers));
};

const ExportedTable: React.FC<{
    data: any[];
    columns: { key: string; label: string; render?: (item: any) => React.ReactNode }[];
    keyField?: string;
    pagination?: Pagination;
    onPageChange?: (page: number) => void;
    isLoading?: boolean;
}> = ({ data, columns, keyField = 'id', pagination, onPageChange, isLoading }) => {
    const pageControls = pagination ? generatePaginationControls(pagination) : [];

    return (
        <div className="overflow-x-auto relative shadow-md sm:rounded-lg">
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-800 bg-opacity-75 z-10">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
                </div>
            )}
            <table className="w-full text-sm text-left text-gray-400">
                <thead className="text-xs text-gray-200 uppercase bg-gray-700">
                    <tr>
                        {columns.map(col => (
                            <th key={col.key} scope="col" className="py-3 px-6">
                                {col.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.length === 0 && !isLoading ? (
                        <tr className="bg-gray-800 border-b border-gray-700">
                            <td colSpan={columns.length} className="py-4 px-6 text-center text-gray-500">No entries found.</td>
                        </tr>
                    ) : (
                        data.map((item) => (
                            <tr key={item[keyField] || item.id} className="bg-gray-800 border-b border-gray-700 hover:bg-gray-700">
                                {columns.map(col => (
                                    <td key={col.key} className="py-4 px-6">
                                        {col.render ? col.render(item) : item[col.key]}
                                    </td>
                                ))}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
            {pagination && onPageChange && (
                <nav className="flex justify-between items-center pt-4 bg-gray-800 p-4">
                    <span className="text-sm text-gray-400">
                        Showing <span className="font-semibold text-white">{pagination.totalItems === 0 ? 0 : (pagination.currentPage - 1) * pagination.pageSize + 1}</span> to <span className="font-semibold text-white">{Math.min(pagination.currentPage * pagination.pageSize, pagination.totalItems)}</span> of <span className="font-semibold text-white">{pagination.totalItems}</span> entries
                    </span>
                    <ul className="inline-flex items-center -space-x-px">
                        <li>
                            <button onClick={() => onPageChange(pagination.currentPage - 1)} disabled={pagination.currentPage === 1} className="block py-2 px-3 ml-0 leading-tight bg-gray-800 border border-gray-700 text-gray-400 rounded-l-lg hover:bg-gray-700 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed">
                                <span className="sr-only">Previous</span>
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd"></path></svg>
                            </button>
                        </li>
                        {pageControls.map((page, index) => (
                            <li key={index}>
                                {typeof page === 'number' ? (
                                    <button onClick={() => onPageChange(page)} className={`py-2 px-3 leading-tight ${page === pagination.currentPage ? 'bg-cyan-700 text-white' : 'bg-gray-800 text-gray-400'} border border-gray-700 hover:bg-gray-700 hover:text-white`}>
                                        {page}
                                    </button>
                                ) : (
                                    <span className="py-2 px-3 leading-tight bg-gray-800 border border-gray-700 text-gray-400">...</span>
                                )}
                            </li>
                        ))}
                        <li>
                            <button onClick={() => onPageChange(pagination.currentPage + 1)} disabled={pagination.currentPage === pagination.totalPages} className="block py-2 px-3 leading-tight bg-gray-800 border border-gray-700 text-gray-400 rounded-r-lg hover:bg-gray-700 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed">
                                <span className="sr-only">Next</span>
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path></svg>
                            </button>
                        </li>
                    </ul>
                </nav>
            )}
        </div>
    );
};

// --- Search Interface Component ---

export default function KnowledgeSearchPage() {
    const aiContext = useContext(AIContext);
    if (!aiContext) {
        throw new Error("KnowledgeSearchPage must be used within an AIContextProvider");
    }

    const { state, searchKnowledgeBase, getEmbeddings, updateGlobalConfiguration, fetchAvailableModels } = aiContext;
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState<KnowledgeBaseEntry[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedSearchType, setSelectedSearchType] = useState<'keyword' | 'semantic'>('keyword');
    const [semanticSearchModel, setSemanticSearchModel] = useState<string | null>(null);
    const [filterPrivacy, setFilterPrivacy] = useState<DataPrivacyLevel | 'all'>('all');
    const [filterTags, setFilterTags] = useState<string[]>([]);
    const [availableTags, setAvailableTags] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);

    // Load available models that support embedding/search capabilities
    useEffect(() => {
        const embeddingModels = state.availableModels.filter(m => m.type === AIModelType.Embedding || m.type === AIModelType.LLM); // LLMs often include embedding capabilities
        if (embeddingModels.length > 0) {
            setSemanticSearchModel(embeddingModels[0].id);
        }
        const allTags = state.knowledgeBases.reduce((acc, kb) => {
            kb.tags.forEach(tag => {
                if (!acc.includes(tag)) acc.push(tag);
            });
            return acc;
        }, [] as string[]);
        setAvailableTags(allTags.sort());
    }, [state.availableModels, state.knowledgeBases]);

    const handleSearch = useCallback(async () => {
        if (!searchTerm.trim()) {
            setSearchResults([]);
            return;
        }
        setIsLoading(true);
        try {
            let results: KnowledgeBaseEntry[] = [];
            if (selectedSearchType === 'keyword') {
                results = await searchKnowledgeBase(searchTerm, { tags: filterTags.length > 0 ? filterTags : undefined, privacyLevel: filterPrivacy === 'all' ? undefined : filterPrivacy });
            } else if (selectedSearchType === 'semantic' && semanticSearchModel) {
                results = await searchKnowledgeBase(searchTerm, { semanticSearch: true, modelId: semanticSearchModel, tags: filterTags.length > 0 ? filterTags : undefined, privacyLevel: filterPrivacy === 'all' ? undefined : filterPrivacy });
            } else if (selectedSearchType === 'semantic' && !semanticSearchModel) {
                alert("Please select an embedding model for semantic search.");
                setIsLoading(false);
                return;
            }
            setSearchResults(results);
            setCurrentPage(1); // Reset to first page on new search
        } catch (error) {
            console.error("Search failed:", error);
            setSearchResults([]);
            alert("An error occurred during search. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }, [searchTerm, selectedSearchType, semanticSearchModel, filterTags, filterPrivacy, searchKnowledgeBase]);

    const debouncedSearch = useMemo(() => {
        return debounce(handleSearch, 500);
    }, [handleSearch]);

    useEffect(() => {
        if (searchTerm.trim()) {
            debouncedSearch();
        } else {
            setSearchResults([]);
        }
        return () => debouncedSearch.cancel?.(); // Clean up debounce
    }, [searchTerm, debouncedSearch]);

    const handleTagFilterChange = (tag: string) => {
        setFilterTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
    };

    const paginatedResults = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return searchResults.slice(startIndex, startIndex + pageSize);
    }, [searchResults, currentPage, pageSize]);

    const totalPages = Math.ceil(searchResults.length / pageSize);
    const pagination: Pagination = { currentPage, totalPages, pageSize, totalItems: searchResults.length };

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    const searchColumns = useMemo(() => [
        { key: 'title', label: 'Title', render: (entry: KnowledgeBaseEntry) => (
            <div className="flex flex-col">
                <a href={entry.sourceUrl || '#'} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
                    {entry.title}
                </a>
                <span className="text-xs text-gray-500">
                    Source: {entry.sourceUrl ? new URL(entry.sourceUrl).hostname : 'Internal'}
                </span>
            </div>
        )},
        { key: 'tags', label: 'Tags', render: (entry: KnowledgeBaseEntry) => (
            <div className="flex flex-wrap gap-1">
                {entry.tags.length > 0 ? entry.tags.map(tag => (
                    <span key={tag} className="bg-cyan-700/50 text-cyan-300 text-xs font-medium px-2.5 py-0.5 rounded">
                        {tag}
                    </span>
                )) : <span className="text-gray-500 text-xs">None</span>}
            </div>
        )},
        { key: 'privacyLevel', label: 'Privacy', render: (entry: KnowledgeBaseEntry) => (
            <span className={`text-xs font-medium px-2.5 py-0.5 rounded ${entry.privacyLevel === DataPrivacyLevel.HighlySensitive ? 'bg-red-700/50 text-red-300' : entry.privacyLevel === DataPrivacyLevel.Confidential ? 'bg-yellow-700/50 text-yellow-300' : 'bg-green-700/50 text-green-300'}`}>
                {entry.privacyLevel}
            </span>
        )},
        { key: 'classification', label: 'Classification', render: (entry: KnowledgeBaseEntry) => entry.classification.join(', ') || 'N/A' },
        { key: 'updatedAt', label: 'Last Updated', render: (entry: KnowledgeBaseEntry) => new Date(entry.updatedAt).toLocaleDateString() },
        { key: 'reviewStatus', label: 'Review Status', render: (entry: KnowledgeBaseEntry) => (
            <span className={`text-xs font-medium px-2.5 py-0.5 rounded ${entry.reviewStatus === 'approved' ? 'bg-green-700/50 text-green-300' : entry.reviewStatus === 'rejected' ? 'bg-red-700/50 text-red-300' : 'bg-gray-700/50 text-gray-300'}`}>
                {entry.reviewStatus === 'approved' ? 'Approved' : entry.reviewStatus === 'rejected' ? 'Rejected' : 'Pending'}
            </span>
        )},
    ], []);

    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
            <h1 className="text-4xl font-extrabold text-white tracking-tight">Knowledge Base Search</h1>
            
            {/* Search Controls */}
            <Card title="Search Configuration">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div className="md:col-span-2">
                        <label htmlFor="search-input" className="block text-sm font-medium text-gray-300 mb-1">Search Query</label>
                        <div className="relative">
                            <input
                                id="search-input"
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Enter keywords or concepts..."
                                className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2.5 text-white placeholder-gray-400 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none pr-10"
                            />
                            <button onClick={handleSearch} disabled={isLoading || !searchTerm.trim()} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-cyan-400 disabled:opacity-50">
                                <IconSearch className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                    <div>
                        <label htmlFor="search-type" className="block text-sm font-medium text-gray-300 mb-1">Search Type</label>
                        <select
                            id="search-type"
                            value={selectedSearchType}
                            onChange={(e) => setSelectedSearchType(e.target.value as 'keyword' | 'semantic')}
                            className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2.5 text-white focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none"
                        >
                            <option value="keyword">Keyword Search</option>
                            <option value="semantic">Semantic Search</option>
                        </select>
                    </div>
                </div>

                {selectedSearchType === 'semantic' && (
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="semantic-model" className="block text-sm font-medium text-gray-300 mb-1">Semantic Model</label>
                            <select
                                id="semantic-model"
                                value={semanticSearchModel || ''}
                                onChange={(e) => setSemanticSearchModel(e.target.value || null)}
                                className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2.5 text-white focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none"
                            >
                                <option value="">Select Model</option>
                                {state.availableModels.filter(m => m.type === AIModelType.Embedding || m.type === AIModelType.LLM).map(model => (
                                    <option key={model.id} value={model.id}>{model.name} ({model.provider})</option>
                                ))}
                            </select>
                            {!semanticSearchModel && <p className="text-xs text-yellow-500 mt-1">Please select a model for semantic search.</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Privacy Level</label>
                            <select
                                value={filterPrivacy}
                                onChange={(e) => setFilterPrivacy(e.target.value as DataPrivacyLevel | 'all')}
                                className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2.5 text-white focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none"
                            >
                                <option value="all">All Levels</option>
                                {Object.values(DataPrivacyLevel).map(level => (
                                    <option key={level} value={level}>{level}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                )}
            </Card>

            {/* Filter Controls */}
            <Card title="Refine Results">
                <div className="flex flex-wrap gap-2">
                    <label className="text-sm font-medium text-gray-300 flex items-center">
                        <IconTag className="mr-1 text-cyan-400" /> Filter by Tags:
                    </label>
                    {availableTags.length > 0 ? (
                        availableTags.map(tag => (
                            <button
                                key={tag}
                                onClick={() => handleTagFilterChange(tag)}
                                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filterTags.includes(tag)
                                    ? 'bg-cyan-500 text-white'
                                    : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600'
                                }`}
                            >
                                {tag} {filterTags.includes(tag) && <IconXCircle className="w-3 h-3 ml-1" />}
                            </button>
                        ))
                    ) : (
                        <span className="text-gray-500 text-sm">No tags available yet.</span>
                    )}
                    {filterTags.length > 0 && (
                        <button onClick={() => setFilterTags([])} className="text-sm text-red-400 hover:text-red-300 ml-4 flex items-center">
                            <IconXCircle className="w-4 h-4 mr-1" /> Clear All Tags
                        </button>
                    )}
                </div>
            </Card>

            {/* Search Results */}
            <Card title="Search Results">
                <ExportedTable
                    data={paginatedResults}
                    columns={searchColumns}
                    keyField="id"
                    pagination={pagination}
                    onPageChange={handlePageChange}
                    isLoading={isLoading}
                />
            </Card>
        </div>
    );
}

// Helper function for debouncing, typically imported from a utility library
function debounce<T extends (...args: any[]) => any>(func: T, delay: number): T & { cancel: () => void } {
    let timeout: NodeJS.Timeout;
    const debouncedFunc = function (this: any, ...args: Parameters<T>) {
        const context = this;
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(context, args), delay);
    };
    debouncedFunc.cancel = () => clearTimeout(timeout);
    return debouncedFunc as T & { cancel: () => void };
}

// Placeholder for OpenAI types if needed for specific error handling
interface OpenAIError extends Error {
    status?: number;
    statusText?: string;
    data?: any;
}
```