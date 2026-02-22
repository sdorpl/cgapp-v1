const http = require('http');

const patchData = JSON.stringify({
    html_template: "<div class=\"rep-left-panel\">\n    <div class=\"rep-clock\">00:00</div>\n</div>",
    css_template: "#{{ID}} .rep-left-panel {\n    z-index: 50;\n    position: absolute;\n    top: 0;\n    left: 0;\n    width: 150px;\n    height: 40px;\n    background: #00143c;\n    color: white;\n    display: flex;\n    flex-direction: column;\n    font-family: 'Bahnschrift', 'Roboto Condensed', sans-serif;\n    box-shadow: 0 10px 30px rgba(0,0,0,0.5);\n    opacity: 0;\n    transform: scale(0.9);\n    transition: all 0.5s ease-out;\n    border-right: 2px solid rgba(255,255,255,0.1);\n}\n#{{ID}} .rep-clock {\n    height: 40px;\n    background: #000c24;\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    font-size: 28px;\n    font-weight: 700;\n    letter-spacing: 1px;\n}"
});

const patchReq = http.request({
    hostname: 'localhost',
    port: 3001,
    path: '/templates/republika-clock',
    method: 'PATCH',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': patchData.length
    }
}, res => {
    console.log(`PATCH status: ${res.statusCode}`);
});

patchReq.on('error', error => console.error(error));
patchReq.write(patchData);
patchReq.end();

const postData = JSON.stringify({
    id: "764baf3b-3121-4f24-bbb1-logo00000000",
    type: "IMAGE",
    visible: false,
    name: "Logo",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/TV_Republika_logo_2024.svg/200px-TV_Republika_logo_2024.svg.png",
    layout: {
        x: 20,
        y: 855,
        width: 150,
        height: 40,
        scale: 1
    },
    style: {
        background: {
            color: "#001f5c"
        }
    }
});

const postReq = http.request({
    hostname: 'localhost',
    port: 3001,
    path: '/graphics',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': postData.length
    }
}, res => {
    console.log(`POST status: ${res.statusCode}`);
});

postReq.on('error', error => console.error(error));
postReq.write(postData);
postReq.end();
