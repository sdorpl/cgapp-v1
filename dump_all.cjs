const fs = require('fs');
const db = JSON.parse(fs.readFileSync('src/data/db.json', 'utf8'));

let out = '';
db.templates.forEach(t => {
    out += `\n\n=== Template: ${t.name} ===\n`;
    out += `--- css_template ---\n${t.css_template}\n`;
    out += `--- js_template ---\n${t.js_template}\n`;
});

fs.writeFileSync('template_dump.txt', out);
