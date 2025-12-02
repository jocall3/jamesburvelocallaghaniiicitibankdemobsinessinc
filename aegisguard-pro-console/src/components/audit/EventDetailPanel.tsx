import React, { useState, useEffect, useMemo } from 'react';
import { AuditLogEntry } from '../../../types/audit'; // Assuming AuditLogEntry is defined here
import Card from '../../../Card';
import { CircleStackIcon, CubeIcon, UserCircleIcon, CloudIcon, ServerIcon, ShieldCheckIcon, LockClosedIcon, ExclamationTriangleIcon, InformationCircleIcon, ClockIcon, TagIcon, EyeIcon, DocumentTextIcon, LinkIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';

interface EventDetailPanelProps {
    event: AuditLogEntry | null;
    onClose: () => void;
}

const EventDetailPanel: React.FC<EventDetailPanelProps> = ({ event, onClose }) => {
    const [showMetadata, setShowMetadata] = useState(false);
    const [showContext, setShowContext] = useState(false);

    const formattedTimestamp = useMemo(() => {
        if (!event?.timestamp) return 'N/A';
        try {
            return format(new Date(event.timestamp), "yyyy-MM-dd HH:mm:ss");
        } catch (e) {
            return 'Invalid Date';
        }
    }, [event?.timestamp]);

    if (!event) {
        return (
            <div className="w-80 h-full bg-gray-800 text-gray-400 flex items-center justify-center border-l border-gray-700">
                Select an event to see details.
            </div>
        );
    }

    return (
        <div className="w-96 h-full bg-gray-800 text-white flex flex-col border-l border-gray-700 overflow-hidden">
            <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                <h3 className="text-lg font-semibold">Audit Event Details</h3>
                <button onClick={onClose} className="text-gray-400 hover:text-white">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            <div className="flex-grow overflow-y-auto p-4 space-y-4">
                <Card title="Event Summary">
                    <div className="flex items-center space-x-3">
                        {event.eventType === 'CONSENT_GRANTED' && <ShieldCheckIcon className="h-8 w-8 text-green-500" />}
                        {event.eventType === 'CONSENT_REVOKED' && <LockClosedIcon className="h-8 w-8 text-red-500" />}
                        {event.eventType === 'POLICY_CREATED' && <CloudIcon className="h-8 w-8 text-cyan-500" />}
                        {event.eventType === 'POLICY_UPDATED' && <CloudIcon className="h-8 w-8 text-indigo-500" />}
                        {event.eventType === 'POLICY_DELETED' && <CloudIcon className="h-8 w-8 text-red-500" />}
                        {event.eventType === 'DSR_RECEIVED' && <CubeIcon className="h-8 w-8 text-blue-500" />}
                        {event.eventType === 'DSR_STATUS_CHANGE' && <CubeIcon className="h-8 w-8 text-purple-500" />}
                        {event.eventType === 'DSR_NOTE_ADDED' && <CubeIcon className="h-8 w-8 text-yellow-500" />}
                        {event.eventType === 'DSR_UPDATED' && <CubeIcon className="h-8 w-8 text-gray-500" />}
                        {event.eventType === 'DATA_CATEGORY_CREATED' && <CircleStackIcon className="h-8 w-8 text-green-500" />}
                        {event.eventType === 'DATA_CATEGORY_UPDATED' && <CircleStackIcon className="h-8 w-8 text-indigo-500" />}
                        {event.eventType === 'DATA_CATEGORY_DELETED' && <CircleStackIcon className="h-8 w-8 text-red-500" />}
                        {event.eventType === 'THIRD_PARTY_UPDATED' && <ServerIcon className="h-8 w-8 text-blue-500" />}
                        {event.eventType === 'SYSTEM' && <ExclamationTriangleIcon className="h-8 w-8 text-orange-500" />}
                        {!(['CONSENT_GRANTED', 'CONSENT_REVOKED', 'POLICY_CREATED', 'POLICY_UPDATED', 'POLICY_DELETED', 'DSR_RECEIVED', 'DSR_STATUS_CHANGE', 'DSR_NOTE_ADDED', 'DSR_UPDATED', 'DATA_CATEGORY_CREATED', 'DATA_CATEGORY_UPDATED', 'DATA_CATEGORY_DELETED', 'THIRD_PARTY_UPDATED', 'SYSTEM'].includes(event.eventType)) && <InformationCircleIcon className="h-8 w-8 text-gray-400" />}

                        <div className="flex-1">
                            <p className="text-lg font-semibold text-gray-200">{event.action || event.eventType}</p>
                            <p className="text-sm text-gray-400">Event ID: {event.id}</p>
                        </div>
                    </div>
                    <p className="text-sm text-gray-300 mt-2">
                        <ClockIcon className="h-4 w-4 inline-block mr-1 text-gray-400" />
                        {formattedTimestamp}
                    </p>
                </Card>

                <Card title="Event Metadata">
                    <div className="flex justify-between items-center cursor-pointer p-2 bg-gray-700/50 rounded mb-2" onClick={() => setShowMetadata(!showMetadata)}>
                        <p className="font-semibold text-gray-300">Metadata Details</p>
                        <span>{showMetadata ? '▼' : '▶'}</span>
                    </div>
                    {showMetadata && (
                        <div className="p-3 border border-gray-700 rounded bg-gray-700/30 text-xs space-y-2">
                            <p><span className="font-semibold text-gray-400">Actor:</span> {event.userId || 'System'}</p>
                            <p><span className="font-semibold text-gray-400">Entity Type:</span> {event.entityType} {event.entityId && `(${event.entityId})`}</p>
                            <p><span className="font-semibold text-gray-400">IP Address:</span> {event.ipAddress || 'N/A'}</p>
                            {event.affectedFields && event.affectedFields.length > 0 && (
                                <p><span className="font-semibold text-gray-400">Affected Fields:</span> {event.affectedFields.join(', ')}</p>
                            )}
                            {event.oldValue && (
                                <p><span className="font-semibold text-gray-400">Old Value:</span> {JSON.stringify(event.oldValue, null, 2).substring(0, 100)}...</p>
                            )}
                            {event.newValue && (
                                <p><span className="font-semibold text-gray-400">New Value:</span> {JSON.stringify(event.newValue, null, 2).substring(0, 100)}...</p>
                            )}
                        </div>
                    )}
                </Card>

                <Card title="Event Context">
                    <div className="flex justify-between items-center cursor-pointer p-2 bg-gray-700/50 rounded mb-2" onClick={() => setShowContext(!showContext)}>
                        <p className="font-semibold text-gray-300">Contextual Information</p>
                        <span>{showContext ? '▼' : '▶'}</span>
                    </div>
                    {showContext && (
                        <div className="p-3 border border-gray-700 rounded bg-gray-700/30 text-xs space-y-2">
                            <p><span className="font-semibold text-gray-400">Tenant ID:</span> {event.context?.tenantId || 'N/A'}</p>
                            <p><span className="font-semibold text-gray-400">Application ID:</span> {event.context?.applicationId || 'N/A'}</p>
                            <p><span className="font-semibold text-gray-400">Purpose:</span> {event.context?.purpose || 'N/A'}</p>
                            <p><span className="font-semibold text-gray-400">Geo IP:</span> {event.context?.geoIp || 'N/A'}</p>
                            {event.context?.dataSubjectId && <p><span className="font-semibold text-gray-400">Data Subject ID:</span> {event.context.dataSubjectId}</p>}
                            {event.context?.sessionId && <p><span className="font-semibold text-gray-400">Session ID:</span> {event.context.sessionId}</p>}
                            {event.context?.transactionId && <p><span className="font-semibold text-gray-400">Transaction ID:</span> {event.context.transactionId}</p>}
                            {event.context?.sensitivityOverride && <p><span className="font-semibold text-gray-400">Sensitivity Override:</span> {event.context.sensitivityOverride}</p>}
                        </div>
                    )}
                </Card>

                <Card title="Event Details">
                    <p className="text-sm text-gray-300 whitespace-pre-wrap break-words">{event.details}</p>
                </Card>
            </div>
            <div className="p-4 border-t border-gray-700 mt-auto">
                <button onClick={onClose} className="w-full px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-white font-medium transition-colors duration-200">
                    Close
                </button>
            </div>
        </div>
    );
};

export default EventDetailPanel;
