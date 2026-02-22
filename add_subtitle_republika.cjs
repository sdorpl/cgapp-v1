const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'src', 'data', 'db.json');
const rawData = fs.readFileSync(dbPath, 'utf-8');
const data = JSON.parse(rawData);

function updateTemplate(templateId) {
    const tmpl = data.templates.find(t => t.id === templateId);
    if (!tmpl) return;

    // Add SUBTITLE to HTML if not present
    if (!tmpl.html_template.includes('{{SUBTITLE}}')) {
        tmpl.html_template = tmpl.html_template.replace(
            '<div class="rep-title">{{{TITLE}}}</div>',
            '<div class="rep-title-group">\\n' +
            '    {{#if SHOW_SUBTITLE}}\\n' +
            '    <div class="rep-subtitle">{{SUBTITLE}}</div>\\n' +
            '    {{/if}}\\n' +
            '    <div class="rep-title">{{{TITLE}}}</div>\\n' +
            '</div>'
        );
    }

    // Add CSS for SUBTITLE if not present
    if (!tmpl.css_template.includes('.rep-subtitle')) {
        tmpl.css_template += "\\n#{{ID}} .rep-title-group {\\n" +
            "    display: flex;\\n" +
            "    flex-direction: column;\\n" +
            "    justify-content: center;\\n" +
            "    z-index: 2;\\n" +
            "}\\n" +
            "#{{ID}} .rep-subtitle {\\n" +
            "    font-size: {{SUBTITLE_SIZE}}px;\\n" +
            "    font-weight: 700;\\n" +
            "    color: {{SUBTITLE_COLOR}};\\n" +
            "    text-transform: uppercase;\\n" +
            "    margin-bottom: 2px;\\n" +
            "    letter-spacing: 1px;\\n" +
            "    background: {{SUBTITLE_BG}};\\n" +
            "    display: inline-block;\\n" +
            "    padding: 2px 8px;\\n" +
            "    border-radius: 2px;\\n" +
            "    width: fit-content;\\n" +
            "}";
    }
}

updateTemplate('republika-lower-third');
updateTemplate('republika-composite');

fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
console.log('Fixed DOM structure for subtitle in Republika templates');
