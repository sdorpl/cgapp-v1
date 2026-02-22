const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
    const browser = await chromium.launch({ headless: true });

    const context = await browser.newContext();
    const outputPage = await context.newPage();
    const adminPage = await context.newPage();

    const logs = [];
    adminPage.on('console', msg => logs.push('ADMIN LOG: ' + msg.text()));
    adminPage.on('pageerror', err => logs.push('ADMIN ERROR: ' + err.message));
    outputPage.on('console', msg => logs.push('OUTPUT LOG: ' + msg.text()));
    outputPage.on('pageerror', err => logs.push('OUTPUT ERROR: ' + err.message));

    console.log("Navigating...");
    await outputPage.goto('http://localhost:5173/output');
    await adminPage.goto('http://localhost:5173/');

    await adminPage.waitForLoadState('networkidle');

    console.log("Clearing and adding Ticker...");
    await adminPage.click('button:has-text("Wyczyść program")');
    await adminPage.waitForTimeout(500);

    await adminPage.click('h3:has-text("Republika Ticker")');
    await adminPage.waitForTimeout(1000);

    await adminPage.locator('.bg-gray-800').filter({ hasText: 'Republika Ticker' }).locator('button.bg-red-600').click();
    await adminPage.waitForTimeout(3000); // give output page time to poll and render

    console.log("Dumping logs:");
    console.log(logs.join('\n'));

    await browser.close();
})();
