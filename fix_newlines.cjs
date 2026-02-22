const http = require('http');

const patchTemplate = (id, html_template, css_template, js_template) => {
    return new Promise((resolve, reject) => {
        const payload = {};
        if (html_template) payload.html_template = html_template;
        if (css_template) payload.css_template = css_template;
        if (js_template) payload.js_template = js_template;

        const req = http.request({
            hostname: 'localhost',
            port: 3001,
            path: "/templates/" + id,
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            }
        }, res => {
            let data = '';
            res.on('data', d => data += d);
            res.on('end', () => resolve(data));
        });
        req.on('error', reject);
        req.write(JSON.stringify(payload));
        req.end();
    });
}

const getTemplate = (id) => {
    return new Promise((resolve, reject) => {
        const req = http.get("http://localhost:3001/templates/" + id, res => {
            let data = '';
            res.on('data', d => data += d);
            res.on('end', () => resolve(JSON.parse(data)));
        });
        req.on('error', reject);
    });
}

async function run() {
    try {
        const ids = ['republika-clock', 'republika-lower-third', 'republika-ticker', 'republika-composite', 'republika-logo'];

        for (const id of ids) {
            const t = await getTemplate(id);

            // Replace literal slash-n with actual newline in both string props
            let css_template = t.css_template ? t.css_template.replace(/\\n/g, '\n') : '';
            let js_template = t.js_template ? t.js_template.replace(/\\n/g, '\n') : '';

            await patchTemplate(id, null, css_template, js_template);
            console.log("Fixed newlines for " + id);
        }

    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
run();
