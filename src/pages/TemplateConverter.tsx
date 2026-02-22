import React, { useState } from 'react';
import { useTemplates } from '../context/TemplateContext';
import type { VinciFlowTemplate } from '../types/TemplateTypes';
import { validateTemplate } from '../utils/TemplateUtils';
import { Copy, ArrowRight, Code, Save, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const TemplateConverter: React.FC = () => {
    const { templates, addTemplate } = useTemplates();
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
    const [generatedCode, setGeneratedCode] = useState<string>('');
    const [saveName, setSaveName] = useState<string>('');
    const [isSaving, setIsSaving] = useState(false);

    const activeTemplate = templates.find(t => t.id === selectedTemplateId);

    const generateCode = (template: VinciFlowTemplate) => {
        const componentName = template.name.replace(/[^a-zA-Z0-9]/g, '') + 'Graphic';
        const defaults = template.defaultFields;

        // This is a simplified generation logic for demonstration
        // In a real scenario, this would parse the HTML/CSS more intelligently
        const code = `import React, { useRef, useEffect, useState } from 'react';
import type { LowerThirdGraphic } from '../types/GraphicTypes';

interface ${componentName}Props {
    data: LowerThirdGraphic;
    visible: boolean;
}

const ${componentName}: React.FC<${componentName}Props> = ({ data, visible }) => {
    // Generated from VinciFlow Template: ${template.name}
    
    // Default Configuration
    const config = {
        primary: data.style?.background?.color || '${defaults.primaryColor || '#0000FF'}',
        secondary: data.accentColor || '${defaults.secondaryColor || '#FFFFFF'}',
        title: data.title || '${defaults.title || 'Title'}',
        subtitle: data.subtitle || '${defaults.subtitle || 'Subtitle'}',
    };

    return (
        <div 
            style={{
                position: 'absolute',
                left: 100,
                bottom: 100,
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(50px)',
                transition: 'all 0.5s ease-out',
                background: config.primary,
                padding: '20px 40px',
                borderLeft: \`10px solid \${config.secondary}\`,
                color: 'white',
                boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
            }}
        >
            <h1 style={{ margin: 0, fontSize: '48px', fontWeight: 800 }}>{config.title}</h1>
            <h2 style={{ margin: '5px 0 0', fontSize: '24px', fontWeight: 500, opacity: 0.9 }}>{config.subtitle}</h2>
        </div>
    );
};

export default ${componentName};
`;
        setGeneratedCode(code);
        setSaveName(template.name + ' (React)');
    };

    const handleSave = () => {
        if (!generatedCode || !activeTemplate) return;

        const templateToSave: VinciFlowTemplate = {
            ...activeTemplate,
            id: crypto.randomUUID(),
            name: saveName,
            implementation_type: 'REACT_CANVAS',
            react_code: generatedCode,
            version: 1,
            css_template: activeTemplate.css_template || '',
            js_template: activeTemplate.js_template || '',
            html_template: activeTemplate.html_template || ''
        };

        const validation = validateTemplate(templateToSave);
        if (!validation.valid) {
            alert(`Validation Error: ${validation.error}`);
            return;
        }

        addTemplate(templateToSave);
        setIsSaving(true);
        setTimeout(() => setIsSaving(false), 2000);
        alert('Template saved to library!');
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8">
            <header className="mb-8 border-b border-gray-700 pb-4 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <Code className="text-blue-500" />
                        Konwerter Szablonów
                    </h1>
                    <p className="text-gray-400 mt-2">
                        Convert legacy VinciFlow (HTML/CSS) templates into React components.
                    </p>
                </div>
                <Link to="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
                    <ArrowLeft size={20} /> Back to Dashboard
                </Link>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-200px)]">
                {/* Left: Input Selection */}
                <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 flex flex-col">
                    <h2 className="text-xl font-semibold mb-4 text-blue-400">1. Select Source Template</h2>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-400 mb-2">Available Templates</label>
                        <select
                            value={selectedTemplateId}
                            onChange={(e) => setSelectedTemplateId(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-600 rounded-md p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="">-- Select a template --</option>
                            {templates.filter(t => t.type === 'LOWER_THIRD').map(t => (
                                <option key={t.id} value={t.id}>{t.name} (v{t.version})</option>
                            ))}
                        </select>
                    </div>

                    {activeTemplate && (
                        <div className="flex-1 overflow-auto bg-gray-900 rounded p-4 font-mono text-xs text-gray-300 border border-gray-700 custom-scrollbar">
                            <div className="mb-4">
                                <strong className="text-green-400 block mb-1">HTML Template:</strong>
                                <pre className="whitespace-pre-wrap text-gray-400">{activeTemplate.html_template}</pre>
                            </div>
                            <div>
                                <strong className="text-purple-400 block mb-1">CSS Template:</strong>
                                <pre className="whitespace-pre-wrap text-gray-400">{activeTemplate.css_template}</pre>
                            </div>
                        </div>
                    )}

                    <div className="mt-6">
                        <button
                            onClick={() => activeTemplate && generateCode(activeTemplate)}
                            disabled={!activeTemplate}
                            className={`w-full py-3 rounded font-bold flex items-center justify-center gap-2 transition-colors ${activeTemplate
                                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                                }`}
                        >
                            Generate Component Code <ArrowRight size={20} />
                        </button>
                    </div>
                </div>

                {/* Right: Output Code */}
                <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 flex flex-col">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-green-400">2. Generated React Code</h2>
                        <div className="flex gap-2">
                            {generatedCode && (
                                <>
                                    <div className="flex items-center gap-2 mr-2">
                                        <input
                                            type="text"
                                            value={saveName}
                                            onChange={(e) => setSaveName(e.target.value)}
                                            className="bg-gray-900 border border-gray-600 rounded px-2 py-1 text-sm text-white"
                                            placeholder="Save Name"
                                        />
                                        <button
                                            onClick={handleSave}
                                            className="flex items-center gap-2 px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-sm text-white transition-colors"
                                        >
                                            <Save size={16} /> {isSaving ? 'Saved!' : 'Save to Templates'}
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => navigator.clipboard.writeText(generatedCode)}
                                        className="flex items-center gap-2 px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm text-white transition-colors"
                                    >
                                        <Copy size={16} /> Copy Code
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="flex-1 relative">
                        <textarea
                            readOnly
                            value={generatedCode}
                            placeholder="// Generated component code will appear here..."
                            className="w-full h-full bg-gray-900 border border-gray-700 rounded-md p-4 font-mono text-sm text-green-300 focus:outline-none resize-none custom-scrollbar"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TemplateConverter;
