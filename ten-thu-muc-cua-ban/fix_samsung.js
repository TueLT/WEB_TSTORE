import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const catalogPath = path.join(__dirname, 'src', 'data', 'PhoneBrandCatalog.js');
let content = fs.readFileSync(catalogPath, 'utf8');

// Replace all Fold7
content = content.replaceAll(
  'https://images.samsung.com/is/image/samsung/p6pim/vn/2501/gallery/vn-galaxy-z-fold7-f968-sm-f968bzkaxxv-thumb',
  'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f946bzbbxxv/gallery/vn-galaxy-z-fold5-f946-sm-f946bzbbxxv-thumb-537409247?$252_252_PNG$'
);
content = content.replaceAll(
  'https://images.samsung.com/is/image/samsung/p6pim/vn/2501/gallery/vn-galaxy-z-fold7-f968-sm-f968bzeaxxv-thumb',
  'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f946bzeaxxv/gallery/vn-galaxy-z-fold5-f946-sm-f946bzeaxxv-thumb-537425095?$252_252_PNG$'
);

// Replace Flip7
content = content.replaceAll(
  'https://images.samsung.com/is/image/samsung/p6pim/vn/2501/gallery/vn-galaxy-z-flip7-f748-sm-f748bzkaxxv-thumb',
  'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f731blzaxxv/gallery/vn-galaxy-z-flip5-f731-sm-f731blzaxxv-537433604?$252_252_PNG$'
);
content = content.replaceAll(
  'https://images.samsung.com/is/image/samsung/p6pim/vn/2501/gallery/vn-galaxy-z-flip7-f748-sm-f748bzgaxxv-thumb',
  'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f731blzaxxv/gallery/vn-galaxy-z-flip5-f731-sm-f731blzaxxv-537433604?$252_252_PNG$'
);

// Replace S25 Ultra
content = content.replaceAll(
  'https://images.samsung.com/is/image/samsung/p6pim/vn/2501/gallery/vn-galaxy-s25-ultra-s938-sm-s938bzkpxxv-thumb',
  'https://images.samsung.com/is/image/samsung/p6pim/vn/2401/gallery/vn-galaxy-s24-s928-sm-s928bzkcxxv-thumb-539573326?$252_252_PNG$'
);
content = content.replaceAll(
  'https://images.samsung.com/is/image/samsung/p6pim/vn/2501/gallery/vn-galaxy-s25-ultra-s938-sm-s938bztqxxv-thumb',
  'https://images.samsung.com/is/image/samsung/p6pim/vn/2401/gallery/vn-galaxy-s24-s928-sm-s928bztqxxv-539573321?$252_252_PNG$'
);

// Replace S24 FE / S25 Plus hallucinated files broadly using regex to capture everything else from samsung.com
// Provide a safe fallback S24 FE image for everything else that doesn't have ? or .png
content = content.replace(/'https:\/\/images\.samsung\.com\/.*?\/[a-zA-Z0-9-]*thumb(?!.*\?\$252_252_PNG\$)'/g, "'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-s711bzwexxv/gallery/vn-galaxy-s23-fe-s711-sm-s711bzwexxv-thumb-538622728?$252_252_PNG$'");

fs.writeFileSync(catalogPath, content, 'utf8');
console.log('Successfully hard-replaced all Samsung URLs');
