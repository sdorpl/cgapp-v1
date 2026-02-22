import React, { createContext, useContext, useState, useEffect } from 'react';
import type { VinciFlowTemplate } from '../types/TemplateTypes';
import { validateTemplate } from '../utils/TemplateUtils';

interface TemplateContextType {
    templates: VinciFlowTemplate[];
    addTemplate: (template: VinciFlowTemplate) => void;
    updateTemplate: (id: string, updates: Partial<VinciFlowTemplate>) => void;
    deleteTemplate: (id: string) => void;
    getTemplate: (id: string) => VinciFlowTemplate | undefined;
    importTemplates: (json: string) => void;
    resetTemplates: () => void;
}

const TemplateContext = createContext<TemplateContextType | undefined>(undefined);

export const TemplateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [templates, setTemplates] = useState<VinciFlowTemplate[]>([]);

    const fetchTemplates = async () => {
        try {
            const res = await fetch('http://localhost:3001/templates');
            const data = await res.json();
            setTemplates(data);
        } catch (e) {
            console.error("Failed to fetch templates", e);
        }
    };

    // Load from API on mount
    useEffect(() => {
        fetchTemplates();
    }, []);

    const addTemplate = async (template: VinciFlowTemplate) => {
        try {
            const res = await fetch('http://localhost:3001/templates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(template)
            });
            if (res.ok) {
                const newTemplate = await res.json();
                setTemplates(prev => [...prev, newTemplate]);
            }
        } catch (e) {
            console.error("Failed to add template", e);
        }
    };

    const updateTemplate = async (id: string, updates: Partial<VinciFlowTemplate>) => {
        try {
            const res = await fetch(`http://localhost:3001/templates/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            });
            if (res.ok) {
                const updated = await res.json();
                setTemplates(prev => prev.map(t => t.id === id ? updated : t));
            }
        } catch (e) {
            console.error("Failed to update template", e);
        }
    };

    const deleteTemplate = async (id: string) => {
        try {
            const res = await fetch(`http://localhost:3001/templates/${id}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                setTemplates(prev => prev.filter(t => t.id !== id));
            }
        } catch (e) {
            console.error("Failed to delete template", e);
        }
    };

    const getTemplate = (id: string) => templates.find(t => t.id === id);

    const importTemplates = async (json: string) => {
        try {
            const parsed = JSON.parse(json);
            let candidates: VinciFlowTemplate[] = [];
            if (Array.isArray(parsed)) {
                candidates = parsed;
            } else if (typeof parsed === 'object' && parsed !== null) {
                if (parsed.items && Array.isArray(parsed.items)) {
                    candidates = parsed.items;
                } else {
                    candidates = [parsed];
                }
            }

            if (candidates.length > 0) {
                const validTemplates = candidates.filter(t => {
                    const validation = validateTemplate(t);
                    return validation.valid;
                }).map(t => ({
                    ...t,
                    id: t.id || crypto.randomUUID(),
                    version: t.version || 1
                } as VinciFlowTemplate));

                if (validTemplates.length > 0) {
                    // Import one by one or Promise.all. Json-server doesn't support bulk insert elegantly.
                    await Promise.all(validTemplates.map(t =>
                        fetch('http://localhost:3001/templates', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(t)
                        })
                    ));
                    fetchTemplates(); // Refresh all
                    alert(`Imported ${validTemplates.length} templates.`);
                } else {
                    alert("No valid templates found.");
                }
            }
        } catch (e) {
            console.error("Import failed", e);
            alert("Failed to import: Invalid JSON");
        }
    };

    const resetTemplates = async () => {
        if (confirm("Are you sure you want to reset templates? This will clear current templates.")) {
            // For json-server, we might need a custom route or manual clear. 
            // Implementation: Delete all current, then re-seed? Or just warn user.
            // For safe implementation in this scope, let's just warn it's not fully supported or clear local view.
            // Better: fetch initial from a backup if exists, or just clear.
            // Let's iterate and delete for now (slow but safe).
            for (const t of templates) {
                await deleteTemplate(t.id);
            }
            alert("Templates cleared.");
        }
    };

    return (
        <TemplateContext.Provider value={{ templates, addTemplate, updateTemplate, deleteTemplate, getTemplate, importTemplates, resetTemplates }}>
            {children}
        </TemplateContext.Provider>
    );
};

export const useTemplates = () => {
    const context = useContext(TemplateContext);
    if (!context) {
        throw new Error('useTemplates must be used within a TemplateProvider');
    }
    return context;
};
