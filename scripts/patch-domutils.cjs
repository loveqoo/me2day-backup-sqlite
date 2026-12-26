'use strict';

// cheerio 1.2.0 still relies on the domutils 3 compatibility exports
// (isTag, isText, ...). package.json overrides domutils to 4.1.2 to pick up
// security fixes; restore the deprecated re-exports from domhandler so
// cheerio-select and css-select keep working.
const fs = require('fs');
const path = require('path');

const entryPath = require.resolve('domutils');
const packagePath = path.join(path.dirname(entryPath), '..', 'package.json');
const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

if (!pkg.version.startsWith('4.')) {
  console.log(`patch-domutils: skipping unsupported domutils ${pkg.version}`);
  process.exit(0);
}

const indexJs = path.join(path.dirname(entryPath), 'index.js');
let source = fs.readFileSync(indexJs, 'utf8');
const marker = 'isTag, isCDATA, isText, isComment, isDocument, hasChildren';

if (!source.includes(marker)) {
  source += `\nexport { ${marker} } from "domhandler";\n`;
  fs.writeFileSync(indexJs, source);
  console.log('patch-domutils: restored domhandler compatibility exports');
}
