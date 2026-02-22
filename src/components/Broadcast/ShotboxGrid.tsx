import React from 'react';
import type { Graphic } from '../../types/GraphicTypes';
import { Play } from 'lucide-react';

interface ShotboxGridProps {
    graphics: Graphic[];
    onPreview: (graphic: Graphic) => void;
    onTake: (graphic: Graphic) => void;
    activeIds?: string[]; // IDs of graphics currently ON AIR
    previewId?: string; // ID of graphic currently in PREVIEW
}

export const ShotboxGrid: React.FC<ShotboxGridProps> = ({ graphics, onPreview, onTake, activeIds, previewId }) => {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 p-6 bg-gray-900 h-full overflow-y-auto content-start auto-rows-max">
            {graphics.map(graphic => {
                const isActive = activeIds?.includes(graphic.id);
                const isPreview = previewId === graphic.id;

                return (
                    <div
                        key={graphic.id}
                        onClick={() => onPreview(graphic)}
                        className={`
                            relative w-full aspect-video rounded-xl border-2 cursor-pointer transition-all flex flex-col overflow-hidden group bg-gray-800
                            ${isActive ? 'border-red-600 shadow-[0_0_15px_rgba(220,38,38,0.6)] scale-[1.02] z-10' :
                                isPreview ? 'border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.6)] scale-[1.02] z-10' :
                                    'border-gray-800/50 hover:border-gray-600 hover:shadow-xl hover:scale-[1.02] hover:z-10'}
                        `}
                        style={{ minHeight: '120px' }} // Fallback min-height
                    >
                        {/* Status Indicators */}
                        <div className="absolute top-2 right-2 flex gap-1">
                            {isActive && <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />}
                            {isPreview && <div className="w-2 h-2 rounded-full bg-green-500" />}
                        </div>

                        {/* Thumbnail / Content Preview */}
                        <div className="flex-1 flex items-center justify-center p-2 w-full overflow-hidden bg-gray-900/50">
                            {/* LOWER THIRD PREVIEW */}
                            {(graphic.type === 'LOWER_THIRD' || graphic.type === 'lowerThird') && (
                                <div className="w-full h-full flex flex-col justify-end pb-2">
                                    <div className="h-1/2 w-full bg-gradient-to-r from-blue-900 to-black rounded-sm border-l-4 border-blue-500 relative flex flex-col justify-center px-1">
                                        <div className="h-1 bg-white/20 w-1/3 mb-1 rounded-full"></div>
                                        <div className="h-1 bg-white/10 w-2/3 rounded-full"></div>
                                    </div>
                                </div>
                            )}

                            {/* TICKER PREVIEW */}
                            {(graphic.type === 'TICKER' || graphic.type === 'ticker') && (
                                <div className="w-full flex flex-col gap-1">
                                    <div className={`h-6 w-full flex items-center px-1 text-[8px] text-white overflow-hidden whitespace-nowrap border-l-2 ${(graphic as any).variant === 'breaking' ? 'bg-red-900 border-red-500' : 'bg-blue-900 border-blue-500'}`}>
                                        <span className="opacity-80">{(graphic as any).data?.items?.[0] || 'TICKER...'}</span>
                                    </div>
                                    <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                                        <div className="h-full w-1/2 bg-gray-600 rounded-full"></div>
                                    </div>
                                </div>
                            )}

                            {/* CLOCK PREVIEW */}
                            {(graphic.type === 'CLOCK' || graphic.type === 'clock') && (
                                <div className="flex flex-col items-center justify-center text-gray-400">
                                    <div className="text-xl">🕒</div>
                                    <div className="text-[10px] font-mono mt-1">12:00</div>
                                </div>
                            )}

                            {/* LIVE BUG PREVIEW */}
                            {(graphic.type === 'LIVE_BUG' || graphic.type === 'liveBug') && (
                                <div className="px-2 py-1 bg-red-900/30 border border-red-600 rounded flex items-center gap-1">
                                    <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
                                    <span className="text-[8px] font-bold text-white tracking-widest">LIVE</span>
                                </div>
                            )}

                            {/* IMAGE PREVIEW */}
                            {(graphic.type === 'IMAGE') && (
                                <div className="w-full h-full flex items-center justify-center bg-black">
                                    {(graphic as any).data?.url ?
                                        <img src={(graphic as any).data.url} className="max-w-full max-h-full object-contain opacity-80" alt="" /> :
                                        <span className="text-[8px]">IMG</span>
                                    }
                                </div>
                            )}

                            {/* FALLBACK */}
                            {['LOWER_THIRD', 'lowerThird', 'TICKER', 'ticker', 'CLOCK', 'clock', 'LIVE_BUG', 'liveBug', 'IMAGE'].indexOf(graphic.type) === -1 && (
                                <span className="text-2xl font-bold text-gray-700 select-none">GFX</span>
                            )}
                        </div>

                        {/* Label */}
                        <div className="absolute bottom-0 inset-x-0 bg-black/60 backdrop-blur-sm p-2">
                            <div className="text-xs font-bold text-white truncate">{graphic.name}</div>
                            <div className="text-[10px] text-gray-400 truncate">{(graphic as any).title || graphic.type}</div>
                        </div>

                        {/* Hover Actions */}
                        <div className="absolute inset-0 bg-black/80 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={(e) => { e.stopPropagation(); onTake(graphic); }}
                                className="p-2 bg-red-600 rounded-full text-white hover:bg-red-500 shadow-lg transform hover:scale-110 transition-all"
                                title="WEJDŹ NA ANTENĘ"
                            >
                                <Play size={20} fill="currentColor" />
                            </button>
                        </div>
                    </div>
                );
            })}

            {/* Empty State / Add New Placeholder */}
            {graphics.length === 0 && (
                <div className="col-span-full py-10 text-center text-gray-500">
                    Brak grafik. Użyj przycisku "Nowa Grafika" aby dodać.
                </div>
            )}
        </div>
    );
};
