import React, { useEffect, useState } from 'react';

interface LiveBugProps {
    style?: React.CSSProperties;
    label?: string; // e.g. "NA ŻYWO" or "LIVE"
    active?: boolean;
}

export const LiveBug: React.FC<LiveBugProps> = ({ style, label = "NA ŻYWO", active = true }) => {
    const [visible, setVisible] = useState(active);

    // Blinking effect for the dot
    useEffect(() => {
        const interval = setInterval(() => {
            setVisible(v => !v);
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    // Default position: Top Right
    const isCustomLayout = style && (style.left !== undefined || style.top !== undefined);

    return (
        <div style={{
            position: 'absolute',
            top: isCustomLayout ? 'auto' : '40px',
            right: isCustomLayout ? 'auto' : '40px',
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'rgba(220, 38, 38, 0.9)', // Red
            color: 'white',
            padding: '8px 16px',
            borderRadius: '4px',
            fontFamily: '"Roboto Condensed", sans-serif',
            fontWeight: 700,
            fontSize: '18px',
            boxShadow: '0 2px 10px rgba(220, 38, 38, 0.3)',
            zIndex: 100,
            ...style
        }}>
            <div style={{
                width: '10px',
                height: '10px',
                backgroundColor: 'white',
                borderRadius: '50%',
                marginRight: '10px',
                opacity: visible ? 1 : 0.2,
                transition: 'opacity 0.3s ease-in-out'
            }} />
            {label}
        </div>
    );
};
