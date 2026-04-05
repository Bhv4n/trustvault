const express = require("express");
const multer = require("multer");
const router = express.Router();

const { hashBuffer } = require("../services/hashService");
const { uploadToIPFS, getIPFSGatewayURL, isPinataConfigured } = require("../services/ipfsService");
const { storeDocumentOnChain, verifyDocumentOnChain } = require("../services/blockchainService");
const Document = require("../models/Document");

// Multer: memory storage, max 50MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type. Allowed: PDF, JPEG, PNG, WEBP, DOC, DOCX"));
    }
  },
});

/**
 * POST /api/document/store
 * Upload file → hash → IPFS → blockchain → MongoDB
 */
router.post("/store", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { originalname, buffer, mimetype, size } = req.file;
    const userId = req.body.userId || "anonymous";

    // Step 1: Generate SHA-256 hash
    const docHash = hashBuffer(buffer);
    console.log(`📄 File: ${originalname} | Hash: ${docHash}`);

    // Step 2: Check if already registered in MongoDB
    const existing = await Document.findOne({ docHash });
    if (existing) {
      return res.status(409).json({
        error: "Document already registered",
        document: existing,
      });
    }

    // Step 3: Upload to IPFS
    let ipfsCID = null;
    let ipfsURL = null;

    if (isPinataConfigured()) {
      ipfsCID = await uploadToIPFS(buffer, originalname);
      ipfsURL = getIPFSGatewayURL(ipfsCID);
      console.log(`📦 IPFS CID: ${ipfsCID}`);
    } else {
      console.warn("⚠️  Pinata not configured — skipping IPFS upload");
    }

    // Step 4: Store on blockchain
    const { txHash, blockNumber } = await storeDocumentOnChain(
      docHash,
      ipfsCID || "",
      originalname
    );
    console.log(`⛓️  TX: ${txHash} | Block: ${blockNumber}`);

    // Step 5: Save to MongoDB
    const doc = await Document.create({
      userId,
      fileName: originalname,
      fileSize: size,
      mimeType: mimetype,
      docHash,
      ipfsCID,
      ipfsURL,
      txHash,
      blockNumber,
      status: "stored",
    });

    return res.status(201).json({
      success: true,
      message: "Document successfully stored on blockchain",
      document: doc,
    });
  } catch (error) {
    if (error.message === "ALREADY_REGISTERED") {
      return res.status(409).json({ error: "Document already registered on blockchain" });
    }
    next(error);
  }
});

/**
 * POST /api/document/verify
 * Verify by file upload OR by pasting a hash string
 */
router.post("/verify", upload.single("file"), async (req, res, next) => {
  try {
    let docHash = req.body.docHash;

    // If file uploaded, compute hash on the fly
    if (req.file) {
      docHash = hashBuffer(req.file.buffer);
    }

    if (!docHash) {
      return res.status(400).json({
        error: "Provide either a file to verify or a docHash string",
      });
    }

    // Check blockchain
    const { verified, document: onChainDoc } = await verifyDocumentOnChain(docHash);

    // Also pull MongoDB metadata if available
    const dbDoc = await Document.findOne({ docHash });

    return res.json({
      verified,
      docHash,
      onChain: onChainDoc,
      metadata: dbDoc || null,
      etherscanURL: dbDoc?.etherscanURL || (onChainDoc ? `https://sepolia.etherscan.io` : null),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/document/list
 * Get all documents (optionally filter by userId)
 */
router.get("/list", async (req, res, next) => {
  try {
    const { userId, limit = 20, skip = 0 } = req.query;
    const query = userId ? { userId } : {};

    const docs = await Document.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip(Number(skip));

    const total = await Document.countDocuments(query);

    return res.json({ documents: docs, total });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/document/:hash
 * Get a single document by hash
 */
router.get("/:hash", async (req, res, next) => {
  try {
    const doc = await Document.findOne({ docHash: req.params.hash });
    if (!doc) return res.status(404).json({ error: "Document not found" });
    return res.json(doc);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
