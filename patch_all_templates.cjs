const http = require('http');

const patchTemplate = (id, js_template) => {
    return new Promise((resolve, reject) => {
        const req = http.request({
            hostname: 'localhost',
            port: 3001,
            path: \`/templates/\${id}\`,
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            }
        }, res => {
            let data = '';
            res.on('data', d => data += d);
            res.on('end', () => resolve(data));
        });
        req.on('error', reject);
        req.write(JSON.stringify({ js_template }));
        req.end();
    });
}

const js_template_composite = \`(() => {
    const root = document.getElementById("{{ID}}");
    const container = root.querySelector('.rep-container');
    const clockEl = root.querySelector('.rep-clock');
    const tickerTrack = root.querySelector('.ticker-track');
    let timer;
    const updateTime = () => {
        const now = new Date();
        const h = String(now.getHours());
        const m = String(now.getMinutes()).padStart(2, '0');
        if(clockEl) clockEl.textContent = \\\`\\\${h}:\\\${m}\\\`;
    };
    root.__slt_show = () => {
        const delay = parseFloat("{{ANIMATION_DELAY}}") || 0;
        const el = root.querySelector('[class*="container"], [class*="plate"], [class*="box"], [class*="bar"], [class*="panel"]') || root.children[0];
        if(el) el.style.transitionDelay = \\\`\\\${delay}s\\\`;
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
                    tickerTrack.style.animation = \\\`rep-scroll \\\${durationInSeconds}s linear infinite\\\`;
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
})();\`;

const js_template_logo = \`(() => {
    const root = document.getElementById("{{ID}}");
    const container = root.querySelector('.rep-logo-box');
    
    root.__slt_show = () => {
        const delay = parseFloat("{{ANIMATION_DELAY}}") || 0;
        const el = root.querySelector('[class*="container"], [class*="plate"], [class*="box"], [class*="bar"], [class*="panel"]') || root.children[0];
        if(el) el.style.transitionDelay = \\\`\\\${delay}s\\\`;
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
})();\`;

async function run() {
    try {
        console.log("Patching republika-composite...");
        await patchTemplate('republika-composite', js_template_composite);
        console.log("Patching republika-logo...");
        await patchTemplate('republika-logo', js_template_logo);
        console.log("Done patching remaining JS templates!");
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
run();
