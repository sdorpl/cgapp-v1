const fs = require('fs');
const dbPath = 'src/data/db.json';
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

let changesMade = 0;

db.templates.forEach(t => {
    // Fix JS quotes
    if (t.js_template) {
        const origJs = t.js_template;
        t.js_template = t.js_template
            .replace(/\\"\{\{ANIMATION_IDENTITY\}\}\\"\\'/g, '"{{ANIMATION_IDENTITY}}";')
            .replace(/\\"\{\{ANIMATION_OUT_TRANSFORM\}\}\\"\\'/g, '"{{ANIMATION_OUT_TRANSFORM}}";');

        if (origJs !== t.js_template) {
            console.log(`Fixed JS in template: ${t.name}`);
            changesMade++;
        }
    }

    // Fix CSS Keyframes
    if (t.css_template) {
        const origCss = t.css_template;

        // Modern Ticker scroll keyframes
        t.css_template = t.css_template.replace(
            /@keyframes ticker-scroll\s*\{\s*0%\s*\{\s*transform:\s*\{\{ANIMATION_IN_TRANSFORM\}\};\s*\}\s*100%\s*\{\s*transform:\s*\{\{ANIMATION_IN_TRANSFORM\}\};\s*\}\s*\}/g,
            '@keyframes ticker-scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-100%); } }'
        );

        // Republika scroll keyframes
        t.css_template = t.css_template.replace(
            /@keyframes rep-scroll\s*\{\s*0%\s*\{\s*transform:\s*\{\{ANIMATION_IN_TRANSFORM\}\};\s*\}\s*100%\s*\{\s*transform:\s*\{\{ANIMATION_IN_TRANSFORM\}\};\s*\}\s*\}/g,
            '@keyframes rep-scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-100%); } }'
        );

        if (origCss !== t.css_template) {
            console.log(`Fixed CSS Keyframes in template: ${t.name}`);
            changesMade++;
        }
    }
});

if (changesMade > 0) {
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
    console.log(`\nSuccessfully applied fixes in ${changesMade} places.`);
} else {
    console.log('\nNo changes were needed.');
}
