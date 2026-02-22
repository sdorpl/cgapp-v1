const Handlebars = require('handlebars');
const fs = require('fs');
const jsdom = require('jsdom');
const { JSDOM } = jsdom;

const db = JSON.parse(fs.readFileSync('./src/data/db.json', 'utf8'));

const liveMiasto = db.graphics.find(g => g.name === 'Live/Miasto');
const template = db.templates.find(t => t.id === liveMiasto.templateId);

const context = {
    ID: 'test_id123',
    TITLE: liveMiasto.titleHtml,
    ANIMATION_DELAY: 5,
    ANIMATION_IDENTITY: 'translateX(0px)',
    ANIMATION_OUT_TRANSFORM: 'translateX(60px)',
    ANIMATION_DURATION: 0.315,
    ANIMATION_EASE: 'linear',
    PRIMARY_BG: '#990000',
    TITLE_COLOR: '#ff1493'
};

const dom = new JSDOM(`<!DOCTYPE html><html><body><div id="root"></div></body></html>`);
const document = dom.window.document;
global.document = document;

const html = Handlebars.compile(template.html_template)(context);
console.log("Injected HTML:", html);

const container = document.getElementById('root');
container.innerHTML = `<div id="${context.ID}" class="lt-root">${html}</div>`;

const js = Handlebars.compile(template.js_template)(context);
console.log("Compiled JS:", js);

const wrappedCode = `
(function(root) {
    ${js}
})(document.getElementById("${context.ID}"));
`;

try {
    eval(wrappedCode);
    console.log("JS Eval OK");
    const el = document.getElementById(context.ID);
    console.log("__slt_show defined?", typeof el.__slt_show === 'function');
    if (el.__slt_show) {
        el.__slt_show();
        console.log("Called __slt_show()");
    }
} catch (e) {
    console.error("Runtime error", e);
}
