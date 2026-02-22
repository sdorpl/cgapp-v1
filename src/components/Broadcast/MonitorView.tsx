import React from 'react';
import { Graphic } from '../../types/GraphicTypes';
import { GraphicRenderer } from '../GraphicRenderer';

interface MonitorViewProps {
    label: string; // e.g. "PODGLĄD" or "PROGRAM"
    graphic?: Graphic | null; // Single graphic (for Preview)
    graphics?: Graphic[];     // Multiple graphics (for Program)
    className?: string;
    showGrid?: boolean;
    borderColor?: string; // color for the border glow
}

export const MonitorView: React.FC<MonitorViewProps> = ({ label, graphic, graphics, className, showGrid = false, borderColor = 'gray' }) => {
    // Border color mapping for Tailwind
    const borderClass = borderColor === 'red' ? 'border-red-600 shadow-[0_0_15px_rgba(220,38,38,0.3)]' :
        borderColor === 'green' ? 'border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)]' :
            'border-gray-700';

    const bgBadge = borderColor === 'red' ? 'bg-red-700' :
        borderColor === 'green' ? 'bg-green-700' :
            'bg-gray-700';

    // Determine content presence
    const isProgram = !!graphics;
    const hasContent = isProgram ? (graphics?.length ?? 0) > 0 : !!graphic;
    const activeCount = isProgram ? graphics?.length || 0 : (graphic ? 1 : 0);
    const activeGraphicName = isProgram ? `${activeCount} ACTIVE` : (graphic ? graphic.name : '');

    // Prepare graphics for renderer
    // If preview (graphic), force it visible so it renders
    const graphicsToRender: Graphic[] = isProgram && graphics
        ? graphics
        : (graphic ? [{ ...graphic, visible: true }] : []);

    // ResizeObserver for scaling
    // We want to fit 1920x1080 into the container
    const wrapperRef = React.useRef<HTMLDivElement>(null);
    const [layout, setLayout] = React.useState({ width: 0, height: 0, scale: 1 });

    React.useEffect(() => {
        const updateScale = () => {
            if (wrapperRef.current) {
                const { width: parentWidth, height: parentHeight } = wrapperRef.current.getBoundingClientRect();

                // Calculate dimensions to fit 16:9 within parent
                // Target ratio 1.777...
                const targetRatio = 16 / 9;
                const parentRatio = parentWidth / parentHeight;

                let w, h;

                if (parentRatio > targetRatio) {
                    // Parent is wider than 16:9 -> Height is constraint
                    h = parentHeight;
                    w = h * targetRatio;
                } else {
                    // Parent is narrower than 16:9 -> Width is constraint
                    w = parentWidth;
                    h = w / targetRatio;
                }

                // Gap/Padding safety (optional) - reduce slightly to ensure borders don't clip
                // w -= 2;
                // h -= 2;

                setLayout({
                    width: w,
                    height: h,
                    scale: w / 1920
                });
            }
        };

        const observer = new ResizeObserver(updateScale);
        if (wrapperRef.current) observer.observe(wrapperRef.current);

        // Initial
        updateScale();

        return () => observer.disconnect();
    }, []);

    return (
        <div className={`flex flex-col h-full ${className}`}>
            <div className={`flex justify-between items-center px-4 py-2 bg-gray-900 border-b border-gray-800 shrink-0`}>
                <span className={`text-xs font-bold px-2 py-0.5 rounded text-white ${bgBadge}`}>
                    {label}
                </span>
                {hasContent && <span className="text-xs text-gray-500 truncate max-w-[150px]">{activeGraphicName}</span>}
            </div>

            {/* Wrapper that fills available space */}
            <div ref={wrapperRef} className="flex-1 bg-black min-h-0 flex items-center justify-center overflow-hidden">
                {/* 16:9 Container */}
                <div
                    style={{ width: layout.width, height: layout.height }}
                    className={`relative aspect-video bg-black border-2 ${borderClass} overflow-hidden rounded-sm shadow-2xl shrink-0`}
                >
                    {/* Transparency Grid */}
                    <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#333 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

                    {/* Safe Areas (TV) - Optional */}
                    {showGrid && (
                        <div className="absolute inset-0 pointer-events-none z-10 opacity-30">
                            <div className="border border-white/20 absolute inset-[5%]"></div>
                            <div className="border border-white/20 absolute inset-[10%]"></div>
                            <div className="absolute top-1/2 left-0 w-full h-px bg-white/10"></div>
                            <div className="absolute left-1/2 top-0 h-full w-px bg-white/10"></div>
                        </div>
                    )}

                    {/* Scaled Render Content */}
                    {/* We render a 1920x1080 container scaled down */}
                    <div
                        style={{
                            width: '1920px',
                            height: '1080px',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            transform: `scale(${layout.scale})`,
                            transformOrigin: 'top left',
                            pointerEvents: 'none' // Preview is non-interactive for now
                        }}
                    >
                        <GraphicRenderer graphics={graphicsToRender} />
                    </div>

                    {!hasContent && (
                        <div className="absolute inset-0 flex items-center justify-center text-gray-700 font-mono text-sm pointer-events-none">
                            BRAK SYGNAŁU
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
