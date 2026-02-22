const fs = require('fs');

const db = JSON.parse(fs.readFileSync('src/data/db.json', 'utf8'));

console.log("=== Graphics configured to use Republika Lower Third ===");
const ltGraphics = db.graphics.filter(g => g.templateId === 'republika-lower-third' || g.type === 'LOWER_THIRD' && g.name.toLowerCase().includes('republika'));
ltGraphics.forEach(g => {
    console.log(`- ID: ${g.id}`);
    console.log(`  Name: ${g.name}`);
    console.log(`  Layout:`, g.layout);
    console.log(`  Visible: ${g.visible}`);
    console.log(`  Title Lines:`, g.titleLines);
    console.log(`  Title HTML:`, !!g.titleHtml);
});

console.log("\n=== Graphics configured to use Republika Clock ===");
const clockGraphics = db.graphics.filter(g => g.templateId === 'republika-clock' || g.type === 'CLOCK');
clockGraphics.forEach(g => {
    console.log(`- ID: ${g.id}`);
    console.log(`  Name: ${g.name}`);
    console.log(`  Layout:`, g.layout);
    console.log(`  Visible: ${g.visible}`);
});

console.log("\n=== Republika Lower Third Template Variables ===");
const ltTemplate = db.templates.find(t => t.id === 'republika-lower-third');
if (ltTemplate) {
    console.log("HTML:", ltTemplate.html_template);
    console.log("CSS:", ltTemplate.css_template);
    console.log("JS:", ltTemplate.js_template);
}

console.log("\n=== Republika Clock Template Variables ===");
const clockTemplate = db.templates.find(t => t.id === 'republika-clock');
if (clockTemplate) {
    console.log("HTML:", clockTemplate.html_template);
    console.log("CSS:", clockTemplate.css_template);
    console.log("JS:", clockTemplate.js_template);
}
