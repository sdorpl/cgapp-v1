const fs = require('fs');
const dbPath = 'src/data/db.json';
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

db.templates.forEach(t => {
    if (t.js_template && t.js_template.includes("ANIMATION_IDENTITY")) {
        const lines = t.js_template.split('\n');
        lines.forEach(l => {
            if (l.includes("ANIMATION_IDENTITY")) {
                console.log(`Template: ${t.name}`);
                console.log(JSON.stringify(l));
            }
        });
    }
});
