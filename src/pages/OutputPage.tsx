import React from 'react';
import { useGraphics } from '../context/GraphicsContext';
import { GraphicRenderer } from '../components/GraphicRenderer';

export const OutputPage: React.FC = () => {
    const { state } = useGraphics();

    return (
        <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '1920px',
            height: '1080px',
            overflow: 'hidden',
            backgroundColor: 'transparent' // Transparent for OBS
        }}>
            <GraphicRenderer graphics={state.graphics} />
        </div>
    );
};
