import React, { useState, useRef, useCallback } from 'react';
import { useGraphics } from '../context/GraphicsContext';
import { MonitorView } from '../components/Broadcast/MonitorView';
import { ShotboxGrid } from '../components/Broadcast/ShotboxGrid';
import { InspectorModal } from '../components/Broadcast/InspectorModal';
import { TemplateSelectorModal } from '../components/Broadcast/TemplateSelectorModal';
import { Plus, MonitorPlay, LayoutGrid, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Graphic } from '../types/GraphicTypes';

// Initial state setup

const ControlPanelPage: React.FC = () => {
    const { state, dispatch } = useGraphics();

    // Monitors State
    const [previewGraphic, setPreviewGraphicState] = useState<Graphic | null>(null);
    const previewRef = useRef<Graphic | null>(null);
    const [isInspectorOpen, setIsInspectorOpen] = useState(false);
    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

    // Wrapper: syncs ref + state so handleUpdateActive always reads fresh data
    const setPreviewGraphic = useCallback((g: Graphic | null) => {
        previewRef.current = g;
        setPreviewGraphicState(g);
    }, []);

    // Find the graphics currently visible on Program (Multi-layer support)
    const activeGraphics = state.graphics.filter(g => g.visible);

    const handlePreview = (graphic: Graphic) => {
        // Deep copy to allow editing in preview without affecting shotbox immediately
        setPreviewGraphic(JSON.parse(JSON.stringify(graphic)));
    };

    const handleTake = (graphic: Graphic) => {
        // Toggle visibility for multi-layering
        // If it's visible, hide it. If it's hidden, show it.
        const targetVisible = !graphic.visible;
        dispatch({ type: 'SET_VISIBLE', payload: { id: graphic.id, visible: targetVisible } });
    };

    const handleUpdateActive = () => {
        // Read from ref to get the latest value (avoids stale closure from React batching)
        const g = previewRef.current;
        if (g) {
            dispatch({ type: 'UPDATE_GRAPHIC', payload: g });
        }
    };

    const handleTakePreview = () => {
        const g = previewRef.current;
        if (g) {
            // Save first
            dispatch({ type: 'UPDATE_GRAPHIC', payload: g });

            // For Take Preview, we usually want to force SHOW this specific graphic
            // If it's already on air, we just update it (which happened above).
            // If it's not on air, we put it on air.
            if (!g.visible) {
                dispatch({ type: 'SET_VISIBLE', payload: { id: g.id, visible: true } });
            }
        }
    }

    const handleClearProgram = () => {
        state.graphics.forEach(g => {
            if (g.visible) {
                dispatch({ type: 'SET_VISIBLE', payload: { id: g.id, visible: false } });
            }
        });
    }

    const handleNewGraphic = () => {
        setIsTemplateModalOpen(true);
    };

    const handleSelectTemplate = (template: any) => {
        const newG: Graphic = {
            id: crypto.randomUUID(),
            type: template.type,
            visible: false,
            name: `${template.name} (${new Date().toLocaleTimeString()})`,
            // Map default fields to graphic properties
            title: template.defaultFields?.title || 'Title',
            subtitle: template.defaultFields?.subtitle || 'Subtitle',
            introText: template.defaultFields?.introText || 'PILNE',

            variant: 'custom', // Use custom to trigger advanced renderer if using JSON templates, or standard if specific logic exists
            templateId: template.id,

            // Standard Animation Defaults
            animation: { in: { type: 'slide', direction: 'left', duration: 0.5, delay: 0 }, out: { type: 'fade', direction: 'left', duration: 0.5, delay: 0 } },

            // Style Mapping
            style: {
                background: {
                    color: template.defaultFields?.primaryColor || '#0047AB',
                    opacity: 1,
                    borderColor: template.defaultFields?.secondaryColor,
                    borderWidth: 0,
                    borderRadius: 0
                },
                typography: {
                    color: '#ffffff',
                    fontFamily: 'Arial',
                    fontSize: template.defaultFields?.titleSize || 30,
                    fontWeight: 'bold'
                },
                subtitleTypography: {
                    color: '#eeeeee',
                    fontFamily: 'Arial',
                    fontSize: template.defaultFields?.subtitleSize || 20,
                    fontWeight: 'normal'
                }
            },

            // Default Layout
            layout: { x: 100, y: 800, scale: 1, ...template.defaultLayout }
        } as any;

        dispatch({ type: 'ADD_GRAPHIC', payload: newG });
        setPreviewGraphic(newG);
        setIsTemplateModalOpen(false);
    };

    return (
        <div className="flex flex-col h-screen bg-gray-950 text-white overflow-hidden font-sans">
            {/* HERADER */}
            <header className="h-14 bg-gray-900 border-b border-gray-800 flex justify-between items-center px-4 shrink-0">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-xl shadow-lg shadow-blue-900/50">V</div>
                    <h1 className="text-lg font-bold tracking-tight text-gray-200">VinciFlow <span className="text-blue-500 text-xs uppercase ml-1">Studio</span></h1>
                </div>

                <div className="flex items-center gap-4 text-sm">
                    {/* Tools */}
                    <div className="flex items-center gap-2 mr-4 border-r border-gray-700 pr-4">
                        <Link to="/editor" className="text-gray-400 hover:text-white transition-colors flex items-center gap-1">
                            <LayoutGrid size={16} /> Edytor
                        </Link>
                        <Link to="/converter" className="text-gray-400 hover:text-white transition-colors flex items-center gap-1">
                            <span className="font-mono bg-gray-800 px-1 rounded text-xs">&lt;/&gt;</span> Konwerter
                        </Link>
                    </div>

                    {/* Clock or Status could go here */}
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 rounded text-gray-400">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        ONLINE
                    </div>
                    <Link to="/output" target="_blank" className="hover:text-blue-400 transition-colors flex items-center gap-1">
                        <MonitorPlay size={16} /> WYJŚCIE
                    </Link>
                </div>
            </header>

            {/* MAIN WORKSPACE */}
            <div className="flex flex-1 overflow-hidden">

                {/* LEFT/CENTER: MONITORS & SHOTBOX */}
                <div className="flex-1 flex flex-col min-w-0">

                    {/* TOP: MONITORS */}
                    <div className="flex-[2] min-h-[350px] bg-gray-925 flex p-2 gap-2 border-b border-gray-800">
                        {/* PREVIEW MONITOR */}
                        <div className="flex-1 flex flex-col gap-2">
                            <MonitorView
                                label="PODGLĄD"
                                graphic={previewGraphic}
                                borderColor="green"
                                showGrid={true}
                                className="flex-1"
                            />
                            <div className="h-12 bg-gray-900 rounded border border-gray-800 flex items-center justify-between px-2">
                                <span className="text-xs text-gray-500 font-mono pl-2">NEXT: {previewGraphic?.name || '---'}</span>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setIsInspectorOpen(true)}
                                        disabled={!previewGraphic}
                                        className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-bold uppercase transition-colors disabled:opacity-50 flex items-center gap-2"
                                    >
                                        <Settings size={14} /> EDYTUJ
                                    </button>
                                    <button
                                        onClick={handleUpdateActive}
                                        disabled={!previewGraphic}
                                        className="px-4 py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-xs font-bold uppercase transition-colors disabled:opacity-50"
                                    >
                                        Aktualizuj
                                    </button>
                                    <button
                                        onClick={handleTakePreview}
                                        disabled={!previewGraphic}
                                        className="px-6 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded text-xs font-bold uppercase shadow-lg shadow-green-900/30 transition-all active:scale-95 disabled:opacity-50"
                                    >
                                        WEJDŹ (TAKE)
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* PROGRAM MONITOR */}
                        <div className="flex-1 flex flex-col gap-2">
                            <MonitorView
                                label="PROGRAM"
                                graphics={state.graphics} // Pass ALL graphics so Renderer handles visibility/animation
                                borderColor="red"
                                className="flex-1"
                            />
                            <div className="h-12 bg-gray-900 rounded border border-gray-800 flex items-center justify-between px-2">
                                <span className="text-xs text-red-500 font-bold pl-2 animate-pulse">ON AIR: {activeGraphics.length} LAYERS</span>
                                <button
                                    onClick={handleClearProgram}
                                    className="px-4 py-1.5 bg-red-900/30 hover:bg-red-900/50 text-red-400 border border-red-900/50 rounded text-xs font-bold uppercase transition-colors"
                                >
                                    WYCZYŚĆ (CLEAR)
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* BOTTOM: SHOTBOX */}
                    <div className="flex flex-col flex-1 min-h-0 bg-gray-900">
                        <div className="h-10 bg-gray-850 border-b border-gray-800 flex items-center px-4 justify-between">
                            <div className="flex items-center gap-4">
                                <span className="text-xs font-bold uppercase text-gray-400 flex items-center gap-1">
                                    <LayoutGrid size={14} /> BANK GRAFIK
                                </span>
                            </div>
                            <button
                                onClick={handleNewGraphic}
                                className="flex items-center gap-1 text-xs bg-blue-600 hover:bg-blue-500 px-3 py-1 rounded text-white font-medium transition-colors"
                            >
                                <Plus size={14} /> Nowa Grafika
                            </button>
                        </div>
                        <div className="flex-1 overflow-hidden relative">
                            <ShotboxGrid
                                graphics={state.graphics}
                                onPreview={handlePreview}
                                onTake={handleTake}
                                onDelete={(id) => dispatch({ type: 'REMOVE_GRAPHIC', payload: id })}
                                onReorder={(newOrder) => dispatch({ type: 'REORDER_GRAPHICS', payload: newOrder })}
                                activeIds={activeGraphics.map(g => g.id)}
                                previewId={previewGraphic?.id}
                            />
                        </div>
                    </div>

                    {/* RIGHT SIDEBAR REMOVED - NOW USING MODAL */}

                </div>

                <InspectorModal
                    isOpen={isInspectorOpen}
                    onClose={() => setIsInspectorOpen(false)}
                    graphic={previewGraphic}
                    onChange={setPreviewGraphic}
                    onSave={handleUpdateActive}
                />

                <TemplateSelectorModal
                    isOpen={isTemplateModalOpen}
                    onClose={() => setIsTemplateModalOpen(false)}
                    onSelect={handleSelectTemplate}
                />
            </div>
        </div>
    );
};

export default ControlPanelPage;
