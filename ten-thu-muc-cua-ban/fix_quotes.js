import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const catalogPath = path.join(__dirname, 'src', 'data', 'PhoneBrandCatalog.js');
let content = fs.readFileSync(catalogPath, 'utf8');

// Fix missing quotes
content = content.replace(/\?\$252_252_PNG\$,/g, "?$252_252_PNG$',");
content = content.replace(/\?\$252_252_PNG\$\]/g, "?$252_252_PNG$']");
// Fix double quotes if any
content = content.replace(/\?\$252_252_PNG\$'',/g, "?$252_252_PNG$',");
content = content.replace(/\?\$252_252_PNG\$''\]/g, "?$252_252_PNG$']");
// One more fix, just in case my regex appended a quote without the opening match closing
content = content.replace(/(=>|:)\s*'https:\/\/([^']+)PNG\$(?=[,}])/g, "$1 'https://$2PNG$'");

fs.writeFileSync(catalogPath, content, 'utf8');
console.log('Fixed quotes in PhoneBrandCatalog');
