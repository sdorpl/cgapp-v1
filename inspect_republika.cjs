const fs = require('fs');
const dbPath = 'src/data/db.json';
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

db.templates.forEach(t => {
    if (t.name === 'Republika Lower Third' || t.name === 'Republika Clock') {
        console.log(`\n\n=== Template: ${t.name} ===`);
        console.log(`--- js_template ---`);
        console.log(t.js_template);
        console.log(`--- css_template ---`);
        console.log(t.css_template);
    }
});
