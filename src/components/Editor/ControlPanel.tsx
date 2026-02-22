import React from 'react';
import { GraphicType, Graphicinstance } from '../../types/GraphicTypes';

interface ControlPanelProps {
    graphics: Graphicinstance[];
    onAddGraphic: (type: GraphicType) => void;
    onRemoveGraphic: (id: string) => void;
    onUpdateGraphic: (id: string, data: any, style?: React.CSSProperties) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
    graphics,
    onAddGraphic,
    onRemoveGraphic,
    onUpdateGraphic
}) => {
    return (
        <div style={{
            width: '300px',
            backgroundColor: '#2a2a2a',
            padding: '20px',
            borderLeft: '1px solid #444',
            overflowY: 'auto'
        }}>
            <h3>Graphics Controls</h3>

            <div style={{ marginBottom: '20px' }}>
                <button onClick={() => onAddGraphic('lowerThird')}>+ Lower Third</button>
                <button onClick={() => onAddGraphic('ticker')}>+ Ticker</button>
                <button onClick={() => onAddGraphic('cityBar')}>+ City Bar</button>
                <button onClick={() => onAddGraphic('clock')}>+ Clock</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {graphics.map((g: any) => (
                    <div key={g.id} style={{
                        backgroundColor: '#333',
                        padding: '10px',
                        borderRadius: '4px',
                        border: '1px solid #555'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <strong>{g.type}</strong>
                            <button
                                onClick={() => onRemoveGraphic(g.id)}
                                style={{ backgroundColor: '#ff4444', border: 'none', color: 'white', cursor: 'pointer', padding: '2px 6px' }}
                            >
                                X
                            </button>
                        </div>

                        <div style={{ marginBottom: '10px', backgroundColor: '#000', padding: '5px', borderRadius: '4px', overflow: 'hidden' }}>
                            {/* MINIATURE / PREVIEW AREA */}
                            {g.type === 'LOWER_THIRD' || g.type === 'lowerThird' ? (
                                <div style={{ background: 'linear-gradient(90deg, #1e3a8a 0%, #000 100%)', padding: '5px', borderRadius: '2px' }}>
                                    <div style={{ color: 'white', fontSize: '10px', fontWeight: 'bold' }}>{g.data?.title || 'No Title'}</div>
                                    <div style={{ color: '#ccc', fontSize: '8px' }}>{g.data?.subtitle || 'No Subtitle'}</div>
                                </div>
                            ) : (g.type === 'TICKER' || g.type === 'ticker') ? (
                                <div style={{
                                    backgroundColor: (g.data as any)?.variant === 'breaking' ? '#991b1b' : '#1e3a8a',
                                    color: 'white', padding: '5px', whiteSpace: 'nowrap', overflow: 'hidden', fontSize: '10px',
                                    borderLeft: (g.data as any)?.variant === 'breaking' ? '3px solid #f87171' : '3px solid #60a5fa'
                                }}>
                                    {(g.data as any)?.items?.join(' | ') || 'Ticker Content...'}
                                </div>
                            ) : (g.type === 'CLOCK' || g.type === 'clock') ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#fff', fontSize: '12px', padding: '5px', border: '1px solid #444' }}>
                                    <span>🕒</span> <span>12:00:00</span> <span style={{ fontSize: '8px', color: '#999' }}>SYSTEM TIME</span>
                                </div>
                            ) : (g.type === 'LIVE_BUG' || g.type === 'liveBug') ? (
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: 'rgba(220, 38, 38, 0.2)', padding: '4px 8px', borderRadius: '4px', border: '1px solid #991b1b' }}>
                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'red' }}></div>
                                    <span style={{ color: 'white', fontSize: '10px', fontWeight: 'bold' }}>NA ŻYWO</span>
                                </div>
                            ) : (g.type === 'IMAGE') ? (
                                <div style={{ height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#222', color: '#555', fontSize: '10px' }}>
                                    {(g.data as any)?.url ? <img src={(g.data as any).url} style={{ maxHeight: '100%', maxWidth: '100%' }} alt="preview" /> : 'NO IMAGE'}
                                </div>
                            ) : (
                                <div style={{ color: '#666', fontSize: '10px', fontStyle: 'italic' }}>No preview available</div>
                            )}
                        </div>

                        {/* EDIT INPUTS */}
                        {(g.type === 'lowerThird' || g.type === 'LOWER_THIRD') && (
                            <>
                                <input
                                    type="text"
                                    value={g.data?.title || ''}
                                    onChange={(e) => onUpdateGraphic(g.id, { ...g.data, title: e.target.value })}
                                    placeholder="Title"
                                    style={{ width: '100%', marginBottom: '5px', backgroundColor: '#444', border: '1px solid #555', color: 'white', padding: '2px' }}
                                />
                                <input
                                    type="text"
                                    value={g.data?.subtitle || ''}
                                    onChange={(e) => onUpdateGraphic(g.id, { ...g.data, subtitle: e.target.value })}
                                    placeholder="Subtitle"
                                    style={{ width: '100%', backgroundColor: '#444', border: '1px solid #555', color: 'white', padding: '2px' }}
                                />
                            </>
                        )}
                        {(g.type === 'ticker' || g.type === 'TICKER') && (
                            <textarea
                                value={g.data?.items?.join('\n') || ''}
                                onChange={(e) => onUpdateGraphic(g.id, { ...g.data, items: e.target.value.split('\n') })}
                                placeholder="Ticker items (one per line)"
                                style={{ width: '100%', height: '60px', backgroundColor: '#444', border: '1px solid #555', color: 'white', padding: '2px' }}
                            />
                        )}
                        {(g.type === 'cityBar') && (
                            <input
                                type="text"
                                value={g.data?.city || ''}
                                onChange={(e) => onUpdateGraphic(g.id, { ...g.data, city: e.target.value })}
                                placeholder="City Name"
                                style={{ width: '100%', backgroundColor: '#444', border: '1px solid #555', color: 'white', padding: '2px' }}
                            />
                        )}

                        <div style={{ marginTop: '10px', borderTop: '1px solid #444', paddingTop: '5px' }}>
                            <label style={{ fontSize: '12px', color: '#888' }}>Position</label>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <input
                                    type="text"
                                    value={g.style?.left || ''}
                                    onChange={(e) => onUpdateGraphic(g.id, {}, { ...g.style, left: e.target.value })}
                                    placeholder="X (e.g. 100px)"
                                    style={{ width: '50%' }}
                                />
                                <input
                                    type="text"
                                    value={g.style?.top || ''}
                                    onChange={(e) => onUpdateGraphic(g.id, {}, { ...g.style, top: e.target.value })}
                                    placeholder="Y (e.g. 800px)"
                                    style={{ width: '50%' }}
                                />
                            </div>
                        </div>

                        <div style={{ marginTop: '10px', fontSize: '10px', color: '#666' }}>
                            <details>
                                <summary>VinciFlow Data Preview</summary>
                                <pre style={{ overflow: 'auto' }}>
                                    {JSON.stringify(g.data, null, 2)}
                                </pre>
                            </details>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
