```typescript
import React, { useState, useEffect, useCallback, useMemo, useRef, Reducer, useReducer } from 'react';
import { GoogleGenAI } from "@google/genai";
import Card from './Card';

// SYSTEM PROMPT: see prompts/idgafai_full.txt
const SYSTEM_PROMPT = "You are a creative assistant.";

// --- AI-Enhanced Constants and Configuration ---
const POLLING_MESSAGES_VEHICLE = [ 
    "Initializing Quantum Video Synthesis Engine (QVSE)...", 
    "Analyzing Semantic Intent Vectors (SIV)...", 
    "Pre-rendering Scene Graph Topology...", 
    "Executing Temporal Coherence Algorithms...", 
    "Calibrating Stylistic Neural Filters...", 
    "Optimizing Data Stream Compression (DSC)...", 
    "Finalizing Sovereign Asset Manifest (SAM)..." 
];
const MAX_SCENE_DURATION = 60; // Increased max duration for cinematic scenes
const MIN_SCENE_DURATION = 1;
const MAX_PROJECTS_DISPLAY = 50; // Limit for sidebar display performance

// SECTION: Type Definitions for a real-world application (Expanded)
// =======================================================

export type GenerationState = 'idle' | 'generating' | 'polling' | 'done' | 'error';
export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5' | '21:9' | '3:2' | '2:3';
export type VideoModel = 'veo-3.1-ultra-hq' | 'imagen-video-4-pro' | 'lumiere-hd-001-enterprise' | 'phoenix-v2-stable';
export type GenerationMode = 'single_prompt' | 'storyboard_sequence' | 'ai_script_to_video';
export type AppTheme = 'dark' | 'light' | 'system';
export type AssetType = 'video' | 'image_sequence' | 'audio_track';

export interface GenerationSettings {
    model: VideoModel;
    aspectRatio: AspectRatio;
    duration: number; // in seconds (for single prompt mode)
    negativePrompt: string;
    seed: number; // -1 for random, positive integer for deterministic
    stylizationStrength: number; // 0-100 (Creativity/Adherence balance)
    motionControl: 'default' | 'smooth' | 'dynamic';
    fidelityLevel: 'standard' | 'high_res' | '4k_preview';
    audioStyle: 'none' | 'cinematic_orchestral' | 'upbeat_synthwave' | 'corporate_minimal';
}

export interface StoryboardScene {
    id: string;
    prompt: string;
    aiDirectorNotes: string; // Specific instructions for the AI director for this frame
    duration: number; // Scene-specific duration
    visualReferenceUrl?: string; // Optional image reference for style transfer
}

export interface VideoAsset {
    id: string;
    projectId: string;
    assetType: AssetType;
    url: string; // Primary content URL
    metadataUrl?: string; // Secondary metadata/manifest URL
    prompt: string; // The primary prompt used for generation
    creationDate: string;
    lastAccessed: string;
    settings: GenerationSettings;
    generationMode: GenerationMode;
    storyboard?: StoryboardScene[];
    isFavorite: boolean;
    costCredits: number; // Estimated cost in internal credits
}

export interface AdProject {
    id: string;
    name: string;
    clientName: string; // New field for enterprise context
    creationDate: string;
    lastModified: string;
    assets: VideoAsset[];
    aiSummary: string; // AI-generated summary of the project's goal
}

export interface AppConfig {
    apiKey: string | null;
    theme: AppTheme;
    autoSave: boolean;
    defaultSettings: GenerationSettings;
    aiQuotaRemaining: number;
}

// SECTION: Mock API and Data Layer (Hyper-Expanded)
// ===================================================

export class MockBackendAPI {
    private projects: AdProject[] = [];
    private latency: number = 150; // Reduced latency for perceived responsiveness
    private readonly STORAGE_KEY = 'ai_ad_studio_enterprise_projects_v2';

    constructor() {
        this.loadFromLocalStorage();
    }

    private async simulateLatency(minMs: number = this.latency): Promise<void> {
        const actualLatency = minMs + Math.random() * 100;
        return new Promise(resolve => setTimeout(resolve, actualLatency));
    }

    private saveToLocalStorage(): void {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.projects));
        } catch (error) {
            console.error("CRITICAL: Failed to persist projects to local storage:", error);
        }
    }

    private loadFromLocalStorage(): void {
        try {
            const storedProjects = localStorage.getItem(this.STORAGE_KEY);
            if (storedProjects) {
                this.projects = JSON.parse(storedProjects);
            } else {
                this.initializeDefaultData();
            }
        } catch (error) {
            console.error("CRITICAL: Failed to load projects from local storage. Starting fresh:", error);
            this.initializeDefaultData();
        }
    }
    
    private initializeDefaultData(): void {
        const defaultSettings: GenerationSettings = {
            model: 'veo-3.1-ultra-hq',
            aspectRatio: '16:9',
            duration: 10,
            negativePrompt: 'blurry, low quality, watermark, text, artifacts, noise, low frame rate',
            seed: -1,
            stylizationStrength: 75,
            motionControl: 'dynamic',
            fidelityLevel: 'high_res',
            audioStyle: 'cinematic_orchestral',
        };
        
        const defaultProject: AdProject = {
            id: `proj_${Date.now()}`,
            name: 'Q1 2025 Launch Campaign',
            clientName: 'Global Dynamics Corp.',
            creationDate: new Date().toISOString(),
            lastModified: new Date().toISOString(),
            assets: [],
            aiSummary: 'Initial project setup for high-impact video advertising targeting Gen Z demographics.',
        };
        this.projects.push(defaultProject);
        this.saveToLocalStorage();
    }

    // --- Project Operations ---
    
    public async getProjects(): Promise<AdProject[]> {
        await this.simulateLatency();
        // Return a deep copy, limited for UI performance if necessary
        return JSON.parse(JSON.stringify(this.projects)).slice(0, MAX_PROJECTS_DISPLAY); 
    }
    
    public async getProjectById(id: string): Promise<AdProject | null> {
        await this.simulateLatency();
        const project = this.projects.find(p => p.id === id);
        return project ? JSON.parse(JSON.stringify(project)) : null;
    }
    
    public async createProject(name: string, clientName: string = 'Unassigned Client'): Promise<AdProject> {
        await this.simulateLatency();
        const newProject: AdProject = {
            id: `proj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name,
            clientName,
            creationDate: new Date().toISOString(),
            lastModified: new Date().toISOString(),
            assets: [],
            aiSummary: `New project initialized for ${name}. Awaiting director input.`,
        };
        this.projects.push(newProject);
        this.saveToLocalStorage();
        return { ...newProject };
    }
    
    public async renameProject(id: string, newName: string): Promise<AdProject | null> {
        await this.simulateLatency();
        const project = this.projects.find(p => p.id === id);
        if (project) {
            project.name = newName;
            project.lastModified = new Date().toISOString();
            this.saveToLocalStorage();
            return { ...project };
        }
        return null;
    }
    
    public async deleteProject(id: string): Promise<boolean> {
        await this.simulateLatency();
        const initialLength = this.projects.length;
        this.projects = this.projects.filter(p => p.id !== id);
        this.saveToLocalStorage();
        return this.projects.length < initialLength;
    }
    
    // --- Asset Operations ---
    
    public async addAssetToProject(projectId: string, asset: Omit<VideoAsset, 'id' | 'projectId' | 'creationDate' | 'lastAccessed'>): Promise<VideoAsset> {
        await this.simulateLatency(300); // Longer latency for asset creation
        const project = this.projects.find(p => p.id === projectId);
        if (!project) {
            throw new Error('Project not found during asset addition');
        }
        const now = new Date().toISOString();
        const newAsset: VideoAsset = {
            ...asset,
            id: `asset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            projectId,
            creationDate: now,
            lastAccessed: now,
        };
        project.assets.unshift(newAsset); // Add to the beginning
        project.lastModified = now;
        this.saveToLocalStorage();
        return { ...newAsset };
    }

    public async deleteAsset(projectId: string, assetId: string): Promise<boolean> {
        await this.simulateLatency();
        const project = this.projects.find(p => p.id === projectId);
        if (project) {
            const initialLength = project.assets.length;
            project.assets = project.assets.filter(a => a.id !== assetId);
            project.lastModified = new Date().toISOString();
            this.saveToLocalStorage();
            return project.assets.length < initialLength;
        }
        return false;
    }

    public async toggleFavoriteAsset(projectId: string, assetId: string): Promise<VideoAsset | null> {
        await this.simulateLatency();
        const project = this.projects.find(p => p.id === projectId);
        if (project) {
            const asset = project.assets.find(a => a.id === assetId);
            if(asset) {
                asset.isFavorite = !asset.isFavorite;
                asset.lastAccessed = new Date().toISOString();
                project.lastModified = new Date().toISOString();
                this.saveToLocalStorage();
                return { ...asset };
            }
        }
        return null;
    }
    
    public async updateAssetAccessTime(projectId: string, assetId: string): Promise<void> {
        await this.simulateLatency(50);
        const project = this.projects.find(p => p.id === projectId);
        if (project) {
            const asset = project.assets.find(a => a.id === assetId);
            if(asset) {
                asset.lastAccessed = new Date().toISOString();
                project.lastModified = new Date().toISOString();
                this.saveToLocalStorage();
            }
        }
    }
}

// Instantiate the mock API globally for the module
export const mockApi = new MockBackendAPI();


// SECTION: Utility Functions (AI-Augmented)
// ==========================

export const generateUniqueId = (): string => `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export const formatBytes = (bytes: number, decimals = 2): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export const formatDate = (isoString: string): string => {
    try {
        return new Date(isoString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZoneName: 'short'
        });
    } catch {
        return 'Invalid Timestamp';
    }
};

export const getAspectRatioClass = (aspectRatio: AspectRatio): string => {
    switch (aspectRatio) {
        case '16:9': return 'aspect-[16/9]';
        case '9:16': return 'aspect-[9/16]';
        case '1:1': return 'aspect-square';
        case '4:5': return 'aspect-[4/5]';
        case '21:9': return 'aspect-[21/9]';
        case '3:2': return 'aspect-[3/2]';
        case '2:3': return 'aspect-[2/3]';
        default: return 'aspect-video';
    }
};

// --- AI Utility: Prompt Synthesis ---
export const synthesizeDirectorPrompt = (mode: GenerationMode, singlePrompt: string, scenes: StoryboardScene[]): string => {
    if (mode === 'single_prompt') {
        return `[SINGLE_SHOT_AD] ${singlePrompt}`;
    }
    if (mode === 'storyboard_sequence') {
        const scenePrompts = scenes.map((scene, index) => 
            `Scene ${index + 1} (${scene.duration}s): [VISUAL_FOCUS] ${scene.prompt}. [DIRECTOR_NOTES] ${scene.aiDirectorNotes || 'Maintain visual consistency with previous scene.'}`
        ).join(' ||| ');
        return `[STORYBOARD_AD] Total Scenes: ${scenes.length}. Sequence: ${scenePrompts}`;
    }
    return singlePrompt; // Fallback
};


// SECTION: Reducer for Complex State Management (Enterprise Grade)
// =============================================================

type AppState = {
    projects: AdProject[];
    currentProjectId: string | null;
    isLoading: boolean;
    error: string | null;
    config: AppConfig;
};

type AppAction =
    | { type: 'SET_PROJECTS'; payload: AdProject[] }
    | { type: 'SET_CURRENT_PROJECT'; payload: string | null }
    | { type: 'ADD_PROJECT'; payload: AdProject }
    | { type: 'UPDATE_PROJECT'; payload: AdProject }
    | { type: 'REMOVE_PROJECT'; payload: string }
    | { type: 'ADD_ASSET'; payload: { projectId: string; asset: VideoAsset } }
    | { type: 'REMOVE_ASSET'; payload: { projectId: string; assetId: string } }
    | { type: 'UPDATE_ASSET'; payload: { projectId: string; asset: VideoAsset } }
    | { type: 'SET_LOADING'; payload: boolean }
    | { type: 'SET_ERROR'; payload: string | null }
    | { type: 'UPDATE_CONFIG'; payload: Partial<AppConfig> }
    | { type: 'UPDATE_PROJECT_SUMMARY'; payload: { projectId: string; summary: string } };

const initialAppState: AppState = {
    projects: [],
    currentProjectId: null,
    isLoading: true,
    error: null,
    config: {
        apiKey: null,
        theme: 'dark',
        autoSave: true,
        aiQuotaRemaining: 10000, // Mock initial quota
        defaultSettings: {
            model: 'veo-3.1-ultra-hq',
            aspectRatio: '16:9',
            duration: 10,
            negativePrompt: 'blurry, low quality, watermark, text, artifacts, noise, low frame rate',
            seed: -1,
            stylizationStrength: 75,
            motionControl: 'dynamic',
            fidelityLevel: 'high_res',
            audioStyle: 'cinematic_orchestral',
        },
    },
};

const appReducer: Reducer<AppState, AppAction> = (state, action): AppState => {
    switch (action.type) {
        case 'SET_PROJECTS':
            const firstProjectId = action.payload.length > 0 ? action.payload[0].id : null;
            return {
                ...state,
                projects: action.payload,
                currentProjectId: state.currentProjectId && action.payload.some(p => p.id === state.currentProjectId) 
                    ? state.currentProjectId 
                    : firstProjectId,
                isLoading: false,
            };
        case 'SET_CURRENT_PROJECT':
            return { ...state, currentProjectId: action.payload };
        case 'ADD_PROJECT':
            return { ...state, projects: [...state.projects, action.payload] };
        case 'UPDATE_PROJECT':
            return {
                ...state,
                projects: state.projects.map(p => (p.id === action.payload.id ? action.payload : p)),
            };
        case 'REMOVE_PROJECT':
            const remainingProjects = state.projects.filter(p => p.id !== action.payload);
            const newCurrentProjectId = state.currentProjectId === action.payload 
                ? remainingProjects.length > 0 ? remainingProjects[0].id : null 
                : state.currentProjectId;
            return {
                ...state,
                projects: remainingProjects,
                currentProjectId: newCurrentProjectId,
            };
        case 'ADD_ASSET':
        case 'REMOVE_ASSET':
        case 'UPDATE_ASSET':
            return {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id !== action.payload.projectId) return p;
                    let newAssets: VideoAsset[];
                    if (action.type === 'ADD_ASSET') {
                        newAssets = [action.payload.asset, ...p.assets];
                    } else if (action.type === 'REMOVE_ASSET') {
                        newAssets = p.assets.filter(a => a.id !== action.payload.assetId);
                    } else { // UPDATE_ASSET
                        newAssets = p.assets.map(a => a.id === action.payload.asset.id ? action.payload.asset : a);
                    }
                    return { ...p, assets: newAssets, lastModified: new Date().toISOString() };
                }),
            };
        case 'UPDATE_CONFIG':
            return { ...state, config: { ...state.config, ...action.payload } };
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };
        case 'SET_ERROR':
            return { ...state, error: action.payload, isLoading: false };
        case 'UPDATE_PROJECT_SUMMARY':
             return {
                ...state,
                projects: state.projects.map(p => (p.id === action.payload.projectId ? { ...p, aiSummary: action.payload.summary, lastModified: new Date().toISOString() } : p)),
            };
        default:
            return state;
    }
};

