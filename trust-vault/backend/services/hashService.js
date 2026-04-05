const crypto = require("crypto");

/**
 * Generate SHA-256 hash from a file buffer
 * @param {Buffer} fileBuffer - Raw file bytes
 * @returns {string} Hex-encoded SHA-256 hash
 */
function hashBuffer(fileBuffer) {
  return crypto.createHash("sha256").update(fileBuffer).digest("hex");
}

/**
 * Generate SHA-256 hash from a string (e.g. raw hash input)
 * @param {string} str
 * @returns {string}
 */
function hashString(str) {
  return crypto.createHash("sha256").update(str).digest("hex");
}

module.exports = { hashBuffer, hashString };
