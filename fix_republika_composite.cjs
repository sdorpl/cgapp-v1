const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'src', 'data', 'db.json');
const rawData = fs.readFileSync(dbPath, 'utf-8');
const data = JSON.parse(rawData);

const composite = data.templates.find(t => t.id === 'republika-composite');
if (composite) {
    composite.js_template = `(() => {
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
        const delay = "{{ANIMATION_DELAY}}" || 0;
        const el = root.querySelector('[class*="container"], [class*="plate"], [class*="box"], [class*="bar"], [class*="panel"]') || root.children[0];
        if(el) el.style.transitionDelay = \`\${delay}s\`;
        if(container) {
            container.style.transition = 'all {{ANIMATION_DURATION}}s {{ANIMATION_EASE}}';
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
            container.style.transition = 'all {{ANIMATION_OUT_DURATION}}s {{ANIMATION_OUT_EASE}}';
            container.style.opacity = '0';
            container.style.transform = "{{ANIMATION_OUT_TRANSFORM}}";
        }
        clearInterval(timer);
    };
})();`;
}

fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
console.log('Fixed republika-composite js_template');
