import type { GraphicLayout } from '../types/GraphicTypes';

/**
 * Calculates the CSS transform style for a graphic based on its layout properties.
 * This ensures consistent positioning across all graphic types (HTML, Canvas, React).
 */
export const getLayoutTransform = (layout?: GraphicLayout, autoScale: number = 1): React.CSSProperties => {
    const { x = 0, y = 0, scale = 1, rotation = 0 } = layout || {};

    return {
        // We use translate first, then rotate, then scale. 
        // Note: The order in transform string matters.
        // Usually: translate -> rotate -> scale is the expected behavior for "positioning an object".
        transform: `scale(${autoScale}) translate(${x}px, ${y}px) scale(${scale}) rotate(${rotation}deg)`,
        transformOrigin: '0 0', // Top-left origin for cleaner positioning from (0,0)
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none'
    };
};

/**
 * Validates a template to ensure it has necessary fields before import/conversion.
 */
export const validateTemplate = (template: any): { valid: boolean; error?: string } => {
    if (!template) return { valid: false, error: 'No template data provided' };
    if (!template.name) return { valid: false, error: 'Template name is missing' };
    if (!template.type) return { valid: false, error: 'Template type is missing' };

    // Check if it has at least one template format (HTML/CSS/JS or React)
    const hasVinciFlow = template.html_template && template.css_template;
    const hasReact = template.implementation_type === 'REACT_CANVAS' && template.react_code;

    if (!hasVinciFlow && !hasReact) {
        return { valid: false, error: 'Template must have either HTML/CSS/JS templates or React Code' };
    }

    return { valid: true };
};
