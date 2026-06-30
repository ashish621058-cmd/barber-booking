// utils/fileStore.js
// Tiny wrapper around the filesystem for reading/writing our JSON "database" files.
// Writes are atomic (write to temp file, then rename) so a crash mid-write can never
// leave bookings.json half-written or corrupted.

const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");

function resolvePath(fileName) {
  return path.join(DATA_DIR, fileName);
}

/**
 * Read and parse a JSON file from the data directory.
 * Returns `fallback` if the file does not exist yet.
 */
function readJSON(fileName, fallback) {
  const filePath = resolvePath(fileName);
  if (!fs.existsSync(filePath)) {
    if (fallback !== undefined) {
      writeJSON(fileName, fallback);
      return fallback;
    }
    throw new Error(`Data file not found: ${fileName}`);
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  if (!raw.trim()) return fallback !== undefined ? fallback : null;
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Failed to parse ${fileName}: ${err.message}`);
  }
}

/**
 * Write data to a JSON file atomically.
 * We write to a temp file first then rename it over the target,
 * which avoids leaving a corrupted/partial file if the process dies mid-write.
 */
function writeJSON(fileName, data) {
  const filePath = resolvePath(fileName);
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tempPath, filePath);
  return data;
}

module.exports = { readJSON, writeJSON, resolvePath };
