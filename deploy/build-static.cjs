'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {assets} = require('./server.cjs');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'vercel-static');
for (const file of assets) {
  const destination = path.join(output, file);
  fs.mkdirSync(path.dirname(destination), {recursive: true});
  fs.copyFileSync(path.join(root, file), destination);
}
fs.copyFileSync(path.join(root, 'public/robots.txt'), path.join(output, 'robots.txt'));
