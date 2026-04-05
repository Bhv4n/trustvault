const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      default: "anonymous",
      index: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
    },
    mimeType: {
      type: String,
    },
    docHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    ipfsCID: {
      type: String,
      default: null,
    },
    ipfsURL: {
      type: String,
      default: null,
    },
    txHash: {
      type: String,
      default: null,
    },
    blockNumber: {
      type: Number,
      default: null,
    },
    status: {
      type: String,
      enum: ["processing", "stored", "failed"],
      default: "processing",
    },
    network: {
      type: String,
      default: "sepolia",
    },
    uploaderAddress: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Virtual: Etherscan URL
documentSchema.virtual("etherscanURL").get(function () {
  if (!this.txHash) return null;
  return `https://sepolia.etherscan.io/tx/${this.txHash}`;
});

documentSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Document", documentSchema);
