export interface VinciFlowTemplate {
    id: string;
    name: string;
    type: 'LOWER_THIRD' | 'TICKER' | 'OTHER'; // Expanded types if needed
    html_template: string;
    css_template: string;
    js_template: string;
    react_code?: string; // Store generated React code
    implementation_type?: 'HTML_CSS' | 'REACT_CANVAS'; // Distinguish between legacy and new
    // Default values/schema for fields
    defaultFields: {
        title?: string;
        subtitle?: string;
        primaryColor?: string;
        secondaryColor?: string;
        accentColor?: string;
        titleSize?: number;
        subtitleSize?: number;
        introText?: string; // For breaking news
        titleColor?: string;
        subtitleColor?: string;
        subtitleBackgroundColor?: string;
        items?: string[]; // For ticker lists
    };
    defaultLayout?: {
        x: number;
        y: number;
        scale: number;
        rotation: number;
    };
    defaultStyle?: {
        background?: { color: string; opacity: number };
        border?: { width: number; color: string; radius: number };
        shadow?: { offsetX: number; offsetY: number; blur: number; color: string };
        typography?: { fontFamily: string; fontWeight: string; fontSize: number; color: string };
    };
    version: number;
}
