import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import { GraphicsState, GraphicsAction } from '../types/GraphicTypes';

const initialState: GraphicsState = {
    graphics: [],
    settings: {
        resolution: { width: 1920, height: 1080 }
    }
};

const graphicsReducer = (state: GraphicsState, action: GraphicsAction): GraphicsState => {
    switch (action.type) {
        case 'ADD_GRAPHIC': {
            const maxOrder = state.graphics.length > 0
                ? Math.max(...state.graphics.map(g => g.order || 0))
                : -1;
            return {
                ...state,
                graphics: [...state.graphics, { ...action.payload, order: maxOrder + 1 }]
            };
        }
        case 'UPDATE_GRAPHIC':
            return {
                ...state,
                graphics: state.graphics.map((g) =>
                    g.id === action.payload.id ? { ...g, ...(action.payload as any) } : g
                ),
            };
        case 'REMOVE_GRAPHIC':
            return { ...state, graphics: state.graphics.filter((g) => g.id !== action.payload) };
        case 'SET_VISIBLE':
            return {
                ...state,
                graphics: state.graphics.map((g) =>
                    g.id === action.payload.id ? { ...g, visible: action.payload.visible } : g
                ),
            };
        case 'UPDATE_SETTINGS':
            return { ...state, settings: { ...state.settings, ...action.payload } };
        case 'REORDER_GRAPHICS': {
            const newOrder = action.payload; // array of IDs in new order
            return {
                ...state,
                graphics: state.graphics.map(g => {
                    const index = newOrder.indexOf(g.id);
                    return index !== -1 ? { ...g, order: index } : g;
                })
            };
        }
        case 'SYNC_STATE':
            return action.payload;
        default:
            return state;
    }
};

const GraphicsContext = createContext<{
    state: GraphicsState;
    dispatch: React.Dispatch<GraphicsAction>;
} | undefined>(undefined);





export function GraphicsProvider({ children }: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(graphicsReducer, initialState);
    const stateRef = useRef(state);

    // Polling Logic
    useEffect(() => {
        const fetchState = async () => {
            try {
                // Fetch settings
                const setRes = await fetch('http://localhost:3001/settings');
                const settings = await setRes.json();

                // Fetch graphics
                const graphRes = await fetch('http://localhost:3001/graphics');
                const graphics = await graphRes.json();

                const newState: GraphicsState = { settings, graphics };

                // Only dispatch if different (simple check)
                if (JSON.stringify(newState) !== JSON.stringify(stateRef.current)) {
                    dispatch({ type: 'SYNC_STATE', payload: newState });
                }
            } catch (e) {
                // console.warn("Polling failed", e);
            }
        };

        const interval = setInterval(fetchState, 1000); // 1s sync
        fetchState(); // Initial load

        return () => clearInterval(interval);
    }, []);

    // Sync state changes to API
    useEffect(() => {
        stateRef.current = state;
    }, [state]);

    // Enhanced dispatch to sync to API
    const enhancedDispatch = async (action: GraphicsAction) => {
        // Optimistic update
        dispatch(action);

        // Sync to API based on action
        try {
            if (action.type === 'ADD_GRAPHIC') {
                await fetch('http://localhost:3001/graphics', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(action.payload)
                });
            } else if (action.type === 'UPDATE_GRAPHIC') {
                await fetch(`http://localhost:3001/graphics/${action.payload.id}`, {
                    method: 'PUT', // or PATCH
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(action.payload)
                });
            } else if (action.type === 'REMOVE_GRAPHIC') {
                await fetch(`http://localhost:3001/graphics/${action.payload}`, { method: 'DELETE' });
            } else if (action.type === 'SET_VISIBLE') {
                await fetch(`http://localhost:3001/graphics/${action.payload.id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ visible: action.payload.visible })
                });
            } else if (action.type === 'REORDER_GRAPHICS') {
                // Bulk update order for all graphics
                // json-server doesn't support bulk PATCH well without plugins
                // We'll update each graphic individually for simplicity, though it's not ideal for perf
                // In a real app, we'd have a bulk update endpoint
                const updates = action.payload.map((id, index) =>
                    fetch(`http://localhost:3001/graphics/${id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ order: index })
                    })
                );
                await Promise.all(updates);
            } else if (action.type === 'UPDATE_SETTINGS') {
                // Assuming settings is a single object in json-server, but json-server default is list.
                // We structured db.json with "settings" object. json-server routes object roots as singular resource if mapped.
                // Standard json-server behavior for non-array root: GET /settings returns object. POST/PUT to /settings.
                await fetch('http://localhost:3001/settings', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...state.settings, ...action.payload })
                });
            }
        } catch (e) {
            console.error("API Sync failed", e);
        }
    };

    return (
        <GraphicsContext.Provider value={{ state, dispatch: enhancedDispatch }}>
            {children}
        </GraphicsContext.Provider>
    );
}

export function useGraphics() {
    const context = useContext(GraphicsContext);
    if (!context) {
        throw new Error('useGraphics must be used within a GraphicsProvider');
    }
    return context;
}
