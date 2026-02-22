const puppeteer = require('puppeteer');

(async () => {
    try {
        console.log("Launching browser...");
        const browser = await puppeteer.launch({
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1920,1080'],
            defaultViewport: { width: 1920, height: 1080 }
        });
        const page = await browser.newPage();

        console.log("Navigating to dashboard...");
        await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });

        // Find play buttons for specific graphics
        console.log("Finding graphics to play...");
        await page.evaluate(() => {
            const items = document.querySelectorAll('.flex.items-center.justify-between.p-3');
            items.forEach(item => {
                const name = item.querySelector('.font-bold')?.textContent;
                if (name && (name.includes('Live/Miasto') || name.includes('zegarek'))) {
                    const playBtn = item.querySelector('button.text-green-500, button.text-green-400');
                    if (playBtn) playBtn.click();
                }
            });
        });

        // Wait for animations
        await new Promise(resolve => setTimeout(resolve, 3000));

        console.log("Navigating to output...");
        const outputPage = await browser.newPage();
        await outputPage.goto('http://localhost:5173/output', { waitUntil: 'networkidle0' });

        // Wait for connection to load graphics
        await new Promise(resolve => setTimeout(resolve, 3000));

        const screenshotPath = '/home/maciej/.gemini/antigravity/brain/e30e9387-dca5-4baf-bd0a-cdb26e2f981d/republika_inspection.png';
        await outputPage.screenshot({ path: screenshotPath, fullPage: true });

        console.log("Screenshot saved to", screenshotPath);
        await browser.close();
    } catch (e) {
        console.error("Error:", e);
    }
})();
