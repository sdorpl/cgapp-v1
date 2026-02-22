

export type GraphicType =
    | 'LOWER_THIRD'
    | 'TICKER'
    | 'MESSAGE'
    | 'TIMER'
    | 'IMAGE'
    | 'CLOCK'
    | 'clock'
    | 'liveBug'
    | 'LIVE_BUG'
    | 'lowerThird'
    | 'ticker'
    | 'cityBar';

export interface GraphicLayout {
    x?: number;
    y?: number;
    scale?: number;
    rotation?: number;
    width?: number;
    height?: number;
}



export interface TypographyStyle {
    fontFamily: string;
    fontSize: number;
    fontWeight: string | number;
    color: string;
    letterSpacing?: number;
    lineHeight?: number;
    textAlign?: 'left' | 'center' | 'right';
    textTransform?: string;
    subtitleFontSize?: number;
    subtitleColor?: string;
}

export interface BackgroundStyle {
    color: string;
    opacity: number;
    gradient?: {
        enabled: boolean;
        startColor: string;
        endColor: string;
        angle: number;
    };
    borderRadius?: number;
    borderColor?: string;
    borderWidth?: number;
    shadow?: {
        enabled: boolean;
        color: string;
        blur: number;
        offsetX: number;
        offsetY: number;
    };
    subtitleBackgroundColor?: string; // Specific for Lower Thirds
}

export interface GraphicStyle {
    background: {
        type?: 'solid' | 'gradient';
        color: string;
        color2?: string;
        gradientAngle?: number;
        gradient?: string; // e.g. "linear-gradient(90deg, #..., #...)"
        subtitleBackgroundColor?: string;
        subtitleBackgroundType?: 'solid' | 'gradient';
        subtitleGradient?: string;
    };
    typography: TypographyStyle;
    subtitleTypography?: TypographyStyle;
    box?: BoxStyle;
    animation?: AnimationSettings;
    accentColor?: string; // Global accent
    dimensions?: { width?: number; height?: number; autoWidth: boolean };
}

export interface BoxStyle {
    borderRadius?: number;
    shadow?: boolean;
    shadowOffsetX?: number;
    shadowOffsetY?: number;
    shadowBlur?: number;
    shadowColor?: string;
}

export interface AnimationSettings {
    duration?: number;
    ease?: string;
}

export interface AnimationBase {
    type: 'none' | 'slide' | 'fade' | 'zoom' | 'flip' | 'wipe';
    direction?: 'left' | 'right' | 'top' | 'bottom';
    duration: number;
    delay: number;
    ease?: string;
}

export interface GraphicAnimation {
    in: AnimationBase;
    out: AnimationBase;
}

export interface GraphicBase {
    id: string;
    type: GraphicType;
    visible: boolean;
    name: string;
    style?: GraphicStyle;
    layout?: GraphicLayout;
    animation?: GraphicAnimation;
    order?: number;
}

export interface TitleLine {
    text: string;
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: string;
    color?: string;
    textTransform?: string;
}

export interface LowerThirdGraphic extends GraphicBase {
    type: 'LOWER_THIRD';
    title: string;
    titleLines?: TitleLine[];
    titleHtml?: string;
    subtitle: string;
    variant?: 'standard' | 'modern' | 'breaking' | 'minimal' | 'custom' | 'republic' | 'republic_intro';
    templateId?: string;
    introText?: string;
    showIntro?: boolean;
    showSubtitle?: boolean;
    accentColor?: string;
}

export interface TickerGraphic extends GraphicBase {
    type: 'TICKER';
    items: string[];
    speed: number;
    variant?: 'standard' | 'modern' | 'breaking' | 'minimal' | 'custom' | 'republic' | 'republic_intro';
    position?: 'bottom' | 'top';
}

export interface MessageGraphic extends GraphicBase {
    type: 'MESSAGE';
    title: string;
    message: string;
    theme?: 'info' | 'warning' | 'alert' | 'success';
}

export interface TimerGraphic extends GraphicBase {
    type: 'TIMER';
    durationSeconds: number;
    mode: 'countdown' | 'countup';
    isRunning: boolean;
}

export interface ImageGraphic extends GraphicBase {
    type: 'IMAGE';
    url: string;
    position?: 'fullscreen' | 'pip';
}

export interface ClockGraphic extends GraphicBase {
    type: 'CLOCK' | 'clock';
    timezone?: string;
    format?: string;
    style?: any;
}

export interface LiveBugGraphic extends GraphicBase {
    type: 'liveBug' | 'LIVE_BUG';
    active: boolean;
}

export interface LowerThirdLegacy extends GraphicBase {
    type: 'lowerThird';
    title?: string;
    subtitle?: string;
    data?: {
        title?: string;
        subtitle?: string;
    };
}

export interface TickerLegacy extends GraphicBase {
    type: 'ticker';
    items?: string[];
    data?: {
        items?: string[];
    };
}

export interface CityBarLegacy extends GraphicBase {
    type: 'cityBar';
    city?: string;
    data?: {
        city?: string;
    };
}

export type Graphic =
    | LowerThirdGraphic
    | TickerGraphic
    | MessageGraphic
    | TimerGraphic
    | ImageGraphic
    | ClockGraphic
    | LiveBugGraphic
    | LowerThirdLegacy
    | TickerLegacy
    | CityBarLegacy;

export type AppSettings = {
    resolution: {
        width: number;
        height: number;
    };
};

export type Graphicinstance = Graphic;

export type GraphicsState = {
    graphics: Graphic[];
    settings: AppSettings;
};

export type GraphicsAction =
    | { type: 'ADD_GRAPHIC'; payload: Graphic }
    | { type: 'UPDATE_GRAPHIC'; payload: Graphic }
    | { type: 'REMOVE_GRAPHIC'; payload: string }
    | { type: 'SET_VISIBLE'; payload: { id: string; visible: boolean } }
    | { type: 'UPDATE_SETTINGS'; payload: Partial<AppSettings> }
    | { type: 'REORDER_GRAPHICS'; payload: string[] }
    | { type: 'SYNC_STATE'; payload: GraphicsState };
