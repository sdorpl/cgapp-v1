const { chromium } = require('playwright');
(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto('http://localhost:5173/output');
    await page.waitForTimeout(2000);

    // Evaluate and dump
    const data = await page.evaluate(() => {
        const containers = Array.from(document.querySelectorAll('.rep-top-bar, .rep-bottom-bar')).map(el => {
            const parent = el.parentElement?.parentElement;
            return {
                class: el.className,
                computedWidth: getComputedStyle(el).width,
                parentComputedWidth: parent ? getComputedStyle(parent).width : 'none',
                vWidthVar: parent ? parent.style.getPropertyValue('--v-width') : 'none'
            };
        });
        return { containers };
    });

    console.log(JSON.stringify(data, null, 2));
    await browser.close();
})();
