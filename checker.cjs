const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
    const browser = await chromium.launch({ headless: true });

    const context = await browser.newContext();
    const adminPage = await context.newPage();

    const logs = [];
    adminPage.on('console', msg => logs.push('ADMIN LOG: ' + msg.text()));
    adminPage.on('pageerror', err => logs.push('ADMIN ERROR: ' + err.message));

    console.log("Navigating...");
    await adminPage.goto('http://localhost:5173/');

    await adminPage.waitForLoadState('networkidle');
    await adminPage.waitForTimeout(2000); // give output page time to poll and render

    console.log("Dumping logs:");
    console.log(logs.join('\n'));

    const html = await adminPage.content();
    console.log("HTML Start:");
    console.log(html.substring(0, 1000));

    await browser.close();
})();
