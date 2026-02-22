import React from 'react';
import { ModernLowerThird } from './Graphics/ModernLowerThird'; // Import new component
import { Ticker } from './Graphics/Ticker';
import { CityBar } from './Graphics/CityBar';
import { LiveBug } from './Graphics/LiveBug';
import { Clock } from './Graphics/Clock';
import { ImageGraphic } from './Graphics/ImageGraphic';
import { Graphic, ImageGraphic as ImageGraphicType } from '../types/GraphicTypes';

import { useTemplates } from '../context/TemplateContext';
import VinciFlowGraphic from './Graphics/VinciFlowGraphic';

interface GraphicRendererProps {
    graphics: Graphic[];
    renderWrapper?: (component: React.ReactNode, graphic: Graphic) => React.ReactNode;
    style?: React.CSSProperties;
}

export const GraphicRenderer: React.FC<GraphicRendererProps> = ({ graphics, renderWrapper, style }) => {
    // Access templates to resolve templateId
    const { templates } = useTemplates();

    return (
        <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            pointerEvents: renderWrapper ? 'auto' : 'none',
            ...style
        }}>
            {graphics
                .sort((a, b) => (a.order || 0) - (b.order || 0))
                .map(g => {
                    let rendered = null;

                    const commonStyle: React.CSSProperties = {
                        position: 'absolute',
                        left: g.layout?.x ?? 0,
                        top: g.layout?.y ?? 0,
                        transform: `scale(${g.layout?.scale ?? 1})`,
                        transformOrigin: 'top left',
                        ...(g.style || {}),
                        // Allow explicit width/height override
                        ...(g.layout?.width ? { width: `${g.layout.width}px` } : {}),
                        ...(g.layout?.height ? { height: `${g.layout.height}px` } : {})
                    };

                    // KEY CHANGE: Check if this graphic uses a Template and if we have that template
                    // If so, use HtmlTemplateGraphic instead of the Canvas renderer
                    // DEBUG: Check what's happening
                    // console.log(`Graphic ${g.id} type=${g.type} templateId=${(g as any).templateId}`);

                    if ((g as any).templateId) {
                        const templateId = (g as any).templateId;
                        const template = templates.find(t => t.id === templateId);

                        if (template) {
                            rendered = <VinciFlowGraphic template={template} data={g as any} visible={g.visible} />;
                            // We return early or break, but we need to Wrap it below.
                            // So we just assign to 'rendered' and let the switch skip or be ignored.
                        }
                    }

                    // Only proceed to standard switch if NOT already rendered by template
                    if (!rendered) {
                        switch (g.type) {
                            case 'LOWER_THIRD':
                                // NEW: Use ModernLowerThird instead of Canvas-based LowerThird
                                // We pass the entire graphic object as 'data' to give it full access to style/typography
                                rendered = <ModernLowerThird data={g as any} style={commonStyle} visible={g.visible} />;
                                break;
                            case 'TICKER':
                                const tickerStyle = {
                                    ...commonStyle,
                                    width: g.layout?.width ? `${g.layout.width}px` : (g.layout?.x ? 'auto' : '100%')
                                };
                                rendered = <Ticker data={g as any} style={tickerStyle} visible={g.visible} />;
                                break;
                            case 'IMAGE':
                                rendered = <ImageGraphic data={g as ImageGraphicType} style={commonStyle} visible={g.visible} />;
                                break;

                            // Legacy support if types are mixed during dev
                            case 'cityBar' as any:
                                if (!g.visible) return null;
                                rendered = <CityBar data={g as any} style={g.style} />;
                                break;
                            case 'liveBug' as any:
                                rendered = <LiveBug active={g.visible} style={g.style} />;
                                break;
                            case 'clock':
                            case 'CLOCK':
                                rendered = <Clock data={g as any} style={commonStyle} visible={g.visible} />;
                                break;
                        }
                    }

                    if (!rendered) return null;

                    if (renderWrapper) {
                        return <React.Fragment key={g.id}>{renderWrapper(rendered, g)}</React.Fragment>;
                    }

                    return <React.Fragment key={g.id}>{rendered}</React.Fragment>;
                })}
        </div>
    );
};
