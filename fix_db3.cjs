const fs = require('fs');
const dbPath = 'src/data/db.json';
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

let changesMade = 0;

db.templates.forEach(t => {
    if (t.js_template) {
        const origJs = t.js_template;
        // Replace anything that looks like container.style.transform = \"{{...}}"\';
        // or plate.style.transform = \"{{...}}"\';
        t.js_template = t.js_template
            .replace(/=\s*\\?"\{\{ANIMATION_IDENTITY\}\}\\"\\';/g, '= "{{ANIMATION_IDENTITY}}";')
            .replace(/=\s*\\?"\{\{ANIMATION_OUT_TRANSFORM\}\}\\"\\';/g, '= "{{ANIMATION_OUT_TRANSFORM}}";');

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
