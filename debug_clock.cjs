const { chromium } = require('playwright');
(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto('http://localhost:5173/');
    await page.waitForTimeout(2000);
    
    // Evaluate and dump
    const data = await page.evaluate(() => {
        const templates = window.__REACT_DEVTOOLS_GLOBAL_HOOK__ ? 'react connected' : 'no react hook';
        const roots = Array.from(document.querySelectorAll('.lt-root')).map(el => ({
            id: el.id,
            html: el.innerHTML,
            rect: el.getBoundingClientRect(),
            opacity: getComputedStyle(el).opacity,
            display: getComputedStyle(el).display,
            childrenOpacity: Array.from(el.children).map(c => getComputedStyle(c).opacity)
        }));
        return { roots, templates };
    });
    
    console.log(JSON.stringify(data, null, 2));
    await browser.close();
})();
