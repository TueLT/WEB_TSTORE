const fs = require('fs');
const path = require('path');

const serverPath = path.join(__dirname, 'Server', 'server.js');
let content = fs.readFileSync(serverPath, 'utf8');

// Replace all Fold7
content = content.replace(/https:\/\/images\.samsung\.com\/is\/image\/samsung\/p6pim\/vn\/[a-zA-Z0-9-]+\/gallery\/vn-galaxy-z-fold7-[a-zA-Z0-9-]+-thumb/g, 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f946bzbbxxv/gallery/vn-galaxy-z-fold5-f946-sm-f946bzbbxxv-thumb-537409247');
content = content.replace(/https:\/\/images\.samsung\.com\/is\/image\/samsung\/p6pim\/vn\/[a-zA-Z0-9-]+\/gallery\/vn-galaxy-z-fold6-[a-zA-Z0-9-]+-thumb-[0-9]+/g, 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f946bzbbxxv/gallery/vn-galaxy-z-fold5-f946-sm-f946bzbbxxv-thumb-537409247');

// Replace Flip7/6
content = content.replace(/https:\/\/images\.samsung\.com\/is\/image\/samsung\/p6pim\/vn\/[a-zA-Z0-9-]+\/gallery\/vn-galaxy-z-flip[0-9]-[a-zA-Z0-9-]+-thumb[a-zA-Z0-9-]*/g, 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-f731blzaxxv/gallery/vn-galaxy-z-flip5-f731-sm-f731blzaxxv-537433604');

// Replace S25 Ultra
content = content.replace(/https:\/\/images\.samsung\.com\/is\/image\/samsung\/p6pim\/vn\/[a-zA-Z0-9-]+\/gallery\/vn-galaxy-s25-ultra-[a-zA-Z0-9-]+-thumb/g, 'https://images.samsung.com/is/image/samsung/p6pim/vn/2401/gallery/vn-galaxy-s24-s928-sm-s928bzkcxxv-thumb-539573326');

// Additional cleanup for any trailing ? or PNG missing since my previous fixSamsungImage script handles '?$252_252_PNG$' dynamically on load!
// But just in case, it's fine without appending it here if my fixSamsungImage still exists in server.js.
// Since the user didn't remove `fixSamsungImage`, it will append it during app startup.

// Replace A56
content = content.replace(/https:\/\/images\.samsung\.com\/is\/image\/samsung\/p6pim\/vn\/[a-zA-Z0-9-]+\/gallery\/vn-galaxy-a56-[a-zA-Z0-9-]+-thumb[a-zA-Z0-9-]*/g, 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-a556elbcxxv/gallery/vn-galaxy-a55-5g-sm-a556-sm-a556elbcxxv-thumb-540263641');

// Replace M56
content = content.replace(/https:\/\/images\.samsung\.com\/is\/image\/samsung\/p6pim\/vn\/[a-zA-Z0-9-]+\/gallery\/vn-galaxy-m56-[a-zA-Z0-9-]+-thumb[a-zA-Z0-9-]*/g, 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-m546bzshxxv/gallery/vn-galaxy-m54-5g-sm-m546-sm-m546bzshxxv-thumb-536440267');

// Replace S24 FE
content = content.replace(/https:\/\/images\.samsung\.com\/is\/image\/samsung\/p6pim\/vn\/[a-zA-Z0-9-]+\/gallery\/vn-galaxy-s24-fe-[a-zA-Z0-9-]+-thumb[a-zA-Z0-9-]*/g, 'https://images.samsung.com/is/image/samsung/p6pim/vn/sm-s711bzwexxv/gallery/vn-galaxy-s23-fe-s711-sm-s711bzwexxv-thumb-538622728');


fs.writeFileSync(serverPath, content, 'utf8');
console.log('Fixed Samsung images in server.js successfully');
