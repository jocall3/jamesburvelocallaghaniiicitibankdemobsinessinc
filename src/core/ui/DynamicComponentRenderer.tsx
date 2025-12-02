import React, { useMemo, useCallback } from 'react';
import { useAI } from '../../context/AIContext';
import { GeneratedUIComponentConfig, IconChartBar, IconTerminal, IconFunnel, IconUsers, IconMail, IconCurrencyDollar, IconClock, IconLightBulb, IconShare } from '../../types/coreTypes';

// --- PLACEHOLDER COMPONENTS for Dynamic Rendering ---
// In a real application, these would be actual, fully implemented components from your UI library.

interface PlaceholderProps {
    props: Record<string, any>;
    layout: Record<string, any>;
    accessibilityLabels: Record<string, string>;
    dataBinding?: string;
    actions?: Record<string, { event: string; handler: string }>;
    onAction?: (actionName: string, payload: any) => void;
    className?: string;
}

const StyleWrapper: React.FC<{ layout: Record<string, any>; children: React.ReactNode, className?: string }> = ({ layout, children, className = '' }) => {
    const style: React.CSSProperties = {};
    if (layout.gridColumn) style.gridColumn = layout.gridColumn;
    if (layout.gridRow) style.gridRow = layout.gridRow;
    if (layout.width) style.width = layout.width;
    if (layout.height) style.height = layout.height;

    return <div style={style} className={`p-3 bg-gray-700/50 rounded-lg border border-cyan-700 shadow-lg ${className}`}>{children}</div>;
};

const DashboardWidget: React.FC<PlaceholderProps> = ({ props, layout, accessibilityLabels, onAction, className }) => {
    return (
        <StyleWrapper layout={layout} className={`flex flex-col ${className}`}>
            <h4 className="text-lg font-bold text-cyan-300 mb-2">{props.title || 'AI Widget'}</h4>
            <p className="text-sm text-gray-300 flex-grow">{props.data?.example || "Dynamic data visualization placeholder."}</p>
            <p className="text-xs text-gray-400 mt-2">Binding: {props.dataBinding || 'N/A'}</p>
            {props.actions && (
                <button onClick={() => onAction && onAction('default_click', { source: props.title })} className="mt-2 px-3 py-1 bg-cyan-600 text-white text-xs rounded hover:bg-cyan-700">
                    Execute Action
                </button>
            )}
        </StyleWrapper>
    );
};

const DynamicForm: React.FC<PlaceholderProps> = ({ props, layout, accessibilityLabels, onAction }) => {
    const [formData, setFormData] = useState({});
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAction && onAction('form_submit', formData);
    };
    return (
        <StyleWrapper layout={layout} className={`${className} space-y-3`} accessibilityLabels={accessibilityLabels}>
            <h4 className="text-lg font-bold text-white">{props.title || 'Dynamic Form'}</h4>
            <form onSubmit={handleSubmit} className="space-y-2">
                <input type="text" placeholder="Input Field 1" value={formData['field1'] || ''} onChange={e => setFormData({...formData, field1: e.target.value})}
                    className="w-full p-2 bg-gray-800 border border-gray-600 rounded text-sm text-white" />
                <textarea placeholder="Notes" value={formData['notes'] || ''} onChange={e => setFormData({...formData, notes: e.target.value})}
                    className="w-full p-2 bg-gray-800 border border-gray-600 rounded text-sm text-white" />
                <button type="submit" className="w-full py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700">Submit via AI Handler</button>
            </form>
        </StyleWrapper>
    );
};

const ChatBubble: React.FC<PlaceholderProps> = ({ props, layout, accessibilityLabels, onAction }) => {
    return (
        <StyleWrapper layout={layout} className={`${className} flex flex-col h-full`}>
            <h4 className="text-sm font-semibold text-gray-300 mb-1">{props.title || 'AI Chat Interface'}</h4>
            <div className="flex-grow bg-gray-800 p-2 rounded overflow-y-auto mb-2 text-xs space-y-2">
                <div className="text-right text-cyan-300">User: {props.lastMessage || "Hello"}</div>
                <div className="text-left text-gray-200">AI: I'm processing your request.</div>
            </div>
            <input type="text" placeholder="Type your query..." className="w-full p-1 bg-gray-900 border border-cyan-600 rounded text-xs text-white" />
        </StyleWrapper>
    );
};

