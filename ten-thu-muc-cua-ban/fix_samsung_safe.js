import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const catalogPath = path.join(__dirname, 'src', 'data', 'PhoneBrandCatalog.js');
let content = fs.readFileSync(catalogPath, 'utf8');

// The replacement values
const fold5 = 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f946bzbbxxv/gallery/vn-galaxy-z-fold5-f946-sm-f946bzbbxxv-thumb-537409247?$252_252_PNG$';
const fold5cream = 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f946bzeaxxv/gallery/vn-galaxy-z-fold5-f946-sm-f946bzeaxxv-thumb-537425095?$252_252_PNG$';
const fold5gray = 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f946bzkbxxv/gallery/vn-galaxy-z-fold5-f946-sm-f946bzkbxxv-thumb-537409268?$252_252_PNG$';

const flip5 = 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f731blzaxxv/gallery/vn-galaxy-z-flip5-f731-sm-f731blzaxxv-537433604?$252_252_PNG$';
const flip5latte = 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f731bzeaxxv/gallery/vn-galaxy-z-flip5-f731-sm-f731bzeaxxv-thumb-537433614?$252_252_PNG$';

const s24ultraBlack = 'https://images.samsung.com/is/image/samsung/p6pim/vn/2401/gallery/vn-galaxy-s24-s928-sm-s928bztqxxv-539573321?$252_252_PNG$';
const s24ultraGray = 'https://images.samsung.com/is/image/samsung/p6pim/vn/2401/gallery/vn-galaxy-s24-s928-sm-s928bzkcxxv-thumb-539573326?$252_252_PNG$';

const a55lilac = 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-a556elbcxxv/gallery/vn-galaxy-a55-5g-sm-a556-sm-a556elbcxxv-thumb-540263641?$252_252_PNG$';
const a55navy = 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-a556ezkaxx/gallery/vn-galaxy-a55-5g-sm-a556-sm-a556ezkaxx-thumb-540263638?$252_252_PNG$';

const m54blue = 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-m546bzshxxv/gallery/vn-galaxy-m54-5g-sm-m546-sm-m546bzshxxv-thumb-536440267?$252_252_PNG$';

const s23feGraphite = 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-s711bzwexxv/gallery/vn-galaxy-s23-fe-s711-sm-s711bzwexxv-thumb-538622728?$252_252_PNG$';
const s23feMint = 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-s711blgexxv/gallery/vn-galaxy-s23-fe-s711-sm-s711blgexxv-538622736?$252_252_PNG$';

// Simple literal function that avoids string interpolation bugs with `$`
function exactReplace(src, dst) {
    content = content.split(src).join(dst);
}

// FOLD7 replace
exactReplace('https://images.samsung.com/is/image/samsung/p6pim/vn/2501/gallery/vn-galaxy-z-fold7-f968-sm-f968bzkaxxv-thumb', fold5);
exactReplace('https://images.samsung.com/is/image/samsung/p6pim/vn/2501/gallery/vn-galaxy-z-fold7-f968-sm-f968bzeaxxv-thumb', fold5cream);

// FLIP7 replace
exactReplace('https://images.samsung.com/is/image/samsung/p6pim/vn/2501/gallery/vn-galaxy-z-flip7-f748-sm-f748bzkaxxv-thumb', flip5);
exactReplace('https://images.samsung.com/is/image/samsung/p6pim/vn/2501/gallery/vn-galaxy-z-flip7-f748-sm-f748bzgaxxv-thumb', flip5);

// S25 ULTRA replace
exactReplace('https://images.samsung.com/is/image/samsung/p6pim/vn/2501/gallery/vn-galaxy-s25-ultra-s938-sm-s938bzkpxxv-thumb', s24ultraGray);
exactReplace('https://images.samsung.com/is/image/samsung/p6pim/vn/2501/gallery/vn-galaxy-s25-ultra-s938-sm-s938bztqxxv-thumb', s24ultraBlack);

// S25 PLUS replace (I will use S24 Ultra colors or anything safe)
exactReplace('https://images.samsung.com/is/image/samsung/p6pim/vn/2501/gallery/vn-galaxy-s25-plus-s936-sm-s936blbgxxv-thumb', s24ultraGray);

// A56 replace
exactReplace('https://images.samsung.com/is/image/samsung/p6pim/vn/2503/gallery/vn-galaxy-a56-5g-sm-a566-sm-a566elvpxxv-thumb', a55lilac);
exactReplace('https://images.samsung.com/is/image/samsung/p6pim/vn/2503/gallery/vn-galaxy-a56-5g-sm-a566-sm-a566ezkfxxv-thumb', a55navy);

// M56 replace
exactReplace('https://images.samsung.com/is/image/samsung/p6pim/vn/2505/gallery/vn-galaxy-m56-5g-sm-m566-sm-m566bzbxxxv-thumb', m54blue);

// S24 FE replace
exactReplace('https://images.samsung.com/is/image/samsung/p6pim/vn/2409/gallery/vn-galaxy-s24-fe-s721-sm-s721bzkbxxv-thumb', s23feGraphite);
exactReplace('https://images.samsung.com/is/image/samsung/p6pim/vn/2409/gallery/vn-galaxy-s24-fe-s721-sm-s721blgexxv-thumb', s23feMint);


fs.writeFileSync(catalogPath, content, 'utf8');
console.log('SAFELY Replaced Samsung image URLs without regex');
