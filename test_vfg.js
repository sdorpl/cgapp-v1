const Handlebars = require('handlebars');
const db = require('./src/data/db.json');

const liveMiasto = db.graphics.find(g => g.name === 'Live/Miasto');
const template = db.templates.find(t => t.id === 'republika-lower-third');

const df = template.defaultFields || {};
const context = {
    ID: 'test-id',
    ANIMATION_DELAY: '5s',
    ANIMATION_IDENTITY: 'translateX(0px)',
    ANIMATION_OUT_TRANSFORM: 'translateX(60px)',
};

console.log("Compiling JS Template:");
const js = Handlebars.compile(template.js_template)(context);
console.log(js);
try {
    // Just syntax check
    let x = new Function(js);
    console.log("Syntax is OK");
} catch(e) {
    console.error("Syntax error", e);
}

