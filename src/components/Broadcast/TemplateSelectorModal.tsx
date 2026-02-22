import React, { useState } from 'react';
import { useTemplates } from '../../context/TemplateContext';
import { VinciFlowTemplate } from '../../types/TemplateTypes';
import { X, Search, LayoutTemplate } from 'lucide-react';

interface TemplateSelectorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (template: VinciFlowTemplate) => void;
}

export const TemplateSelectorModal: React.FC<TemplateSelectorModalProps> = ({ isOpen, onClose, onSelect }) => {
    const { templates } = useTemplates();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState<string>('ALL');

    if (!isOpen) return null;

    const filteredTemplates = templates.filter(t => {
        const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = selectedType === 'ALL'
            || t.type === selectedType
            || (selectedType === 'OTHER' && !['LOWER_THIRD', 'TICKER', 'CLOCK'].includes(t.type));
        return matchesSearch && matchesType;
    });

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-gray-900 border border-gray-700 rounded-lg shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden">
                {/* Header */}
                <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-850">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <LayoutTemplate className="text-blue-500" />
                        Wybierz Szablon Grafiki
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Filters */}
                <div className="p-4 bg-gray-900 border-b border-gray-800 flex gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                        <input
                            type="text"
                            placeholder="Szukaj szablonu..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-gray-800 border border-gray-700 rounded pl-10 pr-4 py-2 text-white focus:border-blue-500 focus:outline-none"
                        />
                    </div>
                    <select
                        value={selectedType}
                        onChange={(e) => setSelectedType(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded px-4 py-2 text-white focus:border-blue-500 focus:outline-none"
                    >
                        <option value="ALL">Wszystkie Typy</option>
                        <option value="LOWER_THIRD">Belki (Lower Thirds)</option>
                        <option value="TICKER">Paski (Tickers)</option>
                        <option value="CLOCK">Zegary (Clocks)</option>
                        <option value="IMAGE">Logo / Obrazki</option>
                        <option value="OTHER">Inne</option>
                    </select>
                </div>

                {/* Grid */}
                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                    {filteredTemplates.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500">
                            <p className="mb-2">Nie znaleziono szablonów</p>
                            <span className="text-xs">Upewnij się, że stworzyłeś szablony w Edytorze.</span>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredTemplates.map(template => (
                                <div
                                    key={template.id}
                                    onClick={() => onSelect(template)}
                                    className="bg-gray-800 border border-gray-700 hover:border-blue-500 rounded-lg p-4 cursor-pointer transition-all hover:shadow-lg hover:shadow-blue-900/20 group relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 p-2 opacity-50 group-hover:opacity-100">
                                        <div className="bg-gray-900 text-[10px] font-mono px-2 py-0.5 rounded text-gray-400 border border-gray-700">
                                            {template.type}
                                        </div>
                                    </div>

                                    <h3 className="font-bold text-white text-lg mb-1 pr-12">{template.name}</h3>
                                    <div className="text-xs text-gray-400 mb-4 line-clamp-2">
                                        ID: {template.id} • v{template.version}
                                    </div>

                                    {/* Mini Preview Visualization (Abstract) */}
                                    <div className="h-24 bg-gray-900 rounded border border-gray-800 relative overflow-hidden flex items-center justify-center">
                                        {/* Simple CSS preview if possible, or placeholder */}
                                        <div
                                            className="w-3/4 h-8 bg-blue-600 rounded opacity-80"
                                            style={{ background: template.defaultFields.primaryColor || '#2563eb' }}
                                        ></div>
                                        <div
                                            className="absolute bottom-2 left-4 w-1/2 h-2 bg-yellow-400 rounded"
                                            style={{ background: template.defaultFields.secondaryColor || '#facc15' }}
                                        ></div>
                                    </div>

                                    <div className="mt-4 flex justify-between items-center">
                                        <span className="text-xs text-gray-500">VinciFlow Template</span>
                                        <button className="text-xs bg-blue-600/20 text-blue-400 px-3 py-1 rounded border border-blue-600/30 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                            Wybierz
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
