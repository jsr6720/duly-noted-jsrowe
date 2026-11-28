// Prints the installable javascript: URL for tools/noted-bookmarklet.js.
const fs = require('fs');
const path = require('path');

const src = fs
  .readFileSync(path.join(__dirname, 'noted-bookmarklet.js'), 'utf8')
  .split('\n')
  .filter((l) => !l.trim().startsWith('//'))
  .join('\n');

console.log('javascript:' + encodeURIComponent(src));
