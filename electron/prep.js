// Copies the web app into ./app before packaging. Written in Node so it works on Mac and Windows.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'app');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
for (const f of fs.readdirSync(root))
  if (f === 'lib' || f === 'fonts' || f === 'index.html' || f.startsWith('icon') || /\.(js|css|webmanifest)$/.test(f) && f !== 'sw.js')
    fs.cpSync(path.join(root, f), path.join(out, f), { recursive: true });
