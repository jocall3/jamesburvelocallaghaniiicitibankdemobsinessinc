```typescript
import React, { useState, useContext, useMemo, useCallback } from 'react';
import { AIContext } from '../../context/AIContext';

// Helper hook to access AIContext
const useAI = () => {
    const context = useContext(AIContext);
    if (!context) {
        throw new Error('useAI must be used within an AIContextProvider');
    }
    return context;
};

//region: UI Components & Icons (Self-contained for this file)

const Card: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
    <div className={`bg-gray-800/50 border border-gray-700 rounded-lg shadow-lg text-white ${className}`}>
        <h3 className="text-xl font-semibold p-4 border-b border-gray-700">{title}</h3>
        <div className="p-4">{children}</div>
    </div>
);

const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; className?: string }> = ({ isOpen, onClose, title, children, className }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 transition-opacity" onClick={onClose}>
            <div className={`bg-gray-800 rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto ${className}`} onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-700 flex justify-between items-center sticky top-0 bg-gray-800 z-10">
                    <h3 className="text-lg font-semibold text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    );
};

const Button: React.FC<{ onClick?: () => void; children: React.ReactNode; className?: string; disabled?: boolean; type?: 'button' | 'submit' | 'reset' }> = ({ onClick, children, className, disabled, type = 'button' }) => (
    <button type={type} onClick={onClick} disabled={disabled} className={`px-4 py-2 text-sm font-medium rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 ${className}`}>
        {children}
    </button>
);

const IconClock = () => <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const IconInfo = () => <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const IconCheckCircle = () => <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>;
const IconXCircle = () => <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>;
const IconShieldExclamation = () => <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    const statusInfo = useMemo(() => {
        switch (status) {
            case 'pending': return { text: 'Pending', icon: <IconClock />, color: 'text-yellow-400 bg-yellow-900/50' };
            case 'in-review': return { text: 'In Review', icon: <IconInfo />, color: 'text-blue-400 bg-blue-900/50' };
            case 'approved': return { text: 'Approved', icon: <IconCheckCircle />, color: 'text-green-400 bg-green-900/50' };
            case 'rejected': return { text: 'Rejected', icon: <IconXCircle />, color: 'text-red-400 bg-red-900/50' };
            case 'mitigated': return { text: 'Mitigated', icon: <IconShieldExclamation />, color: 'text-purple-400 bg-purple-900/50' };
            default: return { text: 'Unknown', icon: null, color: 'text-gray-400 bg-gray-700' };
        }
    }, [status]);

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium space-x-1 ${statusInfo.color}`}>
            {statusInfo.icon}
            <span>{statusInfo.text}</span>
        </span>
    );
};

//endregion

