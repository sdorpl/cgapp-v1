import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GraphicsProvider } from './context/GraphicsContext';
import { TemplateProvider } from './context/TemplateContext';
import ControlPanelPage from './pages/ControlPanelPage';
import { OutputPage } from './pages/OutputPage';
import TemplateEditorPage from './pages/TemplateEditorPage';
import TemplateConverter from './pages/TemplateConverter';
import './App.css';

function App() {
    return (
        <TemplateProvider>
            <GraphicsProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/" element={<ControlPanelPage />} />
                        <Route path="/output" element={<OutputPage />} />
                        <Route path="/editor" element={<TemplateEditorPage />} />
                        <Route path="/converter" element={<TemplateConverter />} />
                    </Routes>
                </BrowserRouter>
            </GraphicsProvider>
        </TemplateProvider>
    );
}

export default App;
