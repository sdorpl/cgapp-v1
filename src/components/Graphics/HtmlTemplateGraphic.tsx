import React, { useEffect, useRef, useMemo } from 'react';
import { Graphicinstance } from '../../types/GraphicTypes';
import { VinciFlowTemplate } from '../../types/TemplateTypes';

interface HtmlTemplateGraphicProps {
    graphic: Graphicinstance;
    template: VinciFlowTemplate;
    scale?: number;
}

export const HtmlTemplateGraphic: React.FC<HtmlTemplateGraphicProps> = ({ graphic, template }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const styleRef = useRef<HTMLStyleElement | null>(null);

    // 1. Prepare Data for Substitution
    const templateData = useMemo(() => {
        // Base mapping only maps known fields.
        // In a real app, this should be more dynamic or allow custom JSON fields.
        const replacements: Record<string, string> = {
            '{{TITLE}}': graphic.style?.typography?.title || (graphic as any).title || '',
            '{{SUBTITLE}}': (graphic as any).subtitle || '',
            '{{PRIMARY_COLOR}}': graphic.style?.background?.color || '#2563eb',
            '{{SECONDARY_COLOR}}': graphic.style?.background?.borderColor || '#facc15',
            '{{ID}}': `vf-${graphic.id}`, // Unique ID for scoping
        };

        return replacements;
    }, [graphic]);

    // 2. Process HTML and CSS
    const { html, css, js } = useMemo(() => {
        let processedHtml = template.html_template || '';
        let processedCss = template.css_template || '';
        let processedJs = template.js_template || '';

        // Replace placeholders
        // Replace placeholders
        Object.entries(templateData).forEach(([key, value]) => {
            // Escape special characters for RegExp
            const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(escapedKey, 'g');
            processedHtml = processedHtml.replace(regex, value);
            processedCss = processedCss.replace(regex, value);
            processedJs = processedJs.replace(regex, value);
        });

        // Scope CSS to this specific instance to prevent conflicts
        // We wrap the CSS selector with the unique ID, assuming the template author uses classes
        // A better way for production is Shadow DOM, but for now we prefix selectors or rely on ID
        // The simple way: The root element in HTML usually has an ID or class.
        // Let's modify the template to ensure root has the ID.

        // Actually, let's just use the ID we injected `vf-${graphic.id}` as the container ID.
        // We assume the user's HTML template is wrapped in a container that we can assign this ID to, 
        // OR we wrap it ourselves.

        return { html: processedHtml, css: processedCss, js: processedJs };
    }, [template, templateData]);

    // 3. Inject CSS
    useEffect(() => {
        const styleId = `style-${graphic.id}`;
        let styleEl = document.getElementById(styleId) as HTMLStyleElement;

        if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.id = styleId;
            document.head.appendChild(styleEl);
        }
        styleRef.current = styleEl;

        styleEl.textContent = css;

        return () => {
            // Cleanup on unmount
            if (styleEl && document.head.contains(styleEl)) {
                // document.head.removeChild(styleEl); // Optional: keep if we want persistence or cache
                styleEl.remove();
            }
        };
    }, [css, graphic.id]);

    // 4. Handle Lifecycle (JS Animations)
    useEffect(() => {
        if (!containerRef.current) return;

        // Execute JS Template Logic
        // The JS template is expected to attach methods to the root element:
        // root.__slt_show() and root.__slt_hide()

        // Safety: Run in a Function constructor or just eval (careful!)
        // In a strictly controlled environment like this local app, eval-like behavior is acceptable for "templates"
        // provided by the user (who is the developer here).
        try {
            // We wrap in a closure
            const safeJs = `
                (function() {
                    try {
                        ${js}
                    } catch(e) {
                        console.error("Template JS Error:", e);
                    }
                })();
            `;

            // Execute
            // eslint-disable-next-line no-eval
            window.eval(safeJs);

            const rootEl = document.getElementById(`vf-${graphic.id}`);
            if (rootEl && graphic.visible) {
                // Trigger Show
                if ((rootEl as any).__slt_show) {
                    (rootEl as any).__slt_show();
                }
            } else if (rootEl && !graphic.visible) {
                // Trigger Hide
                if ((rootEl as any).__slt_hide) {
                    (rootEl as any).__slt_hide();
                }
            }

        } catch (err) {
            console.error("Failed to execute template JS:", err);
        }

    }, [js, graphic.id, graphic.visible]); // Re-run if visible changes to trigger animation

    return (
        <div
            ref={containerRef}
            id={`vf-${graphic.id}`} // The ID used by JS/CSS
            dangerouslySetInnerHTML={{ __html: html }}
            style={{
                position: 'absolute',
                left: graphic.layout?.x || 0,
                top: graphic.layout?.y || 0,
                transform: `scale(${graphic.layout?.scale || 1})`,
                transformOrigin: 'top left',
                // We don't apply other styles here, assuming the template handles them via CSS
                width: graphic.layout?.width ? `${graphic.layout.width}px` : 'auto',
                height: graphic.layout?.height ? `${graphic.layout.height}px` : 'auto',
                pointerEvents: 'none' // Graphic itself is usually non-interactive
            }}
        />
    );
};
