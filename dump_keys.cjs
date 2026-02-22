const fs = require('fs');
const db = JSON.parse(fs.readFileSync('src/data/db.json', 'utf8'));

db.templates.forEach(t => {
    console.log(`\n\n=== Template: ${t.name} ===`);
    console.log(Object.keys(t));
});
