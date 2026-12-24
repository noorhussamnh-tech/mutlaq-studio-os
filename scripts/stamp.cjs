// Stamps every ?v= asset URL in index.html with the current time, so browsers fetch fresh CSS/JS after each deploy.
const fs = require('fs'); const path = require('path');
const f = path.join(__dirname, '..', 'index.html'); const stamp = Math.floor(Date.now() / 1000);
const html = fs.readFileSync(f, 'utf8'); fs.writeFileSync(f, html.replace(/\?v=\d+/g, '?v=' + stamp)); console.log('stamped assets v=' + stamp);
