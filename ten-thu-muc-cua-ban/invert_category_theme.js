import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const file = path.join(__dirname, 'src', 'styles', '_category-page.scss');
let content = fs.readFileSync(file, 'utf8');

// Invert base background & text
content = content.replace(
  'background: linear-gradient(165deg, #06090f 0%, #0b1221 40%, #0a1628 100%);',
  'background: #ffffff;'
);
content = content.replace(
  '$text:    #f0f4ff;',
  '$text:    #16171c;'
);
content = content.replace(
  '$dark:    #080d18;',
  '$dark:    #000000;'
);
content = content.replace(
  '$card-bg: rgba(255,255,255,0.03);',
  '$card-bg: #ffffff;'
);
content = content.replace(
  '$border:  rgba(255,255,255,0.08);',
  '$border:  rgba(0,0,0,0.08);'
);
content = content.replace(
  '$muted:   rgba(240,244,255,0.5);',
  '$muted:   #5a5f6d;'
);

// Hero Title & Glow
content = content.replace(
  'background: radial-gradient(ellipse, rgba(18,89,195,0.22) 0%, transparent 70%);',
  'background: radial-gradient(ellipse, rgba(18,89,195,0.06) 0%, transparent 70%);'
);
content = content.replace(
  'color: #fff;',
  'color: #000;' // First instance in h1
);
// remove background-clip text for H1 so it's a solid high contrast black
// (Actually just removing the white gradient)
content = content.replace(
  'background: linear-gradient(135deg, #fff 40%, rgba(100,160,255,0.85));',
  'background: none;'
);
content = content.replace('-webkit-background-clip: text;', '');
content = content.replace('background-clip: text;', '');
content = content.replace('-webkit-text-fill-color: transparent;', '');

// Tabs (glassmorphism tabs from white text to black text)
content = content.replace(
  'background: rgba(255,255,255,0.05);',
  'background: #f4f6fa;'
);
content = content.replace(
  'border-bottom: 1px solid rgba(255,255,255,0.08);',
  'border-bottom: 1px solid rgba(0,0,0,0.08);'
);
content = content.replace(
  /color: rgba\(255,255,255,0\.6\);/g,
  'color: #5a5f6d;'
);
content = content.replace(
  'border-bottom: 2px solid #fff;',
  'border-bottom: 2px solid #000;'
);
// Ensure active tab text is black
content = content.replace(
  '&.active {\n          color: #fff;',
  '&.active {\n          color: #000;'
);
content = content.replace( // another active tab
  '&.active {\n        color: #fff;',
  '&.active {\n        color: #000;'
);
// Tab hover
content = content.replace(
  /&:hover {\n\s*color: #fff;/g,
  '&:hover { color: #000;'
);

// Product Cards
content = content.replace(
  'border: 1px solid rgba(255,255,255,0.06);',
  'border: 1px solid rgba(0,0,0,0.06);'
);
content = content.replace(
  'border: 1px solid rgba(255,255,255,0.04);',
  'border: 1px solid rgba(0,0,0,0.06);'
);
content = content.replace(
  'box-shadow: 0 12px 32px rgba(0,0,0,0.4);',
  'box-shadow: 0 12px 32px rgba(0,0,0,0.05);'
);
// Hover State border and shadow
content = content.replace(
  'border-color: rgba(255,255,255,0.15);',
  'border-color: rgba(0,0,0,0.15);'
);
content = content.replace(
  'box-shadow: 0 20px 48px rgba(0,0,0,0.6);',
  'box-shadow: 0 20px 48px rgba(0,0,0,0.1);'
);

// Card Text Colors
content = content.replace(
  'color: #f0f4ff;',
  'color: #000;'
);
content = content.replace(
  /color: rgba\(255,255,255,0\.7\);/g,
  'color: #5a5f6d;'
);
content = content.replace(
  /color: rgba\(255,255,255,0\.9\);/g,
  'color: #16171c;'
);
content = content.replace(
  /color: rgba\(255, 255, 255, 0\.9\);/g,
  'color: #16171c;'
);
content = content.replace(
  'background: rgba(255,255,255,0.08);',
  'background: rgba(0,0,0,0.05);'
);

// "Mua ngay" Button inside card
content = content.replace(
  'background: #fff;',
  'background: #16171c;'
);
content = content.replace(
  'color: #080d18;',
  'color: #fff;'
);

// Color swatches borders
content = content.replace(
  /border: 2px solid rgba\(255,255,255,0\.1\);/g,
  'border: 2px solid rgba(0,0,0,0.1);'
);
content = content.replace(
  /border: 2px solid #fff;/g,
  'border: 2px solid #000;'
);


// Category sub-pills (like Galaxy S, Z, Tab)
content = content.replace(
  'background: rgba(255,255,255,0.02);',
  'background: #ffffff;'
);
content = content.replace(
  /background: rgba\(255,255,255,0\.02\);/g,
  'background: #ffffff;'
);
content = content.replace(
  'border: 1px solid rgba(255,255,255,0.08);',
  'border: 1px solid rgba(0,0,0,0.08);'
);
content = content.replace(
  /color: rgba\(255,255,255,0\.8\);/g,
  'color: #16171c;'
);
content = content.replace(
  'background: rgba(255,255,255,0.06);',
  'background: rgba(0,0,0,0.04);'
);

// "NEW" badges
content = content.replace(
  'color: #000;',
  'color: #fff;'
);
content = content.replace(
  /background: #fff;/g,
  'background: #000;'
); // Wait, this might flip "Mua ngay" back, but I already flipped it to 16171c

// Write back
fs.writeFileSync(file, content, 'utf8');
console.log('Inverted dark theme to light theme in CategoryPage');
