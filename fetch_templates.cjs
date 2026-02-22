const http = require('http');

http.get('http://localhost:3001/templates', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        const templates = JSON.parse(data);
        const ticker = templates.find(t => t.id === 'republika-ticker');
        const lt = templates.find(t => t.id === 'republika-lower-third');
        const clock = templates.find(t => t.id === 'republika-clock');

        console.log('--- TICKER JS ---');
        console.log(ticker.js_template);
        console.log('--- LT JS ---');
        console.log(lt.js_template);
        console.log('--- CLOCK JS ---');
        console.log(clock.js_template);
    });
}).on('error', (err) => {
    console.log("Error: " + err.message);
});
