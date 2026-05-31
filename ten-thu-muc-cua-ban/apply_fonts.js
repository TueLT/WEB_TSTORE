import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function findFiles(dir, files = []) {
    fs.readdirSync(dir).forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory() && !fullPath.includes('node_modules')) {
            findFiles(fullPath, files);
        } else if (fullPath.endsWith('.scss')) {
            files.push(fullPath);
        }
    });
    return files;
}

const scssFiles = findFiles(path.join(__dirname, 'src', 'styles'));

for (const file of scssFiles) {
    let content = fs.readFileSync(file, 'utf8');
    // Strip out internal font families
    content = content.replace(/font-family:\s*[^;]+;/g, "font-family: 'Inter', sans-serif;");
    fs.writeFileSync(file, content, 'utf8');
}

// Inject Google Fonts into index.html
const htmlPath = path.join(__dirname, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

const googleFonts = `    <link rel="preconnect" href="https://fonts.googleapis.com">\n    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">\n`;

if (!html.includes('family=Inter')) {
    html = html.replace('</head>', `${googleFonts}</head>`);
    fs.writeFileSync(htmlPath, html, 'utf8');
}

console.log('Applied Inter font to all SCSS files and index.html');
