const fs = require('fs');
const db = JSON.parse(fs.readFileSync('src/data/db.json', 'utf8'));

db.templates.forEach(t => {
    console.log(`\n========================================`);
    console.log(`Template: ${t.name} (type: ${t.type})`);
    console.log(`========================================`);

    if (t.css) {
        const cssLines = t.css.split('\n').filter(l => l.includes('transition') || l.includes('transform') || l.includes('ANIMATION'));
        if (cssLines.length > 0) {
            console.log(`--- CSS Transitions / Transforms ---`);
            console.log(cssLines.map(l => l.trim()).join('\n'));
        }
    }

    if (t.js_template) {
        const jsLines = t.js_template.split('\n').filter(l => l.includes('transform') || l.includes('__slt_') || l.includes('ANIMATION'));
        if (jsLines.length > 0) {
            console.log(`--- JS Animation Logic ---`);
            console.log(jsLines.map(l => l.trim()).join('\n'));
        }
    }
});
