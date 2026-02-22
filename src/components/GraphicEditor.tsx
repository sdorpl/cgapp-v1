import React, { useState, useEffect } from 'react';
import type { Graphic, GraphicType, LowerThirdGraphic, TickerGraphic, MessageGraphic, TimerGraphic, GraphicAnimation, GraphicLayout } from '../types/GraphicTypes';
import { X, Layout, Palette, MonitorPlay, FileText } from 'lucide-react';
// @ts-ignore
import { SketchPicker } from 'react-color';
import { useTemplates } from '../context/TemplateContext';
import { ModernCanvasGraphic } from './Graphics/ModernCanvasGraphic';
import VinciFlowGraphic from './Graphics/VinciFlowGraphic';

interface GraphicEditorProps {
    initialData?: Graphic;
    onSave: (graphic: Graphic) => void;
    onCancel: () => void;
}

const GraphicEditor: React.FC<GraphicEditorProps> = ({ initialData, onSave, onCancel }) => {
    const { templates } = useTemplates();
    const [activeTab, setActiveTab] = useState<'content' | 'layout' | 'style' | 'animation'>('content');
    const [type, setType] = useState<GraphicType>(initialData?.type || 'LOWER_THIRD');

    // Common Fields
    const [name, setName] = useState(initialData?.name || '');

    // Advanced Fields - Initialize with defaults if missing
    const [layout, setLayout] = useState<GraphicLayout>(initialData?.layout || { x: 50, y: 800, scale: 1, rotation: 0 });
    const [previewKey, setPreviewKey] = useState(0);

    const replayPreview = () => setPreviewKey(prev => prev + 1);

    const [style, setStyle] = useState(initialData?.style || {
        background: { color: '#1e3a8a', opacity: 1 },
        border: { width: 0, color: '#ffffff', radius: 4 },
        shadow: { offsetX: 0, offsetY: 4, blur: 10, color: 'rgba(0,0,0,0.5)' },
        typography: { fontFamily: 'Inter', fontWeight: 'bold', fontSize: 24, color: '#ffffff' }
    });

    // Default animation config if missing
    const defaultAnimation: GraphicAnimation = {
        in: { type: 'slide', direction: 'left', duration: 0.5, delay: 0 },
        out: { type: 'fade', direction: 'left', duration: 0.5, delay: 0 }
    };

    const [animation, setAnimation] = useState<GraphicAnimation>(initialData?.animation || defaultAnimation);

    // Content Fields (Type Specific)
    // --- State for Lower Thirds ---
    const [l3Title, setL3Title] = useState((initialData as LowerThirdGraphic)?.title || '');
    const [l3Subtitle, setL3Subtitle] = useState((initialData as LowerThirdGraphic)?.subtitle || '');
    const [l3Variant, setL3Variant] = useState<LowerThirdGraphic['variant']>((initialData as LowerThirdGraphic)?.variant || 'standard');
    const [l3TemplateId, setL3TemplateId] = useState((initialData as LowerThirdGraphic)?.templateId || '');
    const [l3IntroText, setL3IntroText] = useState((initialData as LowerThirdGraphic)?.introText || '');
    const [l3ShowIntro, setL3ShowIntro] = useState((initialData as LowerThirdGraphic)?.showIntro ?? true);
    const [l3ShowSubtitle, setL3ShowSubtitle] = useState((initialData as LowerThirdGraphic)?.showSubtitle ?? true);

    const [tickerContent, setTickerContent] = useState((initialData as TickerGraphic)?.items?.join('\n') || '');
    const [tickerSpeed, setTickerSpeed] = useState((initialData as TickerGraphic)?.speed || 20);
    const [tickerVariant, _setTickerVariant] = useState<TickerGraphic['variant']>((initialData as TickerGraphic)?.variant || 'standard');

    const [msgTitle, setMsgTitle] = useState((initialData as MessageGraphic)?.title || '');
    const [msgContent, setMsgContent] = useState((initialData as MessageGraphic)?.message || '');
    const [msgTheme, _setMsgTheme] = useState<MessageGraphic['theme']>((initialData as MessageGraphic)?.theme || 'info');

    const [timerDuration, setTimerDuration] = useState((initialData as TimerGraphic)?.durationSeconds?.toString() || '300');
    const [timerMode, setTimerMode] = useState<TimerGraphic['mode']>((initialData as TimerGraphic)?.mode || 'countdown');

    const [imageUrl, setImageUrl] = useState((initialData as any)?.url || '');

    // Reset defaults when type changes
    useEffect(() => {
        if (!initialData) {
            // Set sensible defaults based on type
            if (type === 'TICKER') {
                setLayout({ x: 0, y: 900, scale: 1, rotation: 0 }); // Bottom
            } else if (type === 'LOWER_THIRD') {
                setLayout({ x: 100, y: 850, scale: 1, rotation: 0 });
            }
        }
    }, [type, initialData]);

    const handleSave = () => {
        const common = {
            id: initialData?.id || crypto.randomUUID(),
            visible: initialData?.visible || false,
            name: name || `${type} Graphic`,
            layout: layout,
            style: style,
            animation: animation
        };

        let graphic: Graphic;

        switch (type) {
            case 'LOWER_THIRD':
                graphic = {
                    ...common,
                    type: 'LOWER_THIRD',
                    title: l3Title,
                    subtitle: l3Subtitle,
                    variant: l3Variant,
                    introText: l3IntroText,
                    showIntro: l3ShowIntro,
                    showSubtitle: l3ShowSubtitle,
                    templateId: l3Variant === 'custom' ? l3TemplateId : undefined
                };
                break;
            case 'TICKER':
                graphic = {
                    ...common,
                    type: 'TICKER',
                    items: tickerContent.split('\n').filter(Boolean),
                    speed: tickerSpeed,
                    position: 'bottom', // Deprecated in favor of layout.y, keeping for compat
                    variant: tickerVariant
                };
                break;
            case 'MESSAGE':
                graphic = { ...common, type: 'MESSAGE', title: msgTitle, message: msgContent, theme: msgTheme };
                break;
            case 'TIMER':
                graphic = {
                    ...common,
                    type: 'TIMER',
                    durationSeconds: parseInt(timerDuration) || 0,
                    mode: timerMode,
                    isRunning: false
                };
                break;
            case 'IMAGE':
                // @ts-ignore
                graphic = {
                    ...common,
                    type: 'IMAGE',
                    url: imageUrl,
                    position: 'fullscreen' // Deprecated
                };
                break;
            default:
                return;
        }

        onSave(graphic);
    };

    const renderContentTab = () => (
        <div className="space-y-4">
            {!initialData && (
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Graphic Type</label>
                    <select
                        value={type}
                        onChange={(e) => setType(e.target.value as GraphicType)}
                        className="w-full bg-gray-700 border-gray-600 rounded text-white p-2"
                    >
                        <option value="LOWER_THIRD">Lower Third</option>
                        <option value="TICKER">Ticker</option>
                        <option value="MESSAGE">Message</option>
                        <option value="TIMER">Timer</option>
                        <option value="IMAGE">Image</option>
                    </select>
                </div>
            )}
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Internal Name</label>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Host Name"
                    className="w-full bg-gray-700 border-gray-600 rounded text-white p-2"
                />
            </div>

            <hr className="border-gray-700" />

            {type === 'LOWER_THIRD' && (
                <>
                    {/* Intro Text for Breaking News */}
                    {(l3Variant === 'breaking' || l3Variant === 'modern') && (
                        <div className="mb-4 p-3 bg-red-900/20 border border-red-900/50 rounded space-y-3">
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="showIntro"
                                    checked={l3ShowIntro}
                                    onChange={(e) => {
                                        setL3ShowIntro(e.target.checked);
                                        replayPreview();
                                    }}
                                    className="rounded bg-gray-700 border-gray-600 text-red-600 focus:ring-red-500"
                                />
                                <label htmlFor="showIntro" className="text-sm font-bold text-red-400 select-none cursor-pointer">
                                    Show Intro Prefix ("Z OSTATNIEJ CHWILI")
                                </label>
                            </div>

                            {l3ShowIntro && (
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Intro Text</label>
                                    <input
                                        type="text"
                                        value={l3IntroText}
                                        onChange={(e) => setL3IntroText(e.target.value)}
                                        placeholder="Z OSTATNIEJ CHWILI"
                                        className="w-full bg-gray-700 border-gray-600 rounded text-white p-2"
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Title</label>
                        <input type="text" value={l3Title} onChange={(e) => setL3Title(e.target.value)} className="w-full bg-gray-700 border-gray-600 rounded text-white p-2" />
                    </div>
                    <div>
                        <div className="flex justify-between items-center mb-1">
                            <label className="block text-sm font-medium text-gray-400">Subtitle</label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={l3ShowSubtitle}
                                    onChange={(e) => setL3ShowSubtitle(e.target.checked)}
                                    className="rounded bg-gray-700 border-gray-600 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-xs text-gray-500">Show Subtitle</span>
                            </label>
                        </div>
                        <input
                            type="text"
                            value={l3Subtitle}
                            onChange={(e) => setL3Subtitle(e.target.value)}
                            className={`w-full bg-gray-700 border-gray-600 rounded text-white p-2 ${!l3ShowSubtitle ? 'opacity-50' : ''}`}
                            disabled={!l3ShowSubtitle}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Look & Feel</label>
                        <select
                            value={l3Variant === 'modern' || l3Variant === 'breaking' ? l3Variant : (l3TemplateId || 'system-standard')}
                            onChange={(e) => {
                                const val = e.target.value;
                                if (val === 'modern' || val === 'breaking') {
                                    setL3Variant(val);
                                    setL3TemplateId('');
                                } else {
                                    setL3Variant('custom');
                                    setL3TemplateId(val);
                                    setLayout({ x: 0, y: 0, scale: 1, rotation: 0 });
                                }
                            }}
                            className="w-full bg-gray-700 border-gray-600 rounded text-white p-2"
                        >
                            <optgroup label="Advanced Animations (Canvas)">
                                <option value="modern">Modern</option>
                                <option value="breaking">Breaking News</option>
                            </optgroup>
                            <optgroup label="Editable Templates (VinciFlow)">
                                {Array.isArray(templates) && templates.filter(t => t.type === 'LOWER_THIRD').map(t => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </optgroup>
                        </select>
                        {(l3Variant === 'custom' && l3TemplateId) && (
                            <div className="text-right mt-1">
                                <a href={`/templates/${l3TemplateId}`} target="_blank" className="text-xs text-blue-400 hover:text-blue-300 underline flex justify-end gap-1 items-center">
                                    Edit this template <span className="opacity-50">↗</span>
                                </a>
                            </div>
                        )}
                    </div>
                </>
            )}

            {type === 'TICKER' && (
                <>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Ticker Items</label>
                        <textarea value={tickerContent} onChange={(e) => setTickerContent(e.target.value)} rows={4} className="w-full bg-gray-700 border-gray-600 rounded text-white p-2" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Speed</label>
                        <input type="range" min="5" max="50" value={tickerSpeed} onChange={(e) => setTickerSpeed(parseInt(e.target.value))} className="w-full" />
                    </div>
                </>
            )}

            {type === 'MESSAGE' && (
                <>
                    <input type="text" placeholder="Title" value={msgTitle} onChange={(e) => setMsgTitle(e.target.value)} className="w-full bg-gray-700 border-gray-600 rounded text-white p-2 mb-2" />
                    <textarea placeholder="Message" value={msgContent} onChange={(e) => setMsgContent(e.target.value)} rows={3} className="w-full bg-gray-700 border-gray-600 rounded text-white p-2" />
                </>
            )}

            {type === 'TIMER' && (
                <>
                    <input type="number" placeholder="Duration (sec)" value={timerDuration} onChange={(e) => setTimerDuration(e.target.value)} className="w-full bg-gray-700 border-gray-600 rounded text-white p-2 mb-2" />
                    <select value={timerMode} onChange={(e) => setTimerMode(e.target.value as any)} className="w-full bg-gray-700 border-gray-600 rounded text-white p-2">
                        <option value="countdown">Countdown</option>
                        <option value="countup">Count Up</option>
                    </select>
                </>
            )}

            {type === 'IMAGE' && (
                <input type="text" placeholder="Image URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full bg-gray-700 border-gray-600 rounded text-white p-2" />
            )}
        </div>
    );

    const renderLayoutTab = () => (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">X Position (px)</label>
                    <input type="number" value={layout.x} onChange={(e) => setLayout({ ...layout, x: parseInt(e.target.value) })} className="w-full bg-gray-700 border-gray-600 rounded text-white p-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Y Position (px)</label>
                    <input type="number" value={layout.y} onChange={(e) => setLayout({ ...layout, y: parseInt(e.target.value) })} className="w-full bg-gray-700 border-gray-600 rounded text-white p-2" />
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Scale: {layout.scale}</label>
                <input type="range" min="0.1" max="3" step="0.1" value={layout.scale} onChange={(e) => setLayout({ ...layout, scale: parseFloat(e.target.value) })} className="w-full" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Rotation: {layout.rotation}°</label>
                <input type="range" min="-180" max="180" value={layout.rotation} onChange={(e) => setLayout({ ...layout, rotation: parseInt(e.target.value) })} className="w-full" />
            </div>
        </div>
    );

    const renderStyleTab = () => (
        <div className="space-y-6 h-[400px] overflow-y-auto pr-2">
            <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">Background Levels</label>

                {/* Title Background (Primary) */}
                <div className="mb-4">
                    <label className="text-xs text-gray-400 block mb-1">Title Background</label>
                    <div className="flex gap-4 items-start">
                        <div>
                            <SketchPicker
                                color={style.background.color}
                                onChange={(color: any) => setStyle({ ...style, background: { ...style.background, color: color.hex, opacity: color.rgb.a || 1 } })}
                                disableAlpha={false}
                                presetColors={['#1e3a8a', '#dc2626', '#16a34a', '#d97706', '#000000', '#ffffff']}
                                styles={{ default: { picker: { background: '#1f2937', boxShadow: 'none', color: 'white' } } }}
                            />
                        </div>
                        <div className="flex-1 space-y-2">
                            <label className="text-xs text-gray-400">Opacity: {style.background.opacity}</label>
                            <input type="range" min="0" max="1" step="0.01" value={style.background.opacity} onChange={(e) => setStyle({ ...style, background: { ...style.background, opacity: parseFloat(e.target.value) } })} className="w-full" />
                        </div>
                    </div>
                </div>

                {/* Subtitle Background */}
                {type === 'LOWER_THIRD' && (
                    <div className="mb-4 pt-4 border-t border-gray-700">
                        <label className="text-xs text-gray-400 block mb-1">Subtitle Background</label>
                        <div className="flex gap-4 items-start">
                            <div>
                                <SketchPicker
                                    color={style.background.subtitleBackgroundColor || '#000000'}
                                    onChange={(color: any) => setStyle({ ...style, background: { ...style.background, subtitleBackgroundColor: color.hex } })}
                                    disableAlpha={true}
                                    presetColors={['#000000', '#1f2937', '#ffffff', '#2563eb']}
                                    styles={{ default: { picker: { background: '#1f2937', boxShadow: 'none', color: 'white' } } }}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <hr className="border-gray-700" />

            <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">Typography</label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                    <input type="text" placeholder="Font Family" value={style.typography.fontFamily} onChange={(e) => setStyle({ ...style, typography: { ...style.typography, fontFamily: e.target.value } })} className="bg-gray-700 border-gray-600 rounded text-white p-2 text-sm" />
                    <input type="number" placeholder="Size" value={style.typography.fontSize} onChange={(e) => setStyle({ ...style, typography: { ...style.typography, fontSize: parseInt(e.target.value) } })} className="bg-gray-700 border-gray-600 rounded text-white p-2 text-sm" />
                </div>
                {type === 'LOWER_THIRD' && (
                    <div className="mb-2">
                        <label className="text-xs text-gray-400 block mb-1">Subtitle Size</label>
                        <input type="number" placeholder="Subtitle Size" value={style.typography.subtitleFontSize || ''} onChange={(e) => setStyle({ ...style, typography: { ...style.typography, subtitleFontSize: parseInt(e.target.value) } })} className="w-full bg-gray-700 border-gray-600 rounded text-white p-2 text-sm" />
                    </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                    <select value={style.typography.fontWeight} onChange={(e) => setStyle({ ...style, typography: { ...style.typography, fontWeight: e.target.value } })} className="bg-gray-700 border-gray-600 rounded text-white p-2 text-sm">
                        <option value="normal">Normal</option>
                        <option value="bold">Bold</option>
                        <option value="800">Extra Bold</option>
                    </select>
                    <div>
                        <label className="text-xs text-gray-400 block mb-1">Title Color</label>
                        <input type="text" placeholder="Title Color" value={style.typography.color} onChange={(e) => setStyle({ ...style, typography: { ...style.typography, color: e.target.value } })} className="w-full bg-gray-700 border-gray-600 rounded text-white p-2 text-sm" />
                    </div>
                </div>
                {type === 'LOWER_THIRD' && (
                    <div className="mt-2">
                        <label className="text-xs text-gray-400 block mb-1">Subtitle Color</label>
                        <input type="text" placeholder="Subtitle Color" value={style.typography.subtitleColor || '#ffffff'} onChange={(e) => setStyle({ ...style, typography: { ...style.typography, subtitleColor: e.target.value } })} className="w-full bg-gray-700 border-gray-600 rounded text-white p-2 text-sm" />
                    </div>
                )}
            </div>

            <hr className="border-gray-700" />
            <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">Border & Shadow</label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                    <input type="number" placeholder="Border W" value={style.border.width} onChange={(e) => setStyle({ ...style, border: { ...style.border, width: parseInt(e.target.value) } })} className="bg-gray-700 border-gray-600 rounded text-white p-2 text-sm" />
                    <input type="number" placeholder="Radius" value={style.border.radius} onChange={(e) => setStyle({ ...style, border: { ...style.border, radius: parseInt(e.target.value) } })} className="bg-gray-700 border-gray-600 rounded text-white p-2 text-sm" />
                    <input type="text" placeholder="B. Color" value={style.border.color} onChange={(e) => setStyle({ ...style, border: { ...style.border, color: e.target.value } })} className="bg-gray-700 border-gray-600 rounded text-white p-2 text-sm" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                    <input type="number" placeholder="Blur" value={style.shadow.blur} onChange={(e) => setStyle({ ...style, shadow: { ...style.shadow, blur: parseInt(e.target.value) } })} className="bg-gray-700 border-gray-600 rounded text-white p-2 text-sm" />
                    <input type="number" placeholder="Off Y" value={style.shadow.offsetY} onChange={(e) => setStyle({ ...style, shadow: { ...style.shadow, offsetY: parseInt(e.target.value) } })} className="bg-gray-700 border-gray-600 rounded text-white p-2 text-sm" />
                </div>
            </div>
        </div>
    );

    const renderAnimationTab = () => (
        <div className="space-y-6">
            <div>
                <h4 className="text-sm font-bold text-green-400 mb-2 uppercase">Entrance (In)</h4>
                <div className="grid grid-cols-2 gap-2 mb-2">
                    <select value={animation.in.type} onChange={(e) => setAnimation({ ...animation, in: { ...animation.in, type: e.target.value as any } })} className="bg-gray-700 border-gray-600 rounded text-white p-2">
                        <option value="none">None</option>
                        <option value="slide">Slide</option>
                        <option value="fade">Fade</option>
                        <option value="zoom">Zoom</option>
                        <option value="flip">Flip</option>
                        <option value="wipe">Wipe</option>
                    </select>
                    <select value={animation.in.direction} onChange={(e) => setAnimation({ ...animation, in: { ...animation.in, direction: e.target.value as any } })} className="bg-gray-700 border-gray-600 rounded text-white p-2">
                        <option value="left">Left</option>
                        <option value="right">Right</option>
                        <option value="top">Top</option>
                        <option value="bottom">Bottom</option>
                    </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <label className="text-xs text-gray-500">Duration (s)</label>
                        <input type="number" step="0.1" value={animation.in.duration} onChange={(e) => setAnimation({ ...animation, in: { ...animation.in, duration: parseFloat(e.target.value) } })} className="w-full bg-gray-700 border-gray-600 rounded text-white p-1" />
                    </div>
                    <div>
                        <label className="text-xs text-gray-500">Delay (s)</label>
                        <input type="number" step="0.1" value={animation.in.delay} onChange={(e) => setAnimation({ ...animation, in: { ...animation.in, delay: parseFloat(e.target.value) } })} className="w-full bg-gray-700 border-gray-600 rounded text-white p-1" />
                    </div>
                </div>
            </div>

            <hr className="border-gray-700" />

            <div>
                <h4 className="text-sm font-bold text-red-400 mb-2 uppercase">Exit (Out)</h4>
                <div className="grid grid-cols-2 gap-2 mb-2">
                    <select value={animation.out.type} onChange={(e) => setAnimation({ ...animation, out: { ...animation.out, type: e.target.value as any } })} className="bg-gray-700 border-gray-600 rounded text-white p-2">
                        <option value="none">None</option>
                        <option value="slide">Slide</option>
                        <option value="fade">Fade</option>
                        <option value="zoom">Zoom</option>
                        <option value="flip">Flip</option>
                        <option value="wipe">Wipe</option>
                    </select>
                    <select value={animation.out.direction} onChange={(e) => setAnimation({ ...animation, out: { ...animation.out, direction: e.target.value as any } })} className="bg-gray-700 border-gray-600 rounded text-white p-2">
                        <option value="left">Left</option>
                        <option value="right">Right</option>
                        <option value="top">Top</option>
                        <option value="bottom">Bottom</option>
                    </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <label className="text-xs text-gray-500">Duration (s)</label>
                        <input type="number" step="0.1" value={animation.out.duration} onChange={(e) => setAnimation({ ...animation, out: { ...animation.out, duration: parseFloat(e.target.value) } })} className="w-full bg-gray-700 border-gray-600 rounded text-white p-1" />
                    </div>
                </div>
            </div>
        </div>
    );

    // Construct preview data on the fly
    const previewData: LowerThirdGraphic = {
        id: 'preview',
        type: 'LOWER_THIRD',
        visible: true,
        name: 'Preview',
        title: l3Title,
        subtitle: l3Subtitle,
        variant: l3Variant,
        introText: l3IntroText,
        showIntro: l3ShowIntro,
        showSubtitle: l3ShowSubtitle,
        templateId: l3Variant === 'custom' ? l3TemplateId : undefined,
        style: style,
        layout: { ...layout, x: 0, y: 0 },
        animation: animation
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-7xl border border-gray-700 max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b border-gray-700 bg-gray-900 rounded-t-lg">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        {initialData ? 'Edit Graphic' : 'New Graphic'}
                        <span className="text-xs font-normal text-gray-500 uppercase px-2 py-1 bg-gray-800 rounded">{type}</span>
                    </h2>
                    <button onClick={onCancel} className="text-gray-400 hover:text-white"><X /></button>
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* Left Column: Controls */}
                    <div className="w-1/2 flex flex-col border-r border-gray-700">
                        <div className="flex flex-1 overflow-hidden">
                            {/* Sidebar Tabs */}
                            <div className="w-48 bg-gray-900 border-r border-gray-700 flex flex-col p-2 space-y-1">
                                <button onClick={() => setActiveTab('content')} className={`flex items-center gap-2 px-3 py-2 rounded text-sm font-medium transition-colors ${activeTab === 'content' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800'}`}>
                                    <FileText size={16} /> Content
                                </button>
                                <button onClick={() => setActiveTab('layout')} className={`flex items-center gap-2 px-3 py-2 rounded text-sm font-medium transition-colors ${activeTab === 'layout' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800'}`}>
                                    <Layout size={16} /> Layout
                                </button>
                                <button onClick={() => setActiveTab('style')} className={`flex items-center gap-2 px-3 py-2 rounded text-sm font-medium transition-colors ${activeTab === 'style' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800'}`}>
                                    <Palette size={16} /> Style
                                </button>
                                <button onClick={() => setActiveTab('animation')} className={`flex items-center gap-2 px-3 py-2 rounded text-sm font-medium transition-colors ${activeTab === 'animation' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800'}`}>
                                    <MonitorPlay size={16} /> Animation
                                </button>
                            </div>

                            {/* Main Content Area */}
                            <div className="flex-1 p-6 overflow-y-auto bg-gray-800">
                                {activeTab === 'content' && renderContentTab()}
                                {activeTab === 'layout' && renderLayoutTab()}
                                {activeTab === 'style' && renderStyleTab()}
                                {activeTab === 'animation' && renderAnimationTab()}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Live Preview */}
                    <div className="w-1/2 bg-black flex flex-col items-center justify-center p-8 relative overflow-hidden">
                        <div className="absolute top-4 left-4 flex gap-2 z-20">
                            <span className="text-gray-500 text-sm font-mono bg-black/50 px-2 py-1 rounded">LIVE PREVIEW</span>
                            <button onClick={replayPreview} className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                                <MonitorPlay size={12} /> Replay
                            </button>
                        </div>

                        {/* 16:9 Aspect Ratio Container representing the screen */}
                        <div className="relative w-full aspect-video bg-gray-900/50 border border-gray-800 rounded-lg overflow-hidden shadow-2xl">
                            {/* Grid/Checkers background to show transparency */}
                            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#4b5563 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

                            {type === 'LOWER_THIRD' && (
                                <div className="absolute inset-0 overflow-hidden transform-gpu" key={previewKey}>
                                    {l3Variant === 'custom' && l3TemplateId && templates.find(t => t.id === l3TemplateId) ? (
                                        <VinciFlowGraphic
                                            template={templates.find(t => t.id === l3TemplateId)!}
                                            data={previewData}
                                            visible={true}
                                        />
                                    ) : (
                                        <div className="w-full h-full relative">
                                            <ModernCanvasGraphic
                                                data={previewData} // New Graphic types are compatible if cast or adjusted
                                                visible={true}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}

                            {type !== 'LOWER_THIRD' && (
                                <div className="flex items-center justify-center h-full text-gray-500">
                                    Preview not available for {type}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t border-gray-700 flex justify-end gap-2 bg-gray-900 rounded-b-lg">
                    <button onClick={onCancel} className="px-4 py-2 text-gray-300 hover:text-white">Cancel</button>
                    <button onClick={handleSave} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium shadow-lg shadow-blue-900/30">
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GraphicEditor;
