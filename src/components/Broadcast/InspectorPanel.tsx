import React, { useRef, useEffect, useCallback } from 'react';
import type { Graphic, LowerThirdGraphic } from '../../types/GraphicTypes';
import { Type, Palette, Save, LayoutGrid, MonitorPlay, Bold, Italic, Underline, PlayCircle } from 'lucide-react';

import { TemplateSelectorModal } from './TemplateSelectorModal';

interface InspectorPanelProps {
    graphic: Graphic | null;
    onChange: (updatedGraphic: Graphic) => void;
    onSave: () => void;
    isModal?: boolean;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({ graphic, onChange, onSave, isModal = false }) => {
    const [isTemplateModalOpen, setIsTemplateModalOpen] = React.useState(false);
    const [previewing, setPreviewing] = React.useState(false);

    const handlePreviewAnimation = () => {
        if (!graphic) return;
        // Temporarily set visible=false then back to true to trigger IN animation
        onChange({ ...graphic, visible: false } as any);
        setPreviewing(true);
        setTimeout(() => {
            onChange({ ...graphic, visible: true } as any);
            setPreviewing(false);
        }, 120);
    };

    // Templates that don't support subtitle rendering
    const noSubtitleTemplates = ['republika-lower-third', 'republika-composite', 'republika-ticker', 'republika-clock'];
    const hasSubtitle = !graphic || !noSubtitleTemplates.includes((graphic as any).templateId || '');

    if (!graphic) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 p-8 text-center bg-gray-900 border-l border-gray-800">
                <SettingsIcon size={48} className="mb-4 opacity-20" />
                <p>Wybierz grafikę z Shotboxa aby edytować.</p>
            </div>
        );
    }

    const handleChange = (field: string | Record<string, any>, value?: any) => {
        // Batch mode: field is an object of { fieldName: value } pairs
        if (typeof field === 'object') {
            let updated = { ...graphic };
            for (const [k, v] of Object.entries(field)) {
                updated = { ...updated, [k]: v };
            }
            onChange(updated);
            return;
        }

        // Support deep nesting (e.g., style.background.color)
        const keys = field.split('.');
        if (keys.length === 1) {
            onChange({ ...graphic, [field]: value });
            return;
        }

        const updateDeep = (obj: any, path: string[], val: any): any => {
            const [head, ...tail] = path;
            if (tail.length === 0) {
                return { ...obj, [head]: val };
            }
            return {
                ...obj,
                [head]: updateDeep(obj[head] || {}, tail, val)
            };
        };

        onChange(updateDeep(graphic, keys, value));
    };

    return (
        <div className={`flex flex-col h-full bg-gray-900 border-l border-gray-800 text-white ${isModal ? 'w-full border-l-0' : 'w-80'}`}>
            {/* Global Settings Trigger */}
            {/* Global Settings & Template Trigger */}
            <div className="p-2 border-b border-gray-800 bg-black/20 text-xs flex justify-between items-center text-gray-500 gap-2">
                <div className="flex items-center gap-2">
                    <span>Rozdzielczość:</span>
                    <div className="flex gap-1">
                        <input
                            className="w-12 bg-gray-800 border border-gray-700 rounded px-1 text-center"
                            placeholder="1920"
                            defaultValue={1920}
                        />
                        <span>x</span>
                        <input
                            className="w-12 bg-gray-800 border border-gray-700 rounded px-1 text-center"
                            placeholder="1080"
                            defaultValue={1080}
                        />
                    </div>
                </div>
                <button
                    onClick={() => setIsTemplateModalOpen(true)}
                    className="flex items-center gap-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 px-2 py-1 rounded transition-colors border border-blue-600/30"
                >
                    <LayoutGrid size={12} />
                    <span>Szablon</span>
                </button>
            </div>

            <TemplateSelectorModal
                isOpen={isTemplateModalOpen}
                onClose={() => setIsTemplateModalOpen(false)}
                onSelect={(template) => {
                    // Apply template to graphic
                    const updatedGraphic = {
                        ...graphic,
                        templateId: template.id,
                        type: template.type as any, // Cast to match graphic type
                        // Reset styles to default if needed, or merge
                        // For now, let's keep existing content but switch the renderer mode via templateId
                    };
                    onChange(updatedGraphic);
                    setIsTemplateModalOpen(false);
                }}
            />

            <div className="p-4 border-b border-gray-800 bg-gray-850 flex justify-between items-center">
                <h3 className="font-bold text-sm uppercase tracking-wider text-gray-400">INSPEKTOR</h3>
                <select
                    value={graphic.type}
                    onChange={(e) => handleChange('type', e.target.value)}
                    className="bg-gray-800 border border-gray-700 rounded text-xs px-2 py-1 text-blue-400 font-mono focus:outline-none focus:border-blue-500"
                >
                    <option value="LOWER_THIRD">BELKA (LOWER THIRD)</option>
                    <option value="TICKER">TICKER (Pasek)</option>
                    <option value="CLOCK">ZEGAR</option>
                    <option value="IMAGE">OBRAZEK</option>
                    <option value="MESSAGE">WIADOMOŚĆ</option>
                </select>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">

                {/* --- CONTENT SECTION --- */}
                <Accordion title="ZAWARTOŚĆ" defaultOpen={true} icon={<Type size={14} />}>
                    {/* Common Name */}
                    <div className="space-y-2 mb-4">
                        <ControlLabel label="Nazwa Wewnętrzna" />
                        <input
                            type="text"
                            value={graphic.name}
                            onChange={(e) => handleChange('name', e.target.value)}
                            className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm focus:border-blue-500 focus:outline-none"
                        />
                    </div>

                    {/* Content Inputs based on Type */}
                    {graphic.type === 'LOWER_THIRD' && (
                        <>
                            {/* Word-Style Title Editor */}
                            <WordStyleEditor
                                graphic={graphic as LowerThirdGraphic}
                                onChange={handleChange}
                            />

                            {/* Subtitle Editor (only for templates with subtitle support) */}
                            {hasSubtitle && (
                                <SubtitleEditor
                                    showSubtitle={(graphic as LowerThirdGraphic).showSubtitle ?? true}
                                    onShowSubtitleChange={(v) => handleChange('showSubtitle', v)}
                                    subtitle={(graphic as LowerThirdGraphic).subtitle || ''}
                                    onSubtitleChange={(v) => handleChange('subtitle', v)}
                                    fontFamily={graphic.style?.subtitleTypography?.fontFamily || 'Arial'}
                                    onFontFamilyChange={(v) => handleChange('style.subtitleTypography.fontFamily', v)}
                                    fontSize={graphic.style?.subtitleTypography?.fontSize ?? 20}
                                    onFontSizeChange={(v) => handleChange('style.subtitleTypography.fontSize', v)}
                                    color={graphic.style?.subtitleTypography?.color || '#eeeeee'}
                                    onColorChange={(c) => handleChange('style.subtitleTypography.color', c)}
                                />
                            )}
                        </>
                    )}

                    {graphic.type === 'TICKER' && (
                        <div className="space-y-3">
                            <div>
                                <ControlLabel label="Wiadomości (jedna na linię)" />
                                <textarea
                                    value={(graphic as any).items?.join('\n') || ''}
                                    onChange={(e) => handleChange('items', e.target.value.split('\n'))}
                                    rows={6}
                                    className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm focus:border-blue-500 font-mono"
                                />
                            </div>
                            <div>
                                <ControlLabel label="Prędkość paska (px/s)" />
                                <NumberInput
                                    value={(graphic as any).speed ?? 100}
                                    onChange={(v) => handleChange('speed', v)}
                                    min={10}
                                    step={10}
                                />
                            </div>
                        </div>
                    )}

                    {graphic.type === 'IMAGE' && (
                        <div className="space-y-4">
                            <div>
                                <ControlLabel label="URL Obrazka" />
                                <input
                                    type="text"
                                    value={(graphic as any).url || ''}
                                    onChange={(e) => handleChange('url', e.target.value)}
                                    placeholder="https://..."
                                    className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm focus:border-blue-500 focus:outline-none mb-2"
                                />
                            </div>
                            <div>
                                <ControlLabel label="Wgraj z pliku (lokalnie)" />
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            const reader = new FileReader();
                                            reader.onload = (event) => {
                                                if (event.target?.result) {
                                                    // Save base64 data to graphic url
                                                    handleChange('url', event.target.result);
                                                }
                                            };
                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                    className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600/20 file:text-blue-400 hover:file:bg-blue-600/30"
                                />
                            </div>

                            {(graphic as any).url && (
                                <div className="mt-4 p-2 bg-gray-800 rounded border border-gray-700 flex justify-center items-center overflow-hidden" style={{ minHeight: '100px' }}>
                                    <img src={(graphic as any).url} alt="Preview" style={{ maxHeight: '150px', maxWidth: '100%', objectFit: 'contain' }} />
                                </div>
                            )}
                        </div>
                    )}
                </Accordion>

                {/* --- APPEARANCE SECTION --- */}
                <Accordion title="WYGLĄD" icon={<Palette size={14} />}>
                    {/* Background */}
                    <div className="space-y-3 mb-4">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Tło i Belki</div>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="col-span-2">
                                <ControlLabel label="Typ Tła" />
                                <select
                                    value={graphic.style?.background?.type || 'solid'}
                                    onChange={(e) => handleChange('style.background.type', e.target.value)}
                                    className="w-full bg-gray-800 border border-gray-700 rounded p-1 mb-2 text-xs text-blue-400 focus:outline-none focus:border-blue-500"
                                >
                                    <option value="solid">Jednolite (Solid)</option>
                                    <option value="gradient">Gradientowe</option>
                                </select>
                            </div>
                            <div className={graphic.style?.background?.type === 'gradient' ? 'col-span-1' : 'col-span-2'}>
                                <ControlLabel label={graphic.style?.background?.type === 'gradient' ? "Kolor Tła 1" : "Kolor Tła"} />
                                <ColorPicker
                                    value={graphic.style?.background?.color || '#1e3a8a'}
                                    onChange={(c) => handleChange('style.background.color', c)}
                                />
                            </div>
                            {graphic.style?.background?.type === 'gradient' && (
                                <div className="col-span-1">
                                    <ControlLabel label="Kolor Tła 2" />
                                    <ColorPicker
                                        value={graphic.style?.background?.color2 || '#3b82f6'}
                                        onChange={(c) => handleChange('style.background.color2', c)}
                                    />
                                </div>
                            )}
                            {graphic.style?.background?.type === 'gradient' && (
                                <div className="col-span-2">
                                    <ControlLabel label="Kąt Gradientu (top to bottom = 180)" />
                                    <NumberInput
                                        value={graphic.style?.background?.gradientAngle ?? 135}
                                        onChange={(v) => handleChange('style.background.gradientAngle', v)}
                                    />
                                </div>
                            )}

                            {/* Subtitle Background Color */}
                            {graphic.type === 'LOWER_THIRD' && hasSubtitle && (
                                <div className="col-span-2">
                                    <ControlLabel label="Kolor Tła Podtytułu" />
                                    <ColorPicker
                                        value={graphic.style?.background?.subtitleBackgroundColor || '#000000'}
                                        onChange={(c) => handleChange('style.background.subtitleBackgroundColor', c)}
                                    />
                                </div>
                            )}

                            <div>
                                <ControlLabel label="Krycie" />
                                <NumberInput
                                    value={graphic.style?.background?.opacity ?? 1}
                                    onChange={(v) => handleChange('style.background.opacity', v)}
                                    step={0.1} min={0} max={1}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                            <div>
                                <ControlLabel label="Zaokrąglenie" />
                                <NumberInput
                                    value={graphic.style?.background?.borderRadius ?? 0}
                                    onChange={(v) => handleChange('style.background.borderRadius', v)}
                                />
                            </div>
                            <div>
                                <ControlLabel label="Obramowanie (px)" />
                                <NumberInput
                                    value={graphic.style?.background?.borderWidth ?? 0}
                                    onChange={(v) => handleChange('style.background.borderWidth', v)}
                                />
                            </div>
                        </div>
                        <div className="mt-2">
                            <ControlLabel label="Kolor Obramowania / Akcentu" />
                            <ColorPicker
                                value={graphic.style?.background?.borderColor || '#3b82f6'}
                                onChange={(c) => handleChange('style.background.borderColor', c)}
                            />
                        </div>
                    </div>

                    {/* Typography (Global) */}
                    <div className="space-y-3 mt-4 pt-4 border-t border-gray-800">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Typografia (Globalna)</div>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="col-span-2">
                                <ControlLabel label="Globalny Kolor Czcionki" />
                                <ColorPicker
                                    value={graphic.style?.typography?.color || '#ffffff'}
                                    onChange={(c) => handleChange('style.typography.color', c)}
                                />
                            </div>
                        </div>
                    </div>
                </Accordion>

                {/* --- LAYOUT SECTION --- */}
                <Accordion title="POZYCJA I WYMIARY" icon={<LayoutGrid size={14} />}>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <ControlLabel label="Pozycja X" />
                            <NumberInput
                                value={graphic.layout?.x ?? 100}
                                onChange={(v) => handleChange('layout.x', v)}
                            />
                        </div>
                        <div>
                            <ControlLabel label="Pozycja Y" />
                            <NumberInput
                                value={graphic.layout?.y ?? 800}
                                onChange={(v) => handleChange('layout.y', v)}
                            />
                        </div>
                        <div>
                            <ControlLabel label="Szerokość" />
                            <NumberInput
                                value={graphic.layout?.width}
                                placeholder="Auto"
                                onChange={(v) => handleChange('layout.width', v)}
                            />
                        </div>
                        <div>
                            <ControlLabel label="Wysokość" />
                            <NumberInput
                                value={graphic.layout?.height}
                                placeholder="Auto"
                                onChange={(v) => handleChange('layout.height', v)}
                            />
                        </div>
                        <div className="col-span-2">
                            <ControlLabel label="Skala globalna" />
                            <NumberInput
                                value={graphic.layout?.scale ?? 1}
                                step={0.1}
                                onChange={(v) => handleChange('layout.scale', v)}
                            />
                        </div>
                    </div>
                </Accordion>

                {/* --- ANIMATION SECTION --- */}
                <Accordion title="ANIMACJA" icon={<MonitorPlay size={14} />}>

                    {/* IN */}
                    <div className="space-y-3">
                        <div className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Wejście (IN)</div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="col-span-2">
                                <ControlLabel label="Typ" />
                                <select
                                    value={graphic.animation?.in?.type || 'slide'}
                                    onChange={(e) => handleChange('animation.in.type', e.target.value)}
                                    className="w-full bg-gray-800 border border-gray-700 rounded h-8 text-xs px-2"
                                >
                                    <option value="slide">↔ Przesunięcie (Slide)</option>
                                    <option value="fade">◐ Zanikanie (Fade)</option>
                                    <option value="zoom">⊕ Powiększenie (Zoom)</option>
                                    <option value="wipe">▶ Wipe</option>
                                    <option value="none">✕ Brak (Cut)</option>
                                </select>
                            </div>

                            {/* Direction — only relevant for slide/wipe */}
                            {['slide', 'wipe'].includes(graphic.animation?.in?.type || 'slide') && (
                                <div className="col-span-2">
                                    <ControlLabel label="Kierunek" />
                                    <div className="grid grid-cols-4 gap-1">
                                        {([['left', '←'], ['right', '→'], ['top', '↑'], ['bottom', '↓']] as const).map(([val, label]) => (
                                            <button
                                                key={val}
                                                onClick={() => handleChange('animation.in.direction', val)}
                                                className={`h-8 rounded text-sm font-bold border transition-colors ${(graphic.animation?.in?.direction || 'left') === val
                                                    ? 'bg-blue-600 border-blue-500 text-white'
                                                    : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'
                                                    }`}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <ControlLabel label="Czas (s)" />
                                <NumberInput
                                    value={graphic.animation?.in?.duration ?? 0.5}
                                    step={0.05}
                                    min={0}
                                    max={5}
                                    onChange={(v) => handleChange('animation.in.duration', v)}
                                />
                            </div>
                            <div>
                                <ControlLabel label="Opóźnienie (s)" />
                                <NumberInput
                                    value={graphic.animation?.in?.delay ?? 0}
                                    step={0.05}
                                    min={0}
                                    max={10}
                                    onChange={(v) => handleChange('animation.in.delay', v)}
                                />
                            </div>
                            <div className="col-span-2">
                                <ControlLabel label="Krzywa (Easing)" />
                                <select
                                    value={graphic.animation?.in?.ease || 'ease-out'}
                                    onChange={(e) => handleChange('animation.in.ease', e.target.value)}
                                    className="w-full bg-gray-800 border border-gray-700 rounded h-8 text-xs px-2"
                                >
                                    <option value="linear">Linear — stała prędkość</option>
                                    <option value="ease-out">Ease Out — zwalnia na końcu ✓</option>
                                    <option value="ease-in">Ease In — przyspiesza</option>
                                    <option value="ease-in-out">Ease In-Out — łuk</option>
                                    <option value="cubic-bezier(0.2, 0.8, 0.2, 1)">Smooth — produkcyjny</option>
                                    <option value="cubic-bezier(0.34, 1.56, 0.64, 1)">Spring — z odbiciem</option>
                                    <option value="cubic-bezier(0.68, -0.55, 0.27, 1.55)">Bounce — energiczny</option>
                                    <option value="steps(4, end)">Steps — klatka po klatce</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* OUT */}
                    <div className="space-y-3 mt-5 pt-4 border-t border-gray-800">
                        <div className="text-[10px] font-bold text-orange-400 uppercase tracking-wider">Wyjście (OUT)</div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="col-span-2">
                                <ControlLabel label="Typ" />
                                <select
                                    value={graphic.animation?.out?.type || 'fade'}
                                    onChange={(e) => handleChange('animation.out.type', e.target.value)}
                                    className="w-full bg-gray-800 border border-gray-700 rounded h-8 text-xs px-2"
                                >
                                    <option value="slide">↔ Przesunięcie (Slide)</option>
                                    <option value="fade">◐ Zanikanie (Fade)</option>
                                    <option value="zoom">⊕ Zoom Out</option>
                                    <option value="wipe">▶ Wipe</option>
                                    <option value="none">✕ Brak (Cut)</option>
                                </select>
                            </div>

                            {['slide', 'wipe'].includes(graphic.animation?.out?.type || 'slide') && (
                                <div className="col-span-2">
                                    <ControlLabel label="Kierunek" />
                                    <div className="grid grid-cols-4 gap-1">
                                        {([['left', '←'], ['right', '→'], ['top', '↑'], ['bottom', '↓']] as const).map(([val, label]) => (
                                            <button
                                                key={val}
                                                onClick={() => handleChange('animation.out.direction', val)}
                                                className={`h-8 rounded text-sm font-bold border transition-colors ${(graphic.animation?.out?.direction || 'left') === val
                                                    ? 'bg-orange-600 border-orange-500 text-white'
                                                    : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'
                                                    }`}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <ControlLabel label="Czas (s)" />
                                <NumberInput
                                    value={graphic.animation?.out?.duration ?? 0.3}
                                    step={0.05}
                                    min={0}
                                    max={5}
                                    onChange={(v) => handleChange('animation.out.duration', v)}
                                />
                            </div>
                            <div>
                                <ControlLabel label="Opóźnienie (s)" />
                                <NumberInput
                                    value={graphic.animation?.out?.delay ?? 0}
                                    step={0.05}
                                    min={0}
                                    max={10}
                                    onChange={(v) => handleChange('animation.out.delay', v)}
                                />
                            </div>
                            <div className="col-span-2">
                                <ControlLabel label="Krzywa (Easing)" />
                                <select
                                    value={graphic.animation?.out?.ease || 'ease-in'}
                                    onChange={(e) => handleChange('animation.out.ease', e.target.value)}
                                    className="w-full bg-gray-800 border border-gray-700 rounded h-8 text-xs px-2"
                                >
                                    <option value="linear">Linear</option>
                                    <option value="ease-out">Ease Out</option>
                                    <option value="ease-in">Ease In — szybkie wyjście ✓</option>
                                    <option value="ease-in-out">Ease In-Out</option>
                                    <option value="cubic-bezier(0.2, 0.8, 0.2, 1)">Smooth</option>
                                    <option value="cubic-bezier(0.34, 1.56, 0.64, 1)">Spring</option>
                                    <option value="cubic-bezier(0.68, -0.55, 0.27, 1.55)">Bounce</option>
                                    <option value="steps(4, end)">Steps</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Preview Button */}
                    <div className="mt-5 pt-4 border-t border-gray-800">
                        <button
                            onClick={handlePreviewAnimation}
                            disabled={previewing}
                            className="w-full flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-white py-2 rounded text-xs font-bold transition-colors"
                        >
                            <PlayCircle size={14} />
                            {previewing ? 'Odtwarzanie...' : '▶ Podgląd animacji wejścia'}
                        </button>
                    </div>

                </Accordion>

            </div>

            {/* Sticky Action Footer */}
            <div className="p-4 bg-gray-850 border-t border-gray-800">
                <button
                    onClick={onSave}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white py-3 rounded font-bold shadow-lg shadow-blue-900/20 transition-all hover:scale-[1.02]"
                >
                    <Save size={18} /> ZAPISZ ZMIANY
                </button>
            </div>
        </div >
    );
};

// --- HELPER COMPONENTS ---

const Accordion: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, icon, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = React.useState(defaultOpen);
    return (
        <div className="border-b border-gray-800">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-3 text-xs font-bold text-gray-400 bg-gray-900 hover:bg-gray-800 transition-colors"
            >
                <div className="flex items-center gap-2">
                    {icon}
                    <span>{title}</span>
                </div>
                <span>{isOpen ? '−' : '+'}</span>
            </button>
            {isOpen && <div className="p-3 bg-gray-850/50">{children}</div>}
        </div>
    );
};

const ControlLabel: React.FC<{ label: string }> = ({ label }) => (
    <label className="block text-[10px] text-gray-500 uppercase font-semibold mb-1">{label}</label>
);

const ColorPicker: React.FC<{ value: string; onChange: (val: string) => void }> = ({ value, onChange }) => (
    <div className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded p-1">
        <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="h-6 w-8 rounded bg-transparent cursor-pointer border-none p-0"
        />
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="bg-transparent text-[10px] font-mono w-full focus:outline-none text-gray-300"
        />
    </div>
);

const NumberInput: React.FC<{ value?: number; onChange: (val: number) => void; placeholder?: string; step?: number; max?: number; min?: number }> = ({ value, onChange, placeholder, step, max, min }) => (
    <input
        type="number"
        value={value ?? ''}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        placeholder={placeholder}
        step={step} max={max} min={min}
        className="w-full bg-gray-800 border border-gray-700 rounded p-1.5 text-xs text-white focus:border-blue-500 focus:outline-none"
    />
);

const SettingsIcon: React.FC<{ size: number; className?: string }> = ({ size, className }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
        <circle cx="12" cy="12" r="3"></circle>
    </svg>
);

// --- WYSIWYG-STYLE EDITORS ---

const FONT_OPTIONS = [
    { value: 'Roboto Condensed', label: 'Roboto' },
    { value: 'Inter', label: 'Inter' },
    { value: 'Bahnschrift', label: 'Bahn.' },
    { value: 'Arial', label: 'Arial' },
    { value: 'Helvetica', label: 'Helvetica' },
    { value: 'Times New Roman', label: 'Times' },
];

// --- Word-Style Editor with contentEditable ---

const FONT_SIZES = [24, 32, 40, 48, 56, 64, 72];

interface WordStyleEditorProps {
    graphic: LowerThirdGraphic;
    onChange: (field: string | Record<string, any>, value?: any) => void;
}

const WordStyleEditor: React.FC<WordStyleEditorProps> = ({ graphic, onChange }) => {
    const editorRef = useRef<HTMLDivElement>(null);
    const isInitialized = useRef(false);
    const [currentFontSize, setCurrentFontSize] = React.useState(48);
    const [currentFont, setCurrentFont] = React.useState('Roboto Condensed');
    const [currentColor, setCurrentColor] = React.useState('#ffffff');

    // Initialize editor content once
    useEffect(() => {
        if (editorRef.current && !isInitialized.current) {
            const html = graphic.titleHtml || graphic.title?.replace(/\n/g, '<br>') || '';
            editorRef.current.innerHTML = html;
            isInitialized.current = true;
        }
    }, []);

    // Reset when graphic ID changes
    useEffect(() => {
        isInitialized.current = false;
        if (editorRef.current) {
            const html = graphic.titleHtml || graphic.title?.replace(/\n/g, '<br>') || '';
            editorRef.current.innerHTML = html;
            isInitialized.current = true;
        }
    }, [graphic.id]);

    const saveContent = useCallback(() => {
        if (!editorRef.current) return;
        // Atomic batch update — both fields in one call to avoid race
        onChange({
            titleHtml: editorRef.current.innerHTML,
            title: editorRef.current.innerText,
        });
    }, [onChange]);

    // execCommand wrapper — focuses editor, runs command, saves after DOM update
    const exec = useCallback((cmd: string, val?: string) => {
        editorRef.current?.focus();
        document.execCommand(cmd, false, val);
        // Schedule save on next tick so the DOM has updated
        setTimeout(() => saveContent(), 0);
    }, [saveContent]);

    // Apply font-size by wrapping selection in a span
    const applyFontSize = useCallback((size: number) => {
        editorRef.current?.focus();
        // Use fontSize command (1-7) then fix up generated <font> tags
        document.execCommand('fontSize', false, '7');
        const el = editorRef.current;
        if (el) {
            const fonts = el.querySelectorAll('font[size="7"]');
            fonts.forEach(font => {
                const span = document.createElement('span');
                span.style.fontSize = size + 'px';
                span.innerHTML = font.innerHTML;
                font.replaceWith(span);
            });
        }
        setCurrentFontSize(size);
        setTimeout(() => saveContent(), 0);
    }, [saveContent]);

    const applyFontFamily = useCallback((font: string) => {
        exec('fontName', font);
        setCurrentFont(font);
    }, [exec]);

    const applyColor = useCallback((color: string) => {
        exec('foreColor', color);
        setCurrentColor(color);
    }, [exec]);

    // Detect current selection formatting
    const updateToolbarState = useCallback(() => {
        const font = document.queryCommandValue('fontName');
        const color = document.queryCommandValue('foreColor');
        if (font) setCurrentFont(font.replace(/["']/g, ''));
        if (color) {
            // Convert rgb to hex
            if (color.startsWith('rgb')) {
                const m = color.match(/\d+/g);
                if (m) setCurrentColor('#' + m.map(c => parseInt(c).toString(16).padStart(2, '0')).join(''));
            } else {
                setCurrentColor(color);
            }
        }
    }, []);

    // Handle keyboard shortcuts (Ctrl+B/I/U) — save content after browser applies formatting
    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && ['b', 'i', 'u'].includes(e.key.toLowerCase())) {
            // Let the browser handle the shortcut natively, then save
            setTimeout(() => saveContent(), 10);
        }
    }, [saveContent]);

    const ToolbarBtn: React.FC<{ onAction: () => void; active?: boolean; title: string; children: React.ReactNode }> =
        ({ onAction, active, title, children }) => (
            <button
                onMouseDown={(e) => { e.preventDefault(); onAction(); }}
                title={title}
                className={`px-2 h-7 text-xs font-bold rounded transition-colors ${active ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }`}
            >
                {children}
            </button>
        );

    return (
        <div className="mb-4">
            <label className="block text-[10px] text-gray-500 uppercase font-semibold mb-1">Tytuł</label>
            {/* Toolbar — MS Word style */}
            <div className="bg-gray-800 rounded-t border border-gray-700 border-b-0 p-1.5 flex flex-wrap items-center gap-1">
                {/* Font Family */}
                <select
                    value={currentFont}
                    onMouseDown={(e) => e.stopPropagation()}
                    onChange={(e) => applyFontFamily(e.target.value)}
                    className="bg-gray-700 rounded text-xs px-1.5 h-7 text-white border-none focus:outline-none cursor-pointer"
                    title="Czcionka"
                >
                    {FONT_OPTIONS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                </select>

                {/* Font Size */}
                <select
                    value={currentFontSize}
                    onMouseDown={(e) => e.stopPropagation()}
                    onChange={(e) => applyFontSize(parseInt(e.target.value))}
                    className="bg-gray-700 rounded text-xs px-1 h-7 text-white border-none focus:outline-none cursor-pointer w-14"
                    title="Rozmiar (px)"
                >
                    {FONT_SIZES.map(s => <option key={s} value={s}>{s}px</option>)}
                </select>

                <div className="w-px h-5 bg-gray-600" />

                {/* Bold / Italic / Underline */}
                <ToolbarBtn onAction={() => exec('bold')} active={document.queryCommandState?.('bold')} title="Pogrubienie (Ctrl+B)">
                    <Bold size={14} />
                </ToolbarBtn>
                <ToolbarBtn onAction={() => exec('italic')} active={document.queryCommandState?.('italic')} title="Kursywa (Ctrl+I)">
                    <Italic size={14} />
                </ToolbarBtn>
                <ToolbarBtn onAction={() => exec('underline')} active={document.queryCommandState?.('underline')} title="Podkreślenie (Ctrl+U)">
                    <Underline size={14} />
                </ToolbarBtn>

                <div className="w-px h-5 bg-gray-600" />

                {/* Text Color */}
                <div className="flex items-center gap-1" title="Kolor tekstu">
                    <input
                        type="color"
                        value={currentColor}
                        onMouseDown={(e) => e.stopPropagation()}
                        onChange={(e) => applyColor(e.target.value)}
                        className="h-7 w-7 rounded cursor-pointer border border-gray-600 p-0 bg-transparent"
                    />
                </div>
            </div>

            {/* Editable Area */}
            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={saveContent}
                onBlur={saveContent}
                onKeyDown={handleKeyDown}
                onSelect={updateToolbarState}
                onKeyUp={updateToolbarState}
                onMouseUp={updateToolbarState}
                className="w-full min-h-[80px] rounded-b border border-gray-700 border-t-0 p-3 text-white focus:outline-none focus:border-blue-500"
                style={{
                    backgroundColor: (graphic.style?.background?.color || '#1e3a8a') + '30',
                    fontFamily: graphic.style?.typography?.fontFamily || 'Roboto Condensed',
                    fontSize: (graphic.style?.typography?.fontSize || 48) * 0.35 + 'px',
                    fontWeight: graphic.style?.typography?.fontWeight || '800',
                    textTransform: (graphic.style?.typography?.textTransform || 'uppercase') as any,
                    lineHeight: '1.4',
                    letterSpacing: '-0.3px',
                    wordBreak: 'break-word',
                }}
            />
        </div>
    );
};

interface SubtitleEditorProps {
    showSubtitle: boolean;
    onShowSubtitleChange: (val: boolean) => void;
    subtitle: string;
    onSubtitleChange: (val: string) => void;
    fontFamily: string;
    onFontFamilyChange: (val: string) => void;
    fontSize: number;
    onFontSizeChange: (val: number) => void;
    color: string;
    onColorChange: (val: string) => void;
}

const SubtitleEditor: React.FC<SubtitleEditorProps> = ({
    showSubtitle, onShowSubtitleChange,
    subtitle, onSubtitleChange,
    fontFamily, onFontFamilyChange,
    fontSize, onFontSizeChange,
    color, onColorChange,
}) => (
    <div className="space-y-0 mb-2 pt-3 border-t border-gray-800">
        <div className="flex justify-between items-center mb-1">
            <label className="block text-[10px] text-gray-500 uppercase font-semibold">Podtytuł</label>
            <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                    type="checkbox"
                    checked={showSubtitle}
                    onChange={(e) => onShowSubtitleChange(e.target.checked)}
                    className="w-3 h-3 rounded bg-gray-700 border-gray-600 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-[9px] text-gray-400 uppercase font-bold">Pokaż</span>
            </label>
        </div>
        {showSubtitle && (
            <>
                {/* Mini Toolbar */}
                <div className="flex gap-1 bg-gray-800/80 rounded-t border border-gray-700 border-b-0 p-1 items-center">
                    <select
                        value={fontFamily}
                        onChange={(e) => onFontFamilyChange(e.target.value)}
                        className="flex-1 bg-gray-700 border-none rounded text-[10px] px-1 h-6 text-white focus:outline-none cursor-pointer"
                    >
                        {FONT_OPTIONS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                    </select>
                    <input
                        type="number"
                        value={fontSize}
                        onChange={(e) => onFontSizeChange(parseInt(e.target.value) || 12)}
                        className="w-12 bg-gray-700 border-none rounded text-[10px] px-1 h-6 text-white text-center focus:outline-none"
                        min={8} max={100}
                    />
                    <div className="w-px h-5 bg-gray-600" />
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => onColorChange(e.target.value)}
                        className="h-6 w-6 rounded cursor-pointer border border-gray-600 p-0 bg-transparent"
                    />
                </div>
                <textarea
                    value={subtitle}
                    onChange={(e) => onSubtitleChange(e.target.value)}
                    rows={2}
                    className="w-full rounded-b border border-gray-700 border-t-0 p-2 text-sm focus:border-blue-500 focus:outline-none resize-y"
                    style={{
                        fontFamily: fontFamily,
                        fontSize: Math.min(fontSize * 0.5, 18) + 'px',
                        color: color,
                        backgroundColor: 'rgba(0,0,0,0.3)',
                        lineHeight: '1.3',
                    }}
                />
            </>
        )}
    </div>
);
