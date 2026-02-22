const fs = require('fs');
const dbPath = 'src/data/db.json';
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

let changesMade = 0;

db.templates.forEach(t => {
    if (t.js_template) {
        const origJs = t.js_template;
        const lines = t.js_template.split('\n');
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].includes('ANIMATION_IDENTITY') && lines[i].includes('transform =')) {
                lines[i] = lines[i].replace(/=\s*[^;]+;/, '= "{{ANIMATION_IDENTITY}}";');
            }
            if (lines[i].includes('ANIMATION_OUT_TRANSFORM') && lines[i].includes('transform =')) {
                lines[i] = lines[i].replace(/=\s*[^;]+;/, '= "{{ANIMATION_OUT_TRANSFORM}}";');
            }
        }
        t.js_template = lines.join('\n');

        if (origJs !== t.js_template) {
            console.log(`Fixed JS in template: ${t.name}`);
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
