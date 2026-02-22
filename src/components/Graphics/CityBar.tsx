import React from 'react';

interface CityBarProps {
    data: {
        city: string;
    };
    style?: React.CSSProperties;
}

export const CityBar: React.FC<CityBarProps> = ({ data, style }) => {
    return (
        <div style={{
            position: 'absolute',
            top: '50px',
            right: '50px',
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: 'white',
            padding: '5px 15px',
            borderRadius: '5px',
            ...style
        }}>
            {data.city}
        </div>
    );
};
