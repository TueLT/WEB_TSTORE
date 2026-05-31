const fs = require('fs');
const path = require('path');

const { cloneData } = require('../utils/common');

const ensureDatabaseFile = (filePath, fallbackData) => {
  try {
    const fileDirectory = path.dirname(filePath);
    if (!fs.existsSync(fileDirectory)) {
      fs.mkdirSync(fileDirectory, { recursive: true });
    }

    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(fallbackData, null, 2), 'utf8');
      return cloneData(fallbackData);
    }

    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw.trim()) {
      fs.writeFileSync(filePath, JSON.stringify(fallbackData, null, 2), 'utf8');
      return cloneData(fallbackData);
    }

    return JSON.parse(raw);
  } catch (error) {
    console.error(`[DB] Khong the doc file ${filePath}:`, error);
    return cloneData(fallbackData);
  }
};

const persistDatabaseFile = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error(`[DB] Khong the ghi file ${filePath}:`, error);
    return false;
  }
};

module.exports = {
  ensureDatabaseFile,
  persistDatabaseFile,
};
