const fs = require('fs');

const db = JSON.parse(fs.readFileSync('src/data/db.json', 'utf8'));

db.graphics.forEach(g => {
    if (g.name === 'Live/Miasto' || g.name === 'zegarek') {
        console.log(`\n=== Graphic: ${g.name} (type: ${g.type}, template: ${g.templateId}) ===`);
        console.log(`Layout config:`, JSON.stringify(g.layout, null, 2));
        const tmpl = db.templates.find(t => t.id === g.templateId);
        if (tmpl) {
            console.log(`Template Base Name: ${tmpl.name}`);
            console.log(`Template Default Layout:`, JSON.stringify(tmpl.defaultLayout, null, 2));
        } else {
            console.log(`Base template not found for ${g.templateId}`);
        }
    }
});
