import React from 'react';
import Draggable from 'react-draggable';
import { GraphicRenderer } from '../GraphicRenderer';
import { Graphic } from '../../types/GraphicTypes';

interface CanvasProps {
    graphics: Graphic[];
    onUpdateGraphic?: (id: string, data: any, style: React.CSSProperties) => void;
}

export const Canvas: React.FC<CanvasProps> = ({ graphics, onUpdateGraphic }) => {
    // 1920x1080 scaled down to fit in the window or container
    const scale = 0.5; // Example scale for editor view
    const width = 1920 * scale;
    const height = 1080 * scale;

    const renderWrapper = (component: React.ReactNode, g: Graphic) => {
        const x = parseInt(g.style?.left?.toString() || '0', 10);
        const y = parseInt(g.style?.top?.toString() || '0', 10);

        return (
            <Draggable
                key={g.id}
                position={{ x, y }}
                scale={scale}
                onStop={(_e, data) => {
                    if (onUpdateGraphic) {
                        onUpdateGraphic(g.id, {}, {
                            top: `${data.y}px`,
                            left: `${data.x}px`
                        });
                    }
                }}
            >
                <div style={{ position: 'absolute', cursor: 'grab', pointerEvents: 'auto' }}>
                    {React.cloneElement(component as React.ReactElement, {
                        style: { ...g.style, top: 0, left: 0, position: 'relative' }
                    })}
                </div>
            </Draggable>
        );
    };

    return (
        <div style={{
            width: `${width}px`,
            height: `${height}px`,
            backgroundColor: '#1a1a1a',
            backgroundImage: 'linear-gradient(45deg, #222 25%, transparent 25%), linear-gradient(-45deg, #222 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #222 75%), linear-gradient(-45deg, transparent 75%, #222 75%)',
            backgroundSize: '20px 20px',
            backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
            position: 'relative',
            overflow: 'hidden',
            border: '1px solid #333'
        }}>
            <GraphicRenderer
                graphics={graphics}
                renderWrapper={onUpdateGraphic ? renderWrapper : undefined}
                style={{ transform: `scale(${scale})`, transformOrigin: '0 0', width: '1920px', height: '1080px' }}
            />
        </div>
    );
};