// SECTION: Child Components (AI-Enhanced UI Elements)
// ==================================================

export const ProjectSidebar: React.FC<{
    projects: AdProject[];
    currentProjectId: string | null;
    onSelectProject: (id: string) => void;
    onCreateProject: (name: string, client: string) => void;
    onDeleteProject: (id: string) => void;
    onRenameProject: (id: string, newName: string) => void;
}> = ({ projects, currentProjectId, onSelectProject, onCreateProject, onDeleteProject, onRenameProject }) => {
    const [newProjectName, setNewProjectName] = useState('');
    const [newClientName, setNewClientName] = useState('');
    const [renamingId, setRenamingId] = useState<string | null>(null);
    const [renamingText, setRenamingText] = useState('');

    const handleCreateProject = () => {
        if (newProjectName.trim()) {
            onCreateProject(newProjectName.trim(), newClientName.trim() || 'Unassigned Client');
            setNewProjectName('');
            setNewClientName('');
        }
    };

    const handleRename = (id: string) => {
        if (renamingText.trim() && renamingId) {
            onRenameProject(id, renamingText.trim());
        }
        setRenamingId(null);
        setRenamingText('');
    };

    return (
        <div className="bg-gray-900 border-r border-gray-700 w-72 p-4 flex flex-col h-full shadow-2xl">
            <h3 className="text-2xl font-extrabold text-cyan-400 mb-4 border-b border-gray-700 pb-2">Project Nexus</h3>
            
            {/* New Project Creation Block */}
            <div className="mb-4 p-3 bg-gray-800/70 rounded-lg border border-gray-700">
                <h4 className="text-sm font-semibold text-gray-300 mb-2">New Initiative</h4>
                <input
                    type="text"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleCreateProject()}
                    placeholder="Project Name (e.g., Q2 Campaign)"
                    className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-sm text-white mb-2 focus:ring-cyan-500"
                />
                <input
                    type="text"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleCreateProject()}
                    placeholder="Client Name (Optional)"
                    className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-sm text-white mb-2 focus:ring-cyan-500"
                />
                <button onClick={handleCreateProject} disabled={!newProjectName.trim()} className="w-full bg-cyan-700 hover:bg-cyan-600 text-white p-2 rounded-md text-sm font-medium disabled:opacity-30">
                    Initiate Project
                </button>
            </div>

            <h4 className="text-md font-semibold text-gray-300 mb-2 uppercase tracking-wider">Active Projects ({projects.length})</h4>
            <ul className="space-y-1 overflow-y-auto flex-grow custom-scrollbar">
                {projects.map(project => (
                    <li key={project.id}>
                        <div
                            className={`group flex flex-col p-2 rounded-lg cursor-pointer transition-colors ${currentProjectId === project.id ? 'bg-cyan-700/50 text-white shadow-lg border border-cyan-500' : 'text-gray-300 hover:bg-gray-800/50 border border-transparent'}`}
                            onClick={() => onSelectProject(project.id)}
                        >
                            <div className="flex items-center justify-between w-full">
                                {renamingId === project.id ? (
                                    <input
                                        type="text"
                                        value={renamingText}
                                        onChange={(e) => setRenamingText(e.target.value)}
                                        onBlur={() => handleRename(project.id)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleRename(project.id)}
                                        className="bg-gray-600 text-white w-full text-sm p-1 rounded focus:outline-none"
                                        autoFocus
                                    />
                                ) : (
                                    <span className="truncate font-medium text-sm">{project.name}</span>
                                )}
                                <div className="flex items-center space-x-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button title="Rename" onClick={(e) => { e.stopPropagation(); setRenamingId(project.id); setRenamingText(project.name); }} className="text-gray-400 hover:text-yellow-400 text-xs p-1">âï¸</button>
                                    <button title="Delete" onClick={(e) => { e.stopPropagation(); if(window.confirm(`Confirm deletion of Project: "${project.name}"?`)) onDeleteProject(project.id);}} className="text-gray-400 hover:text-red-500 text-xs p-1">ðï¸</button>
                                </div>
                            </div>
                            <p className="text-xs text-gray-400 mt-0.5 truncate">Client: {project.clientName}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export const GenerationControls: React.FC<{
    settings: GenerationSettings;
    onSettingsChange: (newSettings: Partial<GenerationSettings>) => void;
    isGenerating: boolean;
    aiQuota: number;
}> = ({ settings, onSettingsChange, isGenerating, aiQuota }) => {
    
    const handleRangeChange = (key: keyof GenerationSettings, value: string) => {
        onSettingsChange({ [key]: parseInt(value, 10) });
    };
    
    const handleSelectChange = (key: keyof GenerationSettings, value: string) => {
        onSettingsChange({ [key]: value });
    };

    return (
        <Card title="AI Generation Matrix Configuration" className="shadow-xl border-cyan-800/50">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                
                {/* Model Selection */}
                <div className="col-span-2 lg:col-span-1">
                    <label className="block text-xs font-medium text-cyan-400 mb-1 uppercase">AI Model Core</label>
                    <select
                        value={settings.model}
                        onChange={e => handleSelectChange('model', e.target.value)}
                        disabled={isGenerating}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white text-sm focus:ring-cyan-500"
                    >
                        <option value="veo-3.1-ultra-hq">Veo 3.1 (Ultra HQ)</option>
                        <option value="imagen-video-4-pro">Imagen Video 4 (Pro)</option>
                        <option value="lumiere-hd-001-enterprise">Lumiere HD (Enterprise)</option>
                        <option value="phoenix-v2-stable">Phoenix v2 (Stable)</option>
                    </select>
                </div>
                
                {/* Aspect Ratio */}
                <div>
                    <label className="block text-xs font-medium text-cyan-400 mb-1 uppercase">Output Ratio</label>
                    <select
                        value={settings.aspectRatio}
                        onChange={e => handleSelectChange('aspectRatio', e.target.value)}
                        disabled={isGenerating}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white text-sm"
                    >
                        <option value="16:9">16:9 (Widescreen)</option>
                        <option value="9:16">9:16 (Vertical/Mobile)</option>
                        <option value="1:1">1:1 (Square)</option>
                        <option value="4:5">4:5 (Portrait)</option>
                        <option value="21:9">21:9 (Cinematic)</option>
                        <option value="3:2">3:2 (Standard Photo)</option>
                        <option value="2:3">2:3 (Poster)</option>
                    </select>
                </div>
                
                {/* Duration (Single Mode Only) */}
                <div>
                    <label className="block text-xs font-medium text-cyan-400 mb-1 uppercase">Duration (s): {settings.duration}</label>
                    <input
                        type="range"
                        min={MIN_SCENE_DURATION}
                        max={30} // Capped at 30 for single prompt for cost control
                        step="1"
                        value={settings.duration}
                        onChange={e => handleRangeChange('duration', e.target.value)}
                        disabled={isGenerating}
                        className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-cyan-500 [&::-moz-range-thumb]:bg-cyan-500"
                    />
                </div>
                
                {/* Fidelity Level */}
                <div>
                    <label className="block text-xs font-medium text-cyan-400 mb-1 uppercase">Fidelity Level</label>
                    <select
                        value={settings.fidelityLevel}
                        onChange={e => handleSelectChange('fidelityLevel', e.target.value)}
                        disabled={isGenerating}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white text-sm"
                    >
                        <option value="standard">Standard (Fast)</option>
                        <option value="high_res">High Resolution</option>
                        <option value="4k_preview">4K Preview (High Cost)</option>
                    </select>
                </div>
                
                {/* Stylization Strength */}
                <div className="col-span-2 lg:col-span-1">
                    <label className="block text-xs font-medium text-cyan-400 mb-1 uppercase">Creativity/Adherence: {settings.stylizationStrength}%</label>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={settings.stylizationStrength}
                        onChange={e => handleRangeChange('stylizationStrength', e.target.value)}
                        disabled={isGenerating}
                        className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-cyan-500 [&::-moz-range-thumb]:bg-cyan-500"
                    />
                </div>
                
                {/* Motion Control */}
                <div>
                    <label className="block text-xs font-medium text-cyan-400 mb-1 uppercase">Motion Profile</label>
                    <select
                        value={settings.motionControl}
                        onChange={e => handleSelectChange('motionControl', e.target.value)}
                        disabled={isGenerating}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white text-sm"
                    >
                        <option value="dynamic">Dynamic (Complex)</option>
                        <option value="smooth">Smooth (Subtle)</option>
                        <option value="default">Default</option>
                    </select>
                </div>
                
                {/* Audio Style */}
                <div>
                    <label className="block text-xs font-medium text-cyan-400 mb-1 uppercase">Audio Track</label>
                    <select
                        value={settings.audioStyle}
                        onChange={e => handleSelectChange('audioStyle', e.target.value)}
                        disabled={isGenerating}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white text-sm"
                    >
                        <option value="none">None (Muted)</option>
                        <option value="cinematic_orchestral">Cinematic Orchestral</option>
                        <option value="upbeat_synthwave">Upbeat Synthwave</option>
                        <option value="corporate_minimal">Corporate Minimal</option>
                    </select>
                </div>
                
                {/* Seed Control */}
                <div className="col-span-2 lg:col-span-1">
                     <label className="block text-xs font-medium text-cyan-400 mb-1 uppercase">Seed (Deterministic)</label>
                     <div className="flex">
                        <input
                            type="number"
                            value={settings.seed === -1 ? '' : settings.seed}
                            onChange={e => onSettingsChange({ seed: parseInt(e.target.value, 10) || -1 })}
                            placeholder="Random (-1)"
                            disabled={isGenerating}
                            className="w-full bg-gray-700 border border-gray-600 rounded-l-lg p-2 text-white text-sm"
                        />
                        <button onClick={() => onSettingsChange({seed: -1})} title="Use Random Seed" className="bg-gray-600 hover:bg-gray-500 p-2 rounded-r-lg text-sm font-bold">ð²</button>
                     </div>
                </div>
                
                {/* Quota Display */}
                <div className="col-span-2 lg:col-span-1">
                    <label className="block text-xs font-medium text-gray-400 mb-1 uppercase">AI Compute Quota</label>
                    <div className="w-full bg-gray-700 rounded-lg h-8 flex items-center">
                        <div 
                            className={`h-full rounded-l-lg text-xs font-bold flex items-center px-2 transition-all duration-500 ${aiQuota > 1000 ? 'bg-green-600' : aiQuota > 200 ? 'bg-yellow-600' : 'bg-red-600'}`}
                            style={{ width: `${Math.min(100, (aiQuota / 10000) * 100)}%` }}
                        >
                            {aiQuota.toLocaleString()}
                        </div>
                        <span className="text-xs text-gray-300 px-2 flex-shrink-0">/ 10,000</span>
                    </div>
                </div>
                
                {/* Negative Prompt */}
                <div className="col-span-full">
                    <label className="block text-xs font-medium text-cyan-400 mb-1 uppercase">Negative Prompt (Artifact Suppression)</label>
                    <input
                        type="text"
                        value={settings.negativePrompt}
                        onChange={e => handleSelectChange('