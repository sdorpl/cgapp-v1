const fs = require('fs');
const db = JSON.parse(fs.readFileSync('src/data/db.json', 'utf8'));
const templates = db.templates.filter(t => t.id.includes('republika'));
fs.writeFileSync('republika_templates_dump.json', JSON.stringify(templates, null, 2));
console.log('Dumped ' + templates.length + ' templates.');
