const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

let contractInstance = null;
let provider = null;
let wallet = null;

/**
 * Initialize ethers provider + contract
 */
function getContract() {
  if (contractInstance) return contractInstance;

  const rpcUrl = process.env.SEPOLIA_RPC_URL;
  const privateKey = process.env.DEPLOYER_PRIVATE_KEY;

  if (!rpcUrl || !privateKey) {
    throw new Error(
      "Missing SEPOLIA_RPC_URL or DEPLOYER_PRIVATE_KEY in .env"
    );
  }

  // Load ABI + address
  const abiPath = path.join(__dirname, "../abi/DocumentRegistry.json");
  if (!fs.existsSync(abiPath)) {
    throw new Error(
      "ABI not found. Run: npx hardhat run scripts/deploy.js --network sepolia"
    );
  }

  const { abi, address } = JSON.parse(fs.readFileSync(abiPath, "utf8"));

  provider = new ethers.JsonRpcProvider(rpcUrl);
  wallet = new ethers.Wallet(privateKey, provider);
  contractInstance = new ethers.Contract(address, abi, wallet);

  console.log("✅ Blockchain service initialized. Contract:", address);
  return contractInstance;
}

/**
 * Store document hash + IPFS CID on blockchain
 * @param {string} docHash  - SHA-256 hash
 * @param {string} ipfsCID  - IPFS CID
 * @param {string} fileName - Original file name
 * @returns {Promise<{txHash: string, blockNumber: number}>}
 */
async function storeDocumentOnChain(docHash, ipfsCID, fileName) {
  const contract = getContract();

  try {
    const tx = await contract.storeDocument(docHash, ipfsCID, fileName);
    console.log("⏳ Tx submitted:", tx.hash);

    const receipt = await tx.wait(1); // Wait 1 confirmation
    console.log("✅ Confirmed in block:", receipt.blockNumber);

    return {
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber,
    };
  } catch (error) {
    // Handle "already registered" gracefully
    if (error.message?.includes("already registered")) {
      throw new Error("ALREADY_REGISTERED");
    }
    console.error("Blockchain store error:", error.message);
    throw new Error("Blockchain transaction failed: " + error.message);
  }
}

/**
 * Verify a document hash on blockchain (read-only)
 * @param {string} docHash
 * @returns {Promise<{verified: boolean, document: object|null}>}
 */
async function verifyDocumentOnChain(docHash) {
  const contract = getContract();

  try {
    const exists = await contract.documentExists(docHash);

    if (!exists) {
      return { verified: false, document: null };
    }

    const doc = await contract.getDocument(docHash);
    return {
      verified: true,
      document: {
        docHash: doc[0],
        ipfsCID: doc[1],
        fileName: doc[2],
        uploader: doc[3],
        timestamp: Number(doc[4]),
        registeredAt: new Date(Number(doc[4]) * 1000).toISOString(),
      },
    };
  } catch (error) {
    console.error("Blockchain verify error:", error.message);
    throw new Error("Blockchain query failed: " + error.message);
  }
}

/**
 * Get documents uploaded by an address
 */
async function getDocumentsByUploader(address) {
  const contract = getContract();
  return await contract.getUploaderDocuments(address);
}

module.exports = {
  storeDocumentOnChain,
  verifyDocumentOnChain,
  getDocumentsByUploader,
};
