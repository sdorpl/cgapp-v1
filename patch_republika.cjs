const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'src/data/db.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

db.templates.forEach(t => {
    if (t.id === 'republika-composite') {
        if (t.js_template.includes(`(() = "{{ANIMATION_OUT_TRANSFORM}}"; `)) {
            t.js_template = t.js_template.replace(`(() = "{{ANIMATION_OUT_TRANSFORM}}"; `, `(() => { `);
        }
        t.js_template = t.js_template.replace(`const delay = "{{ANIMATION_DELAY}}" || 0;`, `const delay = parseFloat("{{ANIMATION_DELAY}}") || 0;`);
    }

    if (t.id === 'republika-ticker' || t.id === 'republika-logo') {
        t.js_template = t.js_template.replace(`const delay = "{{ANIMATION_DELAY}}" || 0;`, `const delay = parseFloat("{{ANIMATION_DELAY}}") || 0;`);

        // Add transition to show
        if (!t.js_template.includes(`container.style.transition = 'all {{ANIMATION_DURATION}}`)) {
            t.js_template = t.js_template.replace(
                `container.style.opacity = '1';`,
                `container.style.transition = 'all {{ANIMATION_DURATION}}s {{ANIMATION_EASE}}';\n        container.style.opacity = '1';`
            );
        }

        // Add transition to hide
        if (!t.js_template.includes(`container.style.transition = 'all {{ANIMATION_OUT_DURATION}}`)) {
            t.js_template = t.js_template.replace(
                `container.style.opacity = '0';`,
                `container.style.transition = 'all {{ANIMATION_OUT_DURATION}}s {{ANIMATION_OUT_EASE}}';\n        container.style.opacity = '0';`
            );
        }
    }
});

fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
console.log('Successfully patched db.json!');
