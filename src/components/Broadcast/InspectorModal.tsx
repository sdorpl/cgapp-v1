import React from 'react';
import { Settings, X } from 'lucide-react';
import { InspectorPanel } from './InspectorPanel';
import type { Graphic } from '../../types/GraphicTypes';

interface InspectorModalProps {
    isOpen: boolean;
    onClose: () => void;
    graphic: Graphic | null;
    onChange: (updatedGraphic: Graphic) => void;
    onSave: () => void;
}

export const InspectorModal: React.FC<InspectorModalProps> = ({ isOpen, onClose, graphic, onChange, onSave }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-gray-900 border border-gray-700 rounded-lg shadow-2xl w-full max-w-2xl h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-850 shrink-0">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <Settings className="text-blue-500" size={20} />
                        Edycja Grafiki
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Content - Reusing InspectorPanel but allowing it to fill space */}
                <div className="flex-1 overflow-hidden relative">
                    {/* We pass className to override the fixed width if InspectorPanel supports it, 
                         or we rely on InspectorPanel updates to remove w-80 */}
                    <div className="h-full w-full">
                        <InspectorPanel
                            graphic={graphic}
                            onChange={onChange}
                            onSave={() => {
                                onSave();
                                onClose();
                            }}
                            isModal={true} // Hint to component to behave fluidly
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};
