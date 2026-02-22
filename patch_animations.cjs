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

function updateJsTemplate(originalJs) {
    // Add dynamic transition override to __slt_show
    let js = originalJs.replace(
        /if\(container\) \{\s*container\.style\.opacity = '1';/g,
        "if(container) {\\n            container.style.transition = 'all {{ANIMATION_DURATION}}s {{ANIMATION_EASE}}';\\n            container.style.opacity = '1';"
    );
    // Add dynamic transition override to __slt_hide
    js = js.replace(
        /if\(container\) \{\s*container\.style\.opacity = '0';/g,
        "if(container) {\\n            container.style.transition = 'all {{ANIMATION_OUT_DURATION}}s {{ANIMATION_OUT_EASE}}';\\n            container.style.opacity = '0';"
    );
    return js;
}

async function run() {
    try {
        const ids = ['republika-clock', 'republika-lower-third', 'republika-ticker', 'republika-composite', 'republika-logo'];

        for (const id of ids) {
            console.log("Fetching " + id + "...");
            const t = await getTemplate(id);

            let css_template = t.css_template;
            let js_template = updateJsTemplate(t.js_template);

            if (id === 'republika-clock') {
                // Fix the clock missing background during wipe by adding overflow hidden and transform origin
                css_template = css_template.replace(
                    /display: flex;\s*flex-direction: column;/g,
                    "display: flex;\\n    flex-direction: column;\\n    overflow: hidden;\\n    transform-origin: left center;"
                );
                // Make the clock use the PRIMARY_BG so the user can edit its generic background in the panel
                css_template = css_template.replace(
                    /background: #00143c;/g,
                    "background: {{PRIMARY_BG}};"
                );
                // Make the inner clock overlay dark for contrast
                css_template = css_template.replace(
                    /background: #000c24;/g,
                    "background: rgba(0,0,0,0.6);"
                );
            }

            if (id === 'republika-composite' || id === 'republika-logo' || id === 'republika-lower-third' || id === 'republika-ticker') {
                if (!css_template.includes('transform-origin')) {
                    css_template = css_template.replace(
                        /opacity: 0;/g,
                        "opacity: 0;\\n    transform-origin: left center;"
                    );
                }
            }

            console.log("Patching " + id + "...");
            await patchTemplate(id, null, css_template, js_template);
        }

        console.log("Done patching all templates!");
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
run();
