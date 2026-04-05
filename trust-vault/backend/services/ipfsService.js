const axios = require("axios");
const FormData = require("form-data");

const PINATA_API_KEY = process.env.PINATA_API_KEY;
const PINATA_SECRET_KEY = process.env.PINATA_SECRET_KEY;
const PINATA_BASE_URL = "https://api.pinata.cloud";

/**
 * Upload a file buffer to IPFS via Pinata
 * @param {Buffer} fileBuffer - File content
 * @param {string} fileName   - Original file name
 * @returns {Promise<string>} IPFS CID (Content Identifier)
 */
async function uploadToIPFS(fileBuffer, fileName) {
  try {
    const formData = new FormData();
    formData.append("file", fileBuffer, { filename: fileName });

    const metadata = JSON.stringify({
      name: `TrustVault-${fileName}-${Date.now()}`,
      keyvalues: { source: "trustvault", fileName },
    });
    formData.append("pinataMetadata", metadata);

    const options = JSON.stringify({ cidVersion: 1 });
    formData.append("pinataOptions", options);

    const response = await axios.post(
      `${PINATA_BASE_URL}/pinning/pinFileToIPFS`,
      formData,
      {
        maxBodyLength: Infinity,
        headers: {
          ...formData.getHeaders(),
          pinata_api_key: PINATA_API_KEY,
          pinata_secret_api_key: PINATA_SECRET_KEY,
        },
      }
    );

    return response.data.IpfsHash; // CID
  } catch (error) {
    console.error("IPFS upload error:", error.response?.data || error.message);
    throw new Error("Failed to upload to IPFS: " + (error.response?.data?.error?.details || error.message));
  }
}

/**
 * Get IPFS gateway URL for a CID
 * @param {string} cid
 * @returns {string}
 */
function getIPFSGatewayURL(cid) {
  return `https://gateway.pinata.cloud/ipfs/${cid}`;
}

/**
 * Check if Pinata credentials are configured
 */
function isPinataConfigured() {
  return !!(PINATA_API_KEY && PINATA_SECRET_KEY);
}

module.exports = { uploadToIPFS, getIPFSGatewayURL, isPinataConfigured };
