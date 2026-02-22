import React, { useState } from 'react';
import { useTemplates } from '../context/TemplateContext';
import { Save, Plus, Trash2, Import, ArrowLeft } from 'lucide-react';
import type { VinciFlowTemplate } from '../types/TemplateTypes';
import { Link } from 'react-router-dom';

const TemplateEditorPage: React.FC = () => {
    const { templates, addTemplate, updateTemplate, deleteTemplate, importTemplates } = useTemplates();
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js'>('html');

    const selectedTemplate = templates.find(t => t.id === selectedId);

    const handleCreate = () => {
        const newTemplate: VinciFlowTemplate = {
            id: crypto.randomUUID(),
            name: 'New Template',
            type: 'LOWER_THIRD',
            html_template: '<div class="lt-container">\n  <h1>{{TITLE}}</h1>\n</div>',
            css_template: '#{{ID}} h1 { color: {{PRIMARY_COLOR}}; }',
            js_template: '(() => {\n  const root = document.getElementById("{{ID}}");\n\n  root.__slt_show = () => { root.style.opacity = 1; };\n  root.__slt_hide = () => { root.style.opacity = 0; };\n})();',
            defaultFields: {
                title: 'Sample Title',
                primaryColor: '#ffffff'
            },
            version: 1
        };
        addTemplate(newTemplate);
        setSelectedId(newTemplate.id);
    };

    const handleImport = () => {
        const json = prompt("Paste Template JSON here:");
        if (json) {
            importTemplates(json);
        }
    };

    const updateField = (field: keyof VinciFlowTemplate, value: string) => {
        if (!selectedId) return;
        updateTemplate(selectedId, { [field]: value });
    };

    return (
        <div className="flex h-screen bg-gray-900 text-gray-100 overflow-hidden font-sans">
            {/* Sidebar */}
            <aside className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col">
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h2 className="font-bold">Templates</h2>
                    <div className="flex gap-2">
                        <button onClick={handleCreate} className="p-1 hover:bg-gray-700 rounded text-green-400" title="New"><Plus size={18} /></button>
                        <button onClick={handleImport} className="p-1 hover:bg-gray-700 rounded text-blue-400" title="Import"><Import size={18} /></button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {templates.map(t => (
                        <div
                            key={t.id}
                            onClick={() => setSelectedId(t.id)}
                            className={`p-3 border-b border-gray-700 cursor-pointer hover:bg-gray-750 ${selectedId === t.id ? 'bg-blue-900/40 border-l-4 border-l-blue-500' : ''}`}
                        >
                            <div className="font-medium truncate">{t.name}</div>
                            <div className="text-xs text-gray-500">{t.type}</div>
                        </div>
                    ))}
                </div>
                <div className="p-4 border-t border-gray-700">
                    <Link to="/" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
                        <ArrowLeft size={16} /> Back to Dashboard
                    </Link>
                </div>
            </aside>

            {/* Main Editor */}
            <main className="flex-1 flex flex-col min-w-0">
                {selectedTemplate ? (
                    <>
                        {/* Header */}
                        <div className="h-16 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-6">
                            <input
                                type="text"
                                value={selectedTemplate.name}
                                onChange={(e) => updateField('name', e.target.value)}
                                className="bg-transparent text-xl font-bold focus:outline-none border-b border-transparent focus:border-blue-500"
                            />
                            <div className="flex gap-3">
                                <button onClick={() => deleteTemplate(selectedTemplate.id)} className="flex items-center gap-2 px-3 py-1.5 text-red-400 hover:bg-gray-700 rounded">
                                    <Trash2 size={16} /> Delete
                                </button>
                                <button className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium shadow-lg">
                                    <Save size={16} /> Save
                                </button>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="bg-gray-800 border-b border-gray-700 px-6 flex gap-4">
                            <button onClick={() => setActiveTab('html')} className={`py-3 border-b-2 font-medium text-sm ${activeTab === 'html' ? 'border-orange-500 text-orange-400' : 'border-transparent text-gray-400'}`}>HTML Structure</button>
                            <button onClick={() => setActiveTab('css')} className={`py-3 border-b-2 font-medium text-sm ${activeTab === 'css' ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-400'}`}>CSS Styles</button>
                            <button onClick={() => setActiveTab('js')} className={`py-3 border-b-2 font-medium text-sm ${activeTab === 'js' ? 'border-yellow-500 text-yellow-400' : 'border-transparent text-gray-400'}`}>JS Logic</button>
                        </div>

                        {/* Editor Area */}
                        <div className="flex-1 relative">
                            <textarea
                                className="w-full h-full bg-[#1e1e1e] text-gray-300 font-mono p-4 resize-none focus:outline-none custom-scrollbar"
                                value={activeTab === 'html' ? selectedTemplate.html_template : activeTab === 'css' ? selectedTemplate.css_template : selectedTemplate.js_template}
                                onChange={(e) => updateField(activeTab === 'html' ? 'html_template' : activeTab === 'css' ? 'css_template' : 'js_template', e.target.value)}
                                spellCheck={false}
                            />
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-500">
                        Select a template to edit
                    </div>
                )}
            </main>
        </div>
    );
};

export default TemplateEditorPage;