// Map component types from schema to actual React components
const COMPONENT_MAP: Record<string, React.FC<PlaceholderProps>> = {
    DashboardWidget: DashboardWidget,
    Form: DynamicForm,
    ChatBubble: ChatBubble,
};

// Helper to get icon component based on a hypothetical type string
const getIconForType = (type: string) => {
    switch (type) {
        case 'Chart': return IconChartBar;
        case 'Condition': return IconFunnel;
        case 'UserList': return IconUsers;
        case 'Email': return IconMail;
        case 'Finance': return IconCurrencyDollar;
        case 'Time': return IconClock;
        case 'Idea': return IconLightBulb;
        case 'Share': return IconShare;
        default: return IconTerminal;
    }
};


// --- DYNAMIC COMPONENT RENDERER ---

/**
 * @component DynamicComponentRenderer
 * @description Renders a UI component based on its configuration object.
 * This component dynamically selects and renders the correct React component based on the `type` field in the config.
 */
export const DynamicComponentRenderer: React.FC<{ config: GeneratedUIComponentConfig }> = ({ config }) => {
    const { type, props, layout, accessibilityLabels, dataBinding, actions } = config;
    const { state, callAgentTool } = useAI(); // Access AI state and functions

    // 1. Select the specific rendering component
    const RenderComponent = COMPONENT_MAP[type];

    // 2. Handle Component Actions (Abstracted for demonstration)
    const handleAction = useCallback(async (actionName: string, payload: any) => {
        console.log(`Handling UI Action: ${actionName} on Component ${config.componentId}`);
        const actionConfig = actions?.[actionName];

        if (actionConfig?.handler === 'callTool' && actionConfig.toolId && payload.query) {
            // Example: If the action triggers a tool call (like web_search)
            try {
                const result = await callAgentTool('agent-self-reflector', actionConfig.toolId, { query: payload.query });
                console.log('Tool execution successful:', result);
                // In a real app, you might update state/memory here using queueStateUpdate
                alert(`Tool ${actionConfig.toolId} executed. Result snippet: ${JSON.stringify(result).substring(0, 80)}...`);
            } catch (e) {
                console.error('Tool execution failed in DynamicRenderer:', e);
                alert(`Tool execution failed: ${(e as Error).message}`);
            }
        } else if (actionConfig?.handler === 'updatePreference') {
            // Example: Update user preferences
            console.log(`Updating preference: ${actionConfig.preferenceKey} with value: ${payload.value}`);
            // updateUserPreferences(...) would be called here if available in IAIContext
            alert(`Simulated Preference Update: ${actionConfig.preferenceKey}`);
        } else {
            console.warn(`Unknown action handler "${actionConfig?.handler}" triggered for component ${type}`);
            alert(`Action triggered: ${actionName} (Handler: ${actionConfig?.handler || 'N/A'})`);
        }
    }, [actions, config.componentId, callAgentTool]);

    // 3. Determine Data Binding Content
    const boundData = useMemo(() => {
        if (!dataBinding) return undefined;
        // Simple path resolution (e.g., 'agents.agent-1.currentGoal' or 'state.securityPolicies[0].name')
        try {
            // Basic implementation to resolve deeply nested state property access
            const keys = dataBinding.split('.');
            let current: any = state;
            for (const key of keys) {
                if (current === undefined || current === null) return undefined;
                current = current[key];
            }
            return current;
        } catch (e) {
            console.error(`Error resolving data binding path: ${dataBinding}`, e);
            return `Binding Error: ${dataBinding}`;
        }
    }, [dataBinding, state]);


    if (!RenderComponent) {
        const Icon = getIconForType(type);
        return (
            <StyleWrapper layout={layout} className={`flex flex-col items-center justify-center ${className}`}>
                <Icon className="h-10 w-10 text-red-500 mb-2" />
                <p className="text-red-400 font-bold text-sm text-center">Unknown Component Type: {type}</p>
                <p className="text-xs text-gray-500 mt-1">Props: {JSON.stringify(props)}</p>
            </StyleWrapper>
        );
    }

    // Prepare props for the actual component, injecting context-aware handlers/data
    const componentProps: PlaceholderProps = {
        props: { ...props, dataBinding: boundData, lastMessage: boundData }, // Pass bound data into props if component expects it
        layout,
        accessibilityLabels,
        onAction: handleAction,
        className: 'h-full'
    };

    return (
        <RenderComponent {...componentProps} />
    );
};
// DynamicComponentRenderer.tsx
// Ensure necessary imports from @/types/coreTypes are satisfied, assuming the previous file defined them correctly.