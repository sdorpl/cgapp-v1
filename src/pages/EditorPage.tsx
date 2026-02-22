import React from 'react';
import { Canvas } from '../components/Editor/Canvas';
import { ControlPanel } from '../components/Editor/ControlPanel';
import { useGraphics } from '../context/GraphicsContext';
import { GraphicType } from '../types/GraphicTypes';

export const EditorPage: React.FC = () => {
    const { state, dispatch } = useGraphics();

    const onAddGraphic = (type: GraphicType) => {
        const id = Math.random().toString(36).substr(2, 9);
        const newGraphic = {
            id,
            type,
            visible: true,
            name: type,
            data: getDefaultData(type as any),
            style: { left: '100px', top: '800px' }
        };
        // @ts-ignore
        dispatch({ type: 'ADD_GRAPHIC', payload: newGraphic });
    };

    const removeGraphic = (id: string) => {
        dispatch({ type: 'REMOVE_GRAPHIC', payload: id });
    };

    const onUpdateGraphic = (id: string, data: any, style?: React.CSSProperties) => {
        // @ts-ignore
        dispatch({ type: 'UPDATE_GRAPHIC', payload: { id, data, style } });
    };

    const getDefaultData = (type: string) => {
        switch (type) {
            case 'lowerThird': return { title: 'John Doe', subtitle: 'Software Engineer' };
            case 'ticker': return { items: ['Breaking News 1', 'Breaking News 2'] };
            case 'cityBar': return { city: 'New York' };
            case 'liveBug': return { active: true };
            case 'clock': return {};
            default: return {};
        }
    };

    // Transform GraphicInstance to match the props expected by components if needed
    // Current components expect array of GraphicInstance which matches our state

    return (
        <div className="app-container" style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden' }}>
            <div style={{ flex: 1, position: 'relative' }}>
                <Canvas graphics={state.graphics} />
            </div>
            <ControlPanel
                graphics={state.graphics}
                onAddGraphic={onAddGraphic}
                onRemoveGraphic={removeGraphic}
                onUpdateGraphic={onUpdateGraphic}
            />
        </div>
    );
};
