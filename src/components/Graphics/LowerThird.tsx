import React from 'react';
import { Graphicinstance } from '../../types/GraphicTypes';
import { ModernCanvasGraphic } from './ModernCanvasGraphic';

interface LowerThirdProps {
    data: any;
    style?: React.CSSProperties;
    visible?: boolean;
}

export const LowerThird: React.FC<LowerThirdProps> = ({ data, style, visible = true }) => {
    // Extract position from style to pass as layout to ModernCanvasGraphic
    // In Editor, style.left/top are 0 (overridden by Canvas), so x/y will be 0.
    // In Output, style.left/top are actual values, so x/y will be proper.
    let x = 0;
    let y = 0;

    if (style) {
        if (typeof style.left === 'string') x = parseInt(style.left, 10);
        else if (typeof style.left === 'number') x = style.left;

        if (typeof style.top === 'string') y = parseInt(style.top, 10);
        else if (typeof style.top === 'number') y = style.top;
    }

    const graphicInstance: Graphicinstance = {
        id: 'temp',
        type: 'LOWER_THIRD',
        visible: visible, // Pass actual visibility
        name: 'Lower Third',
        ...data, // Spread title, variant, etc. to root
        variant: data.variant || 'standard', // Default to standard if missing
        introText: data.introText || (data.variant === 'breaking' ? 'PILNE' : ''), // Auto-set intro text
        data: data, // Keep for legacy/compatibility if needed
        style: style,
        layout: { x, y, scale: 1, rotation: 0 }
    } as Graphicinstance;

    return <ModernCanvasGraphic data={graphicInstance} visible={visible} />;
};
