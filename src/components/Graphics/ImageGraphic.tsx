import React from 'react';
import { ImageGraphic as ImageGraphicType } from '../../types/GraphicTypes';

interface ImageGraphicProps {
    data: ImageGraphicType;
    style?: React.CSSProperties;
    visible?: boolean;
}

export const ImageGraphic: React.FC<ImageGraphicProps> = ({ data, style, visible = true }) => {
    // Simple image rendering. 
    // In the future, we could add animations or canvas rendering like ModernCanvasGraphic.
    // For now, standard DOM img tag with absolute positioning.

    // Default styles
    const defaultStyle: React.CSSProperties = {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        objectFit: 'contain',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.5s ease-in-out',
        ...style // Allow overrides
    };

    // If position is 'pip', we might want specific default coordinates, but 
    // usually the 'style' prop coming from the renderer/editor will handle x/y/width/height.

    return (
        <img
            src={data.url}
            alt={data.name || 'Graphic'}
            style={defaultStyle}
            onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                console.warn('Image load failed:', data.url);
            }}
        />
    );
};
