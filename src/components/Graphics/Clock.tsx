import React, { useState, useEffect, useRef } from 'react';

interface ClockProps {
    data?: any;
    style?: React.CSSProperties;
    visible?: boolean;
}

/** Maps animation type+direction to the "hidden" CSS transform using CONSISTENT function syntax */
function getHiddenTransform(type: string, direction: string): string {
    const IDENTITY = 'translateX(0px) translateY(0px) scale(1)';
    if (type === 'fade' || type === 'none') return IDENTITY;
    if (type === 'zoom') return 'translateX(0px) translateY(0px) scale(0.7)';
    if (type === 'wipe') return 'translateX(0px) translateY(0px) scaleX(0)';
    // slide
    switch (direction) {
        case 'right': return 'translateX(80px) translateY(0px) scale(1)';
        case 'top': return 'translateX(0px) translateY(-60px) scale(1)';
        case 'bottom': return 'translateX(0px) translateY(60px) scale(1)';
        case 'left':
        default: return 'translateX(-80px) translateY(0px) scale(1)';
    }
}

export const Clock: React.FC<ClockProps> = ({ style, data, visible = true }) => {
    const [time, setTime] = useState(new Date());
    const [renderVisible, setRenderVisible] = useState(false);
    const mountedRef = useRef(false);

    // Tick tick tick
    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Handle animation state (same as ModernLowerThird)
    useEffect(() => {
        if (visible) {
            const timer = setTimeout(() => setRenderVisible(true), 30);
            return () => clearTimeout(timer);
        } else {
            // Wait for exit animation to complete before unmounting
            const outDuration = data?.animation?.out?.duration ?? 0.3;
            const outDelay = data?.animation?.out?.delay ?? 0;
            const hideAfter = Math.round((outDuration + outDelay) * 1000) + 50;
            const timer = setTimeout(() => {
                setRenderVisible(false);
                mountedRef.current = false;
            }, hideAfter);
            return () => clearTimeout(timer);
        }
    }, [visible]);

    useEffect(() => {
        mountedRef.current = true;
    }, []);

    // Format time
    const hours = time.getHours().toString().padStart(2, '0');
    const minutes = time.getMinutes().toString().padStart(2, '0');
    const seconds = time.getSeconds().toString().padStart(2, '0');
    const dateStr = time.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' });

    // Animation settings
    const IDENTITY = 'translateX(0px) translateY(0px) scale(1)';
    const animIn = data?.animation?.in || { type: 'slide', direction: 'right', duration: 0.5, ease: 'ease-out', delay: 0 };
    const animOut = data?.animation?.out || { type: 'fade', direction: 'right', duration: 0.3, ease: 'ease-in', delay: 0 };
    const inType = animIn.type || 'slide';
    const inDir = animIn.direction || 'right';
    const inDur = animIn.duration ?? 0.5;
    const inEase = animIn.ease || 'ease-out';
    const inDelay = animIn.delay ?? 0;
    const outType = animOut.type || 'slide';
    const outDur = animOut.duration ?? 0.3;
    const outEase = animOut.ease || 'ease-in';
    const outDelay = animOut.delay ?? 0;

    const currentDuration = renderVisible ? inDur : outDur;
    const currentEase = renderVisible ? inEase : outEase;
    const currentDelay = renderVisible ? inDelay : outDelay;
    const hiddenTransform = getHiddenTransform(inType, inDir);
    const outHiddenTransform = getHiddenTransform(animOut.type || 'fade', animOut.direction || inDir);
    const currentTransform = renderVisible ? IDENTITY : (visible ? hiddenTransform : outHiddenTransform);
    const isInstant = (renderVisible && inType === 'none') || (!renderVisible && !visible && outType === 'none');

    const isCustomLayout = style && ((style.left !== undefined && style.left !== 0) || (style.top !== undefined && style.top !== 0));
    const basePositionStyle: React.CSSProperties = isCustomLayout ? {} : {
        bottom: '130px',
        right: '50px',
    };

    return (
        <div style={{
            position: 'absolute',
            ...basePositionStyle,
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            borderLeft: '4px solid #fca5a5',
            color: 'white',
            padding: '10px 20px',
            fontFamily: '"Roboto Condensed", sans-serif',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            borderRadius: '0 0 4px 0',
            minWidth: '160px',
            zIndex: 10,
            // Animation
            opacity: renderVisible ? 1 : 0,
            transform: currentTransform,
            transition: isInstant ? 'none' : [
                `opacity ${currentDuration}s ${currentEase} ${currentDelay}s`,
                `transform ${currentDuration}s ${currentEase} ${currentDelay}s`,
            ].join(', '),
            pointerEvents: 'none',
            ...style,
        }}>
            <div style={{
                fontSize: '42px',
                fontWeight: 700,
                lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
                letterSpacing: '-1px'
            }}>
                {hours}:{minutes}<span style={{ fontSize: '24px', opacity: 0.7, fontWeight: 400 }}>:{seconds}</span>
            </div>
            <div style={{
                fontSize: '14px',
                textTransform: 'uppercase',
                opacity: 0.9,
                fontWeight: 500,
                marginTop: '4px'
            }}>
                {dateStr}
            </div>
        </div>
    );
};
