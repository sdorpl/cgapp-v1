import React, { useRef, useEffect, useState } from 'react';
import { getLayoutTransform } from '../../utils/TemplateUtils';
import { Graphicinstance, LowerThirdGraphic } from '../../types/GraphicTypes';

interface ModernCanvasGraphicProps {
    data: Graphicinstance;
    visible: boolean;
    onExited?: () => void;
}

/**
 * Ported from reference app.
 * Renders a high-quality Canvas based lower third with animations.
 */
export const ModernCanvasGraphic: React.FC<ModernCanvasGraphicProps> = ({ data, visible, onExited }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const requestRef = useRef<number>(0);
    const stateRef = useRef<'HIDDEN' | 'IN' | 'STAY' | 'OUT'>('HIDDEN');
    const progressRef = useRef<number>(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const [autoScale, setAutoScale] = useState(1);

    // Auto-scaling logic
    useEffect(() => {
        const updateScale = () => {
            if (containerRef.current) {
                // Determine scale based on container width vs 1920 native width
                // For now, assuming 1:1 or handled by parent scaling, setting 1 to avoid double scaling
                setAutoScale(1);
            }
        };
        updateScale();
    }, []);

    const hexToRgba = (hex: string, alpha: number) => {
        if (!hex || !hex.startsWith('#')) return `rgba(0,0,0,${alpha})`;
        let r = parseInt(hex.slice(1, 3), 16),
            g = parseInt(hex.slice(3, 5), 16),
            b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    const easeOutExpo = (x: number): number => x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
    const easeInExpo = (x: number): number => x === 0 ? 0 : Math.pow(2, 10 * x - 10);

    const dataRef = useRef(data);
    // Also track animation settings
    const animRef = useRef({
        inDuration: ((data as any).animation?.in?.duration ?? 0.5),
        outDuration: ((data as any).animation?.out?.duration ?? 0.3),
    });

    useEffect(() => {
        dataRef.current = data;
        animRef.current = {
            inDuration: ((data as any).animation?.in?.duration ?? 0.5),
            outDuration: ((data as any).animation?.out?.duration ?? 0.3),
        };
    }, [data]);

    const drawSqueezedText = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, fontSize: number, fontColor: string, fontName: string) => {
        if (!text) return;
        ctx.font = `900 ${fontSize}px "${fontName}", Arial, sans-serif`;
        const metrics = ctx.measureText(text);
        const textWidth = metrics.width;

        let scale = 1;
        if (textWidth > maxWidth && maxWidth > 0) {
            scale = maxWidth / textWidth;
        }

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, 1);
        ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = fontColor;
        ctx.textBaseline = "middle";
        ctx.fillText(text, 0, 0);
        ctx.restore();
    };

    const animate = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const currentGraphic = dataRef.current;
        const graphicData = currentGraphic; // explicit var for clarity

        // Cast to LowerThirdGraphic for config access if applicable
        const ltGraphic = graphicData.type === 'LOWER_THIRD' ? (graphicData as LowerThirdGraphic) : null;

        // --- DYNAMIC STYLING ---
        const style = graphicData.style || {};
        const layout = graphicData.layout || {};

        // Typography Defaults - Safely access nested properties
        const titleFont = style.typography?.fontFamily || 'Roboto Condensed';
        const titleSize = style.typography?.fontSize || 40;
        const titleWeight = style.typography?.fontWeight || 'bold';
        const titleColor = style.typography?.color || '#ffffff';
        const subFont = style.subtitleTypography?.fontFamily || 'Roboto Condensed';
        const subSize = style.subtitleTypography?.fontSize || 24;
        const subWeight = style.subtitleTypography?.fontWeight || 'normal';
        const subColor = style.subtitleTypography?.color || '#dddddd';

        // Background Defaults
        const bgColor = style.background?.color || '#1e3a8a'; // Default blue
        const bgOpacity = style.background?.opacity ?? 1;
        const borderColor = style.background?.borderColor || ltGraphic?.accentColor || '#3b82f6';
        const borderWidth = style.background?.borderWidth ?? 0;
        const radius = style.background?.borderRadius ?? 0;

        const config = {
            primary: '#1930ff',
            secondary: '#ffffff',
            titleColor: titleColor,
            titleSize: titleSize,
            subSize: subSize,
            title: ltGraphic?.title || '',
            subtitle: ltGraphic?.subtitle || '',
            font: titleFont,
            introText: ltGraphic?.introText || "PILNE",
            showIntro: true,
            dimensions: { autoWidth: true }
        };

        const subBarBg = hexToRgba('#000000', 0.9);
        let state = stateRef.current;
        let progress = progressRef.current;

        if (state === 'HIDDEN') {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            return;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (state === 'IN') {
            // delta = 1 / (duration_s * 60fps)
            const delta = 1 / Math.max((animRef.current.inDuration * 60), 1);
            progress += delta;
            if (progress >= 1) {
                progress = 1;
                state = 'STAY';
                stateRef.current = 'STAY';
            }
        } else if (state === 'OUT') {
            const delta = 1 / Math.max((animRef.current.outDuration * 60), 1);
            progress -= delta;
            if (progress <= 0) {
                progress = 0;
                state = 'HIDDEN';
                stateRef.current = 'HIDDEN';
                if (onExited) onExited();
            }
        }
        progressRef.current = progress;

        const padding = 15;
        const titleH = 65 + (padding * 1.5);
        const subH = config.subSize + padding + 10;
        let totalW = 1200;
        const accentW = 25;

        // Auto width calculation
        ctx.font = `900 ${config.titleSize}px "${config.font}", Arial, sans-serif`;
        const titleMetrics = ctx.measureText(config.title.toUpperCase());
        totalW = titleMetrics.width + accentW + 150;
        if (totalW < 400) totalW = 400;

        // Positioning
        const margin = 90;
        let x = layout.x !== undefined ? layout.x : margin;
        let y = layout.y !== undefined ? layout.y : (1080 - titleH - subH - margin);

        if (ltGraphic?.variant === 'republic') {
            // REPUBLIC STYLE RENDERER (MAIN BAR ONLY)
            // Layout: Main Bar: [Title (Main Text)] (Logo is now external ImageGraphic)

            // Constants
            const safeX = 90;
            const bottomY = 950; // Position above ticker
            const mainH = 90;
            const logoW = 100; // Keep space for logo? User said "separate logo". 

            // Computed Animations
            const ease = (state === 'OUT') ? easeInExpo(progress) : easeOutExpo(progress);
            const contentW = 1400;
            const currentW = contentW * ease;

            if (currentW > 1) {
                const mainY = bottomY - mainH;

                // Main Content BG
                ctx.fillStyle = "rgba(240, 240, 240, 0.95)";
                ctx.fillRect(safeX + logoW, mainY, currentW - logoW, mainH);

                // Logo Box BG (Placeholder for Image)
                ctx.fillStyle = "#111111";
                ctx.fillRect(safeX, mainY, logoW, mainH);

                // Main Title Text
                if (progress > 0.4) {
                    const title = config.title || "";
                    if (title) {
                        ctx.textAlign = "left";
                        drawSqueezedText(ctx, title, safeX + logoW + 30, mainY + (mainH / 2), contentW - logoW - 60, 50, "#000000", config.font);
                    }
                }
            }

        } else if (ltGraphic?.variant === 'republic_intro') {
            // REPUBLIC INTRO STYLE (TOP BAR ONLY)
            // Layout: Top Bar: [Category (Intro)] [Subtitle (Headline)]

            const safeX = 90;
            const bottomY = 950;
            const mainH = 90; // Need reference for positioning relative to main bar
            const topH = 45;

            const ease = (state === 'OUT') ? easeInExpo(progress) : easeOutExpo(progress);
            const contentW = 1400;
            const currentW = contentW * ease;

            if (currentW > 1) {
                const topY = bottomY - mainH - topH;

                // 1. Intro Box ("PILNE")
                const introText = config.introText || "PILNE";
                const introW = 120;
                const introBg = introText === "PILNE" ? "#FACC15" : "#333333";
                const introFg = introText === "PILNE" ? "#000000" : "#FFFFFF";

                // Draw Top Background (Headline)
                ctx.fillStyle = "rgba(10, 10, 10, 0.9)";
                ctx.fillRect(safeX + introW, topY, currentW - introW, topH);

                // Draw Top Intro Box
                ctx.fillStyle = introBg;
                ctx.fillRect(safeX, topY, introW, topH);

                // Text Intro
                if (progress > 0.5) {
                    ctx.fillStyle = introFg;
                    ctx.font = `bold 24px "${config.font}", Arial, sans-serif`;
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.fillText(introText, safeX + (introW / 2), topY + (topH / 2) + 2);
                }

                // Text Headline (Subtitle)
                if (progress > 0.6) {
                    const subtitle = config.subtitle || ""; // Use 'subtitle' field for the headline text
                    if (subtitle) {
                        ctx.fillStyle = "#FFFFFF";
                        ctx.textAlign = "left";
                        drawSqueezedText(ctx, subtitle.toUpperCase(), safeX + introW + 20, topY + (topH / 2) + 2, contentW - introW - 40, 26, "#FFFFFF", config.font);
                    }
                }
            }
        } else if (ltGraphic?.variant === 'custom') {
            // --- CUSTOM / ADVANCED RENDERER ---
            // Uses the full power of GraphicStyle

            // Calculate Box Dimensions
            ctx.font = `${titleWeight} ${titleSize}px "${titleFont}"`;
            const titleMetrics = ctx.measureText(config.title);
            const titleWidth = titleMetrics.width;

            ctx.font = `${subWeight} ${subSize}px "${subFont}"`;
            const subMetrics = ctx.measureText(config.subtitle);
            const subWidth = subMetrics.width;

            const paddingX = 40;
            const paddingY = 20;
            const gap = 10;

            // Allow explicit Width/Height override from layout
            const boxWidth = layout.width || (Math.max(titleWidth, subWidth) + (paddingX * 2) + 20);
            const boxHeight = layout.height || (titleSize + subSize + gap + (paddingY * 2));

            // Apply Scale
            const scale = layout.scale || 1;

            ctx.save();
            ctx.translate(x, y);
            ctx.scale(scale, scale);

            // Shadow
            if (style.background?.shadow?.enabled) {
                ctx.shadowColor = style.background.shadow.color;
                ctx.shadowBlur = style.background.shadow.blur;
                ctx.shadowOffsetX = style.background.shadow.offsetX;
                ctx.shadowOffsetY = style.background.shadow.offsetY;
            }

            // Background
            ctx.globalAlpha = bgOpacity;
            ctx.fillStyle = bgColor;

            // Draw Background Rect (Custom rounded rect logic if radius > 0)
            if (radius > 0) {
                ctx.beginPath();
                ctx.roundRect(0, 0, boxWidth, boxHeight, radius);
                ctx.fill();
                if (borderWidth > 0) {
                    ctx.lineWidth = borderWidth;
                    ctx.strokeStyle = borderColor;
                    ctx.stroke();
                }
            } else {
                ctx.fillRect(0, 0, boxWidth, boxHeight);
                if (borderWidth > 0) {
                    ctx.lineWidth = borderWidth;
                    ctx.strokeStyle = borderColor;
                    ctx.strokeRect(0, 0, boxWidth, boxHeight);
                }
            }

            // Reset Shadow/Alpha
            ctx.shadowColor = 'transparent';
            ctx.globalAlpha = 1;

            // Draw Text
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';

            // Title
            ctx.font = `${titleWeight} ${titleSize}px "${titleFont}"`;
            ctx.fillStyle = titleColor;
            ctx.fillText(config.title, paddingX, paddingY);

            // Subtitle
            ctx.font = `${subWeight} ${subSize}px "${subFont}"`;
            ctx.fillStyle = subColor;
            ctx.fillText(config.subtitle, paddingX, paddingY + titleSize + gap);

            ctx.restore();

        } else {
            // STANDARD / MODERN RENDERER (Existing Logic)
            const ease = (state === 'OUT') ? easeInExpo(progress) : easeOutExpo(progress);
            const currentMainW = totalW * ease;

            // Draw Sub Bar
            if (progress > 0.3) {
                let subProgress = (progress - 0.3) * 1.42;
                if (subProgress > 1) subProgress = 1;
                if (state === 'OUT') subProgress = progress;
                if (state === 'STAY') subProgress = 1;

                const subEase = (state === 'OUT') ? ease : easeOutExpo(subProgress);
                const currentSubH = subH * subEase;
                const subY = y + titleH;
                const subWidthFinal = (totalW * 0.9);

                ctx.fillStyle = subBarBg;
                ctx.fillRect(x + accentW, subY, subWidthFinal, currentSubH);

                if (currentSubH > subH * 0.8) {
                    ctx.save();
                    ctx.beginPath();
                    ctx.rect(x + accentW, subY, subWidthFinal, subH);
                    ctx.clip();

                    // Text
                    ctx.globalAlpha = subEase;
                    drawSqueezedText(ctx, config.subtitle.toUpperCase(), x + accentW + 20, subY + (subH / 2), subWidthFinal - 40, config.subSize, "#FFFFFF", config.font);
                    ctx.restore();
                }
            }

            // Draw Main Bar
            if (currentMainW > 0) {
                ctx.fillStyle = config.primary;
                ctx.beginPath();
                ctx.moveTo(x + accentW, y);
                ctx.lineTo(x + accentW + currentMainW, y);
                ctx.lineTo(x + accentW + currentMainW - 30, y + titleH);
                ctx.lineTo(x + accentW, y + titleH);
                ctx.fill();

                // Accent
                let accentH = titleH;
                let accentY = y;
                if (progress < 0.2 && state === 'IN') {
                    let accentEase = progress * 5;
                    if (accentEase > 1) accentEase = 1;
                    accentH = titleH * accentEase;
                    accentY = y + (titleH - accentH) / 2;
                } else if (state === 'OUT') {
                    accentH = titleH * ease;
                    accentY = y + (titleH - accentH) / 2;
                }
                ctx.fillStyle = config.secondary;
                ctx.fillRect(x, accentY, accentW, accentH);
            }

            // Title Text
            if (progress > 0.2 || state === 'STAY' || state === 'OUT') {
                let textP = (progress - 0.2) * 1.33;
                if (state === 'STAY') textP = 1;
                if (state === 'OUT') textP = progress;
                if (textP < 0) textP = 0; if (textP > 1) textP = 1;
                const textEase = easeOutExpo(textP);

                ctx.save();
                ctx.beginPath();
                ctx.rect(x + accentW, y, currentMainW, titleH);
                ctx.clip();

                drawSqueezedText(
                    ctx,
                    config.title.toUpperCase(),
                    x + accentW + 25 + ((1 - textEase) * 100),
                    y + (titleH / 2) + 2,
                    totalW - accentW - 60,
                    config.titleSize,
                    config.titleColor,
                    config.font
                );
                ctx.restore();
            }
        }

        requestRef.current = requestAnimationFrame(animate);
    };

    useEffect(() => {
        if (visible) {
            if (stateRef.current === 'HIDDEN' || stateRef.current === 'OUT') {
                stateRef.current = 'IN';
                progressRef.current = 0;
                requestRef.current = requestAnimationFrame(animate);
            }
        } else {
            if (stateRef.current === 'IN' || stateRef.current === 'STAY') {
                stateRef.current = 'OUT';
                requestRef.current = requestAnimationFrame(animate);
            }
        }
        return () => cancelAnimationFrame(requestRef.current);
    }, [visible]);

    useEffect(() => {
        if (stateRef.current !== 'HIDDEN') {
            requestRef.current = requestAnimationFrame(animate);
        }
        return () => cancelAnimationFrame(requestRef.current);
    }, []);

    // We use a helper to apply transforms (though autoScale is 1 here usually)
    // Note: getLayoutTransform expects layout object, we can construct one or ignore
    const layoutStyle = getLayoutTransform(data.layout, autoScale);

    return (
        <div ref={containerRef} style={{ ...layoutStyle, pointerEvents: 'none' }}>
            <canvas
                ref={canvasRef}
                width={1920}
                height={1080}
                style={{ width: '100%', height: '100%', display: 'block' }}
            />
        </div>
    );
};
