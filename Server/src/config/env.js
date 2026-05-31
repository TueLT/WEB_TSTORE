const fs = require('fs');

const loadEnvFile = (filePath) => {
  try {
    if (!fs.existsSync(filePath)) {
      return;
    }

    const envContent = fs.readFileSync(filePath, 'utf8');
    envContent.split(/\r?\n/).forEach((line) => {
      const trimmedLine = line.trim();

      if (!trimmedLine || trimmedLine.startsWith('#')) {
        return;
      }

      const equalsIndex = trimmedLine.indexOf('=');
      if (equalsIndex === -1) {
        return;
      }

      const key = trimmedLine.slice(0, equalsIndex).trim();
      const rawValue = trimmedLine.slice(equalsIndex + 1).trim();
      const value = rawValue.replace(/^['"]|['"]$/g, '');

      if (key && process.env[key] == null) {
        process.env[key] = value;
      }
    });
  } catch (error) {
    console.error('[ENV] Khong the doc file .env:', error);
  }
};

module.exports = {
  loadEnvFile,
};
