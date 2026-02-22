import React, { useEffect, useRef, useState } from 'react';

interface TickerProps {
    data: {
        items: string[];
        speed?: number;
        variant?: 'standard' | 'breaking' | 'modern' | 'minimal' | 'custom' | 'republic' | 'republic_intro';
    };
    style?: React.CSSProperties;
    visible?: boolean;
}

export const Ticker: React.FC<TickerProps> = ({ data, style, visible = true }) => {
    const isCustomLayout = style && (style.left !== undefined || style.top !== undefined);
    const scrollRef = useRef<HTMLDivElement>(null);
    const [contentWidth, setContentWidth] = useState(0);

    useEffect(() => {
        if (scrollRef.current) {
            setContentWidth(scrollRef.current.scrollWidth);
        }
    }, [data.items]);

    const items = data.items || [];
    const isBreaking = data.variant === 'breaking';

    // Read animation settings
    const animIn = (data as any).animation?.in || { type: 'slide', direction: 'bottom', duration: 0.5, ease: 'ease-out', delay: 0 };
    const animOut = (data as any).animation?.out || { type: 'slide', direction: 'bottom', duration: 0.3, ease: 'ease-in', delay: 0 };
    const inType = animIn.type || 'slide';
    const outType = animOut.type || 'slide';
    const inDur = animIn.duration ?? 0.5;
    const outDur = animOut.duration ?? 0.3;
    const inEase = animIn.ease || 'ease-out';
    const outEase = animOut.ease || 'ease-in';
    const inDelay = animIn.delay ?? 0;
    const outDelay = animOut.delay ?? 0;
    const duration = visible ? inDur : outDur;
    const ease = visible ? inEase : outEase;
    const delay = visible ? inDelay : outDelay;

    // Consistent transform functions for proper CSS interpolation
    const IDENTITY = 'translateX(0%) translateY(0%) scale(1)';
    function hiddenFor(type: string, dir: string): string {
        if (type === 'fade' || type === 'none') return IDENTITY;
        if (type === 'zoom') return 'translateX(0%) translateY(0%) scale(0.7)';
        // Use % for full-screen sweep on ticker
        switch (dir) {
            case 'top': return 'translateX(0%) translateY(-110%) scale(1)';
            case 'left': return 'translateX(-110%) translateY(0%) scale(1)';
            case 'right': return 'translateX(110%) translateY(0%) scale(1)';
            case 'bottom':
            default: return 'translateX(0%) translateY(110%) scale(1)';
        }
    }
    const outHiddenTransform = hiddenFor(outType, animOut.direction || animIn.direction || 'bottom');
    const isInstant = (visible && inType === 'none') || (!visible && outType === 'none');

    const baseStyle: React.CSSProperties = {
        position: 'absolute',
        bottom: isCustomLayout ? 'auto' : '50px',
        left: isCustomLayout ? 'auto' : '0',
        width: '100%',
        height: '60px',
        backgroundColor: isBreaking ? 'rgba(220, 38, 38, 0.95)' : 'rgba(15, 23, 42, 0.95)',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        boxShadow: '0 -4px 10px rgba(0,0,0,0.3)',
        borderTop: isBreaking ? '4px solid #fca5a5' : '4px solid #3b82f6',
        fontFamily: '"Roboto Condensed", sans-serif',
        zIndex: 10,
        opacity: visible ? 1 : 0,
        transform: visible ? IDENTITY : outHiddenTransform,
        transition: isInstant ? 'none' : [
            `opacity ${duration}s ${ease} ${delay}s`,
            `transform ${duration}s ${ease} ${delay}s`,
        ].join(', '),
        pointerEvents: visible ? 'auto' : 'none',
        ...style
    };

    const labelStyle: React.CSSProperties = {
        padding: '0 30px',
        fontWeight: 800,
        fontSize: '24px',
        textTransform: 'uppercase',
        backgroundColor: isBreaking ? '#991b1b' : '#1e3a8a',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        zIndex: 2,
        boxShadow: '4px 0 10px rgba(0,0,0,0.3)'
    };

    // Ticker scroll animation duration: (Width) / Speed (in seconds)
    const scrollDuration = Math.max(contentWidth, 1920) / (data.speed || 100);

    return (
        <div style={baseStyle}>
            <div style={labelStyle}>
                {isBreaking ? 'BREAKING NEWS' : 'NEWS UPDATE'}
            </div>
            <div style={{ position: 'relative', flex: 1, height: '100%', overflow: 'hidden' }}>
                <div
                    ref={scrollRef}
                    style={{
                        position: 'absolute',
                        whiteSpace: 'nowrap',
                        display: 'flex',
                        alignItems: 'center',
                        height: '100%',
                        fontWeight: 600,
                        fontSize: '22px',
                        animation: `ticker-scroll ${scrollDuration}s linear infinite`,
                        paddingLeft: '100%', // Start off-screen
                    }}
                >
                    <style>{`
                        @keyframes ticker-scroll {
                            0% { transform: translateX(0); }
                            100% { transform: translateX(-100%); }
                        }
                    `}</style>
                    {items.map((item, i) => (
                        <span key={i} style={{ paddingRight: '100px', display: 'flex', alignItems: 'center' }}>
                            <span style={{
                                display: 'inline-block',
                                width: '8px',
                                height: '8px',
                                backgroundColor: isBreaking ? 'white' : '#3b82f6',
                                borderRadius: '50%',
                                marginRight: '20px'
                            }} />
                            {item}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
};
