const fs = require('fs');
const db = JSON.parse(fs.readFileSync('src/data/db.json', 'utf8'));

db.templates.forEach(t => {
    console.log(`\nTemplate: ${t.name} (type: ${t.type})`);
    let hasCSSAnimVars = false;
    let hasJSAnimVars = false;
    let hasBrokenQuotes = false;

    if (t.css && (t.css.includes('ANIMATION_DURATION') || t.css.includes('ANIMATION_EASE') || t.css.includes('ANIMATION_IN_TRANSFORM'))) {
        hasCSSAnimVars = true;
    }

    if (t.js_template) {
        if (t.js_template.includes('ANIMATION_IDENTITY') || t.js_template.includes('ANIMATION_OUT_TRANSFORM')) {
            hasJSAnimVars = true;
        }
        if (t.js_template.includes('\\"{{ANIMATION_IDENTITY}}\\"\\\'') || t.js_template.includes('\\"{{ANIMATION_OUT_TRANSFORM}}\\"\\\'')) {
            hasBrokenQuotes = true;
        }
    }

    console.log(`  CSS Anim Vars: ${hasCSSAnimVars}`);
    console.log(`  JS Anim Vars: ${hasJSAnimVars}`);
    console.log(`  Broken Quotes: ${hasBrokenQuotes}`);
});
