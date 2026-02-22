const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'src', 'data', 'db.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

const compositeJs = `(() => {
    const root = document.getElementById("{{ID}}");
    const container = root.querySelector('.rep-container');
    const clockEl = root.querySelector('.rep-clock');
    const tickerTrack = root.querySelector('.ticker-track');
    let timer;
    const updateTime = () => {
        const now = new Date();
        const h = String(now.getHours());
        const m = String(now.getMinutes()).padStart(2, '0');
        if(clockEl) clockEl.textContent = \`\${h}:\${m}\`;
    };
    root.__slt_show = () => {
        const delay = parseFloat("{{ANIMATION_DELAY}}") || 0;
        const el = root.querySelector('[class*="container"], [class*="plate"], [class*="box"], [class*="bar"], [class*="panel"]') || root.children[0];
        if(el) el.style.transitionDelay = \`\${delay}s\`;
        if(container) {
            container.style.opacity = '1';
            container.style.transform = "{{ANIMATION_IDENTITY}}";
        }
        updateTime();
        timer = setInterval(updateTime, 1000);
        if (tickerTrack) {
            setTimeout(() => {
                const trackWidth = tickerTrack.scrollWidth || 0;
                const speedPxPerSec = parseFloat("{{TICKER_SPEED}}") || parseFloat("{{speed}}") || 50;
                if (speedPxPerSec > 0 && trackWidth > 0) {
                    const durationInSeconds = trackWidth / speedPxPerSec;
                    tickerTrack.style.animation = 'none';
                    void tickerTrack.offsetWidth;
                    tickerTrack.style.animation = \`rep-scroll \${durationInSeconds}s linear infinite\`;
                }
            }, 100);
        }
    };
    root.__slt_hide = () => {
        const el = root.querySelector('[class*="container"], [class*="plate"], [class*="box"], [class*="bar"], [class*="panel"]') || root.children[0];
        if(el) el.style.transitionDelay = '0s';
        if(container) {
            container.style.opacity = '0';
            container.style.transform = "{{ANIMATION_OUT_TRANSFORM}}";
        }
        clearInterval(timer);
    };
})();`;

const lowerThirdJs = `(() => {
    const root = document.getElementById("{{ID}}");
    const container = root.querySelector('.rep-top-bar');
    root.__slt_show = () => {
        const delay = parseFloat("{{ANIMATION_DELAY}}") || 0;
        const el = root.querySelector('[class*="container"], [class*="plate"], [class*="box"], [class*="bar"], [class*="panel"]') || root.children[0];
        if(el) el.style.transitionDelay = \`\${delay}s\`;
        if(container) {
            container.style.opacity = '1';
            container.style.transform = "{{ANIMATION_IDENTITY}}";
        }
    };
    root.__slt_hide = () => {
        const el = root.querySelector('[class*="container"], [class*="plate"], [class*="box"], [class*="bar"], [class*="panel"]') || root.children[0];
        if(el) el.style.transitionDelay = '0s';
        if(container) {
            container.style.opacity = '0';
            container.style.transform = "{{ANIMATION_OUT_TRANSFORM}}";
        }
    };
})();`;

const tickerJs = `(() => {
    const root = document.getElementById("{{ID}}");
    const container = root.querySelector('.rep-bottom-bar');
    const tickerTrack = root.querySelector('.ticker-track');
    
    root.__slt_show = () => {
        const delay = parseFloat("{{ANIMATION_DELAY}}") || 0;
        const el = root.querySelector('[class*="container"], [class*="plate"], [class*="box"], [class*="bar"], [class*="panel"]') || root.children[0];
        if(el) el.style.transitionDelay = \`\${delay}s\`;
        if(container) {
            container.style.opacity = '1';
            container.style.transform = "{{ANIMATION_IDENTITY}}";
        }
        
        if (tickerTrack) {
            setTimeout(() => {
                const trackWidth = tickerTrack.scrollWidth || 0;
                const speedPxPerSec = parseFloat("{{TICKER_SPEED}}") || parseFloat("{{speed}}") || 50;
                if (speedPxPerSec > 0 && trackWidth > 0) {
                    const durationInSeconds = trackWidth / speedPxPerSec;
                    tickerTrack.style.animation = 'none';
                    void tickerTrack.offsetWidth;
                    tickerTrack.style.animation = \`rep-scroll \${durationInSeconds}s linear infinite\`;
                }
            }, 100);
        }
    };
    
    root.__slt_hide = () => {
        const el = root.querySelector('[class*="container"], [class*="plate"], [class*="box"], [class*="bar"], [class*="panel"]') || root.children[0];
        if(el) el.style.transitionDelay = '0s';
        if(container) {
            container.style.opacity = '0';
            container.style.transform = "{{ANIMATION_OUT_TRANSFORM}}";
        }
    };
})();`;

const clockJs = `(() => {
    const root = document.getElementById("{{ID}}");
    const container = root.querySelector('.rep-left-panel');
    const clockEl = root.querySelector('.rep-clock');

    let timer;
    const updateTime = () => {
        const now = new Date();
        const h = String(now.getHours());
        const m = String(now.getMinutes()).padStart(2, '0');
        if(clockEl) clockEl.textContent = \`\${h}:\${m}\`;
    };

    root.__slt_show = () => {
        const delay = parseFloat("{{ANIMATION_DELAY}}") || 0;
        const el = root.querySelector('[class*="container"], [class*="plate"], [class*="box"], [class*="bar"], [class*="panel"]') || root.children[0];
        if(el) el.style.transitionDelay = \`\${delay}s\`;
        if(container) {
            container.style.opacity = '1';
            container.style.transform = "{{ANIMATION_IDENTITY}}";
        }
        updateTime();
        timer = setInterval(updateTime, 1000);
    };

    root.__slt_hide = () => {
        const el = root.querySelector('[class*="container"], [class*="plate"], [class*="box"], [class*="bar"], [class*="panel"]') || root.children[0];
        if(el) el.style.transitionDelay = '0s';
        if(container) {
            container.style.opacity = '0';
            container.style.transform = "{{ANIMATION_OUT_TRANSFORM}}";
        }
        clearInterval(timer);
    };
})();`;

const logoJs = `(() => {
    const root = document.getElementById("{{ID}}");
    const container = root.querySelector('.rep-logo-box');
    
    root.__slt_show = () => {
        const delay = parseFloat("{{ANIMATION_DELAY}}") || 0;
        const el = root.querySelector('[class*="container"], [class*="plate"], [class*="box"], [class*="bar"], [class*="panel"]') || root.children[0];
        if(el) el.style.transitionDelay = \`\${delay}s\`;
        if(container) {
            container.style.opacity = '1';
            container.style.transform = "{{ANIMATION_IDENTITY}}";
        }
    };
    
    root.__slt_hide = () => {
        const el = root.querySelector('[class*="container"], [class*="plate"], [class*="box"], [class*="bar"], [class*="panel"]') || root.children[0];
        if(el) el.style.transitionDelay = '0s';
        if(container) {
            container.style.opacity = '0';
            container.style.transform = "{{ANIMATION_OUT_TRANSFORM}}";
        }
    };
})();`;

db.templates.forEach(t => {
    if (t.id === 'republika-composite') t.js_template = compositeJs;
    else if (t.id === 'republika-lower-third') t.js_template = lowerThirdJs;
    else if (t.id === 'republika-ticker') t.js_template = tickerJs;
    else if (t.id === 'republika-clock') t.js_template = clockJs;
    else if (t.id === 'republika-logo') t.js_template = logoJs;
});

fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
console.log('Fixed js_templates for republika templates in db.json');