const EthicsReviewBoard: React.FC = () => {
    const { state, resolveEthicalReview } = useAI();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
    const [statusFilter, setStatusFilter] = useState<'pending' | 'all' | 'resolved'>('pending');
    const [decisionNotes, setDecisionNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const filteredQueue = useMemo(() => {
        const sorted = [...state.ethicalReviewQueue].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        if (statusFilter === 'pending') {
            return sorted.filter(item => item.status === 'pending' || item.status === 'in-review');
        }
        if (statusFilter === 'resolved') {
            return sorted.filter(item => item.status === 'approved' || item.status === 'rejected' || item.status === 'mitigated');
        }
        return sorted;
    }, [state.ethicalReviewQueue, statusFilter]);

    const selectedReview = useMemo(() => {
        return state.ethicalReviewQueue.find(item => item.reviewId === selectedReviewId);
    }, [state.ethicalReviewQueue, selectedReviewId]);

    const handleViewDetails = useCallback((reviewId: string) => {
        setSelectedReviewId(reviewId);
        setDecisionNotes(''); // Reset notes for new selection
        setIsModalOpen(true);
    }, []);

    const handleCloseModal = useCallback(() => {
        setIsModalOpen(false);
        setSelectedReviewId(null);
    }, []);

    const handleResolve = useCallback(async (decision: 'approved' | 'rejected' | 'mitigated') => {
        if (!selectedReviewId || !decisionNotes.trim()) {
            alert('Please provide notes for your decision.');
            return;
        }
        setIsSubmitting(true);
        try {
            await resolveEthicalReview(selectedReviewId, decision, decisionNotes);
            handleCloseModal();
        } catch (error) {
            console.error("Failed to resolve ethical review:", error);
            alert(`An error occurred: ${error instanceof Error ? error.message : String(error)}`);
        } finally {
            setIsSubmitting(false);
        }
    }, [selectedReviewId, decisionNotes, resolveEthicalReview, handleCloseModal]);

    const isActionable = selectedReview?.status === 'pending' || selectedReview?.status === 'in-review';

    return (
        <>
            <Card title="AI Ethics Review Board">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex space-x-2">
                        {(['pending', 'resolved', 'all'] as const).map(filter => (
                            <Button
                                key={filter}
                                onClick={() => setStatusFilter(filter)}
                                className={statusFilter === filter
                                    ? 'bg-cyan-600 text-white'
                                    : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600'}
                            >
                                {filter.charAt(0).toUpperCase() + filter.slice(1)} ({
                                    filter === 'pending' ? state.ethicalReviewQueue.filter(i => i.status === 'pending' || i.status === 'in-review').length :
                                    filter === 'resolved' ? state.ethicalReviewQueue.filter(i => i.status !== 'pending' && i.status !== 'in-review').length :
                                    state.ethicalReviewQueue.length
                                })
                            </Button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-300">
                        <thead className="text-xs text-gray-400 uppercase bg-gray-700/50">
                            <tr>
                                <th scope="col" className="px-6 py-3">Feature ID</th>
                                <th scope="col" className="px-6 py-3">Description</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3">Requested By</th>
                                <th scope="col" className="px-6 py-3">Date</th>
                                <th scope="col" className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredQueue.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-8 text-gray-500">No review items found for this filter.</td>
                                </tr>
                            ) : (
                                filteredQueue.map(item => (
                                    <tr key={item.reviewId} className="bg-gray-800 border-b border-gray-700 hover:bg-gray-700/50">
                                        <td className="px-6 py-4 font-mono text-cyan-400">{item.featureId}</td>
                                        <td className="px-6 py-4 max-w-sm truncate" title={item.description}>{item.description}</td>
                                        <td className="px-6 py-4"><StatusBadge status={item.status} /></td>
                                        <td className="px-6 py-4">{item.requestedBy}</td>
                                        <td className="px-6 py-4">{new Date(item.createdAt).toLocaleDateString()}</td>
                                        <td className="px-6 py-4">
                                            <Button onClick={() => handleViewDetails(item.reviewId)} className="bg-blue-600/50 hover:bg-blue-500/50 text-blue-300">
                                                View Details
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={`Review Details: ${selectedReview?.featureId}`}>
                {selectedReview ? (
                    <div className="space-y-4 text-gray-300">
                        <div>
                            <h4 className="font-semibold text-gray-400">Review ID</h4>
                            <p className="font-mono text-sm">{selectedReview.reviewId}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-gray-400">Description</h4>
                            <p className="bg-gray-700/50 p-3 rounded-md whitespace-pre-wrap">{selectedReview.description}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <h4 className="font-semibold text-gray-400">Requested By</h4>
                                <p>{selectedReview.requestedBy}</p>
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-400">Date Requested</h4>
                                <p>{new Date(selectedReview.createdAt).toLocaleString()}</p>
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-400">Assigned Reviewer</h4>
                                <p>{selectedReview.assignedReviewer}</p>
                            </div>
                             <div>
                                <h4 className="font-semibold text-gray-400">Current Status</h4>
                                <StatusBadge status={selectedReview.status} />
                            </div>
                        </div>
                        
                        <div className="pt-4 border-t border-gray-700">
                            {isActionable ? (
                                <div className="space-y-4">
                                    <h4 className="text-lg font-semibold text-white">Reviewer Actions</h4>
                                    <div>
                                        <label htmlFor="decisionNotes" className="block text-sm font-medium text-gray-400 mb-1">Decision Notes & Rationale</label>
                                        <textarea
                                            id="decisionNotes"
                                            value={decisionNotes}
                                            onChange={(e) => setDecisionNotes(e.target.value)}
                                            rows={4}
                                            className="w-full bg-gray-700/50 p-2 border border-gray-600 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
                                            placeholder="Provide a detailed rationale for your decision..."
                                        />
                                    </div>
                                    <div className="flex justify-end space-x-3">
                                        <Button onClick={() => handleResolve('rejected')} disabled={isSubmitting} className="bg-red-600 hover:bg-red-700 text-white">Reject</Button>
                                        <Button onClick={() => handleResolve('mitigated')} disabled={isSubmitting} className="bg-purple-600 hover:bg-purple-700 text-white">Request Mitigation</Button>
                                        <Button onClick={() => handleResolve('approved')} disabled={isSubmitting} className="bg-green-600 hover:bg-green-700 text-white">Approve</Button>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <h4 className="text-lg font-semibold text-white">Review Concluded</h4>
                                    <p className="text-gray-400">This review has been resolved and is no longer actionable.</p>
                                    {/* In a real app, the decision notes would be displayed here from the item's data */}
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <p>Loading review details...</p>
                )}
            </Modal>
        </>
    );
};

export default EthicsReviewBoard;
```