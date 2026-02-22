const fs = require('fs');

const dbPath = './src/data/db.json';
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

const liveMiasto = db.graphics.find(g => g.name === 'Live/Miasto');
if (liveMiasto) {
    if (liveMiasto.animation && liveMiasto.animation.in) {
        liveMiasto.animation.in.delay = 0; // Fix 5 second delay making it seem invisible
    }
    liveMiasto.visible = true;
}

const zegarek = db.graphics.find(g => g.name === 'zegarek');
if (zegarek) {
    zegarek.visible = true; // Was false
}

fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
console.log('Fixed visibility issues in db.json');
