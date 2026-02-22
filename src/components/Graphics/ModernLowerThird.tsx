import React, { useEffect, useState } from 'react';

interface ModernLowerThirdProps {
    data: any; // Using any for flexibility, but ideally Graphic
    style?: React.CSSProperties;
    visible?: boolean;
}

/** Returns CSS transform string for the "hidden" (off-screen) state based on animation type+direction */
function getHiddenTransform(type: string, direction: string): string {
    if (type === 'fade') return 'none';
    if (type === 'zoom') return 'scale(0.7)';
    if (type === 'wipe') return 'scaleX(0)';
    // slide (default)
    switch (direction) {
        case 'right': return 'translateX(80px)';
        case 'top': return 'translateY(-60px)';
        case 'bottom': return 'translateY(60px)';
        case 'left':
        default: return 'translateX(-80px)';
    }
}

function getTransformOrigin(direction: string): string {
    switch (direction) {
        case 'right': return 'right center';
        case 'top': return 'top center';
        case 'bottom': return 'bottom center';
        case 'left':
        default: return 'left center';
    }
}

export const ModernLowerThird: React.FC<ModernLowerThirdProps> = ({ data, style, visible = true }) => {
    const [renderVisible, setRenderVisible] = useState(false);

    // Handle animation state
    useEffect(() => {
        if (visible) {
            // Small delay to allow mounting/paint before transition starts
            const timer = setTimeout(() => setRenderVisible(true), 30);
            return () => clearTimeout(timer);
        } else {
            // Keep element visible until exit animation completes
            const outDuration = (data?.animation?.out?.duration ?? 0.3);
            const outDelay = (data?.animation?.out?.delay ?? 0);
            const hideAfter = Math.round((outDuration + outDelay) * 1000) + 50; // +50ms buffer
            const timer = setTimeout(() => setRenderVisible(false), hideAfter);
            return () => clearTimeout(timer);
        }
    }, [visible]);

    if (!data) return null;

    // Default styles if not provided in data.style
    const s = data.style || {};
    const bg = s.background || {};
    const typo = s.typography || {};
    const subTypo = s.subtitleTypography || {};

    // Animation settings (with sensible defaults)
    const animIn = data.animation?.in || { type: 'slide', direction: 'left', duration: 0.5, ease: 'ease-out', delay: 0 };
    const animOut = data.animation?.out || { type: 'slide', direction: 'left', duration: 0.3, ease: 'ease-in', delay: 0 };

    const inType = animIn.type || 'slide';
    const inDir = animIn.direction || 'left';
    const inDuration = animIn.duration ?? 0.5;
    const inEase = (animIn as any).ease || 'ease-out';
    const inDelay = (animIn as any).delay ?? 0;
    const outType = animOut.type || 'slide';
    const outDir = animOut.direction || 'left';
    const outDuration = animOut.duration ?? 0.3;
    const outEase = (animOut as any).ease || 'ease-in';
    const outDelay = (animOut as any).delay ?? 0;

    // Use CONSISTENT transform function syntax so CSS can interpolate properly.
    // IDENTITY is "translateX(0px) translateY(0px) scale(1)" — same functions used for all states.
    const IDENTITY = 'translateX(0px) translateY(0px) scale(1)';

    function hiddenTransformFor(type: string, dir: string): string {
        if (type === 'fade' || type === 'none') return IDENTITY; // transform stays the same — only opacity changes
        if (type === 'zoom') return 'translateX(0px) translateY(0px) scale(0.7)';
        if (type === 'wipe') return 'translateX(0px) translateY(0px) scaleX(0)';
        // slide
        switch (dir) {
            case 'right': return 'translateX(80px) translateY(0px) scale(1)';
            case 'top': return 'translateX(0px) translateY(-60px) scale(1)';
            case 'bottom': return 'translateX(0px) translateY(60px) scale(1)';
            case 'left':
            default: return 'translateX(-80px) translateY(0px) scale(1)';
        }
    }

    const inHiddenTransform = hiddenTransformFor(inType, inDir);
    const outHiddenTransform = hiddenTransformFor(outType, outDir);
    const transformOrigin = getTransformOrigin(inDir);

    // Which direction are we animating right now?
    const isEntering = renderVisible;
    const currentDuration = isEntering ? inDuration : outDuration;
    const currentEase = isEntering ? inEase : outEase;
    const currentDelay = isEntering ? inDelay : outDelay;

    // For 'none' type: instant (no transition, full opacity)
    const isInstant = (renderVisible && inType === 'none') || (!renderVisible && !visible && outType === 'none');

    // Compute current transform
    const currentTransform = renderVisible ? IDENTITY : (visible ? inHiddenTransform : outHiddenTransform);

    // Opacity: always 0 when hidden, 1 when shown
    const currentOpacity = renderVisible ? 1 : 0;

    const containerStyle: React.CSSProperties = {
        ...style,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '20px',
        transition: isInstant ? 'none' : [
            `opacity ${currentDuration}s ${currentEase} ${currentDelay}s`,
            `transform ${currentDuration}s ${currentEase} ${currentDelay}s`,
        ].join(', '),
        opacity: isInstant ? (renderVisible ? 1 : 0) : currentOpacity,
        transform: currentTransform,
        transformOrigin,
        pointerEvents: 'none',
        zIndex: 10
    };

    return (
        <div style={containerStyle}>
            {/* Main Title Box */}
            <div
                style={{
                    background: bg.type === 'gradient'
                        ? `linear-gradient(${bg.gradientAngle ?? 135}deg, ${bg.color || '#1e3a8a'}, ${bg.color2 || '#3b82f6'})`
                        : (bg.color || '#1e3a8a'),
                    opacity: bg.opacity ?? 1,
                    padding: '12px 24px',
                    borderRadius: `${bg.borderRadius || 0}px 8px 8px 0`,
                    borderLeft: `6px solid ${bg.borderColor || '#3b82f6'}`,
                    boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
                    marginBottom: (data.subtitle && data.showSubtitle !== false) ? '4px' : '0'
                }}
            >
                <div
                    style={{
                        fontFamily: typo.fontFamily || 'Roboto Condensed',
                        fontSize: `${typo.fontSize || 48}px`,
                        fontWeight: typo.fontWeight || 800,
                        color: typo.color || '#ffffff',
                        textTransform: typo.textTransform || 'uppercase',
                        lineHeight: 1.1,
                        whiteSpace: 'pre-wrap',
                        textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
                    }}
                >
                    {data.titleHtml ? (
                        <div dangerouslySetInnerHTML={{ __html: data.titleHtml }} />
                    ) : (
                        data.title || 'LOWER THIRD TITLE'
                    )}
                </div>
            </div>

            {/* Subtitle Box */}
            {data.subtitle && data.showSubtitle !== false && (
                <div
                    style={{
                        backgroundColor: bg.subtitleBackgroundColor || '#000000',
                        padding: '6px 16px',
                        borderRadius: '0 0 6px 0',
                        opacity: renderVisible ? 0.9 : 0,
                        marginLeft: '6px',
                        transition: `all ${inDuration}s ease-out 0.1s`,
                        transform: renderVisible ? 'translateX(0)' : getHiddenTransform('slide', inDir).replace('80px', '20px'),
                    }}
                >
                    <div
                        style={{
                            fontFamily: subTypo.fontFamily || 'Roboto Condensed',
                            fontSize: `${subTypo.fontSize || 24}px`,
                            fontWeight: subTypo.fontWeight || 400,
                            color: subTypo.color || '#facc15',
                            lineHeight: 1.2,
                            whiteSpace: 'pre-wrap',
                            letterSpacing: '0.05em'
                        }}
                    >
                        {data.subtitle}
                    </div>
                </div>
            )}
        </div>
    );
};
