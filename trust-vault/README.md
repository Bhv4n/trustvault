# TrustVault — Blockchain Legal eVault

A tamper-proof, verifiable digital vault for legal records using Ethereum blockchain + IPFS + modern React UI.

---

## ⚡ Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | TanStack Start, React 19, TypeScript, Tailwind v4, Framer Motion |
| Backend | Node.js, Express, ethers.js v6, Multer |
| Blockchain | Ethereum Sepolia, Solidity, Hardhat |
| Storage | IPFS via Pinata |
| Database | MongoDB |

---

## 🚀 Setup

### 1. Install dependencies

```bash
# Frontend (repo root)
bun install

# Backend
cd backend && npm install

# Hardhat
npm install --save-dev @nomicfoundation/hardhat-toolbox dotenv
```

### 2. Configure environment

```bash
# Frontend (.env)
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api

# Backend (backend/.env)
cp backend/.env.example backend/.env
# Fill in:
#   MONGODB_URI
#   SEPOLIA_RPC_URL   (Alchemy/Infura)
#   DEPLOYER_PRIVATE_KEY
#   PINATA_API_KEY + PINATA_SECRET_KEY
```

### 3. Deploy smart contract

```bash
npx hardhat run scripts/deploy.js --network sepolia
# This saves ABI + address to backend/abi/DocumentRegistry.json
```

### 4. Run

```bash
# Backend (terminal 1)
cd backend && npm run dev

# Frontend (terminal 2)
bun dev
```

Open [http://localhost:8080](http://localhost:8080)

---

## 🎯 Demo Flow

1. **Upload** — drag & drop a PDF → SHA-256 hash computed locally → stored on IPFS → hash registered on Ethereum Sepolia
2. **Verify (original)** → ✅ Verified
3. **Modify the file** → re-verify → ❌ Tampered
4. **Dashboard** — view all registered documents with Etherscan links

---

## 📁 Project Structure

```
trust-vault/
├── src/
│   ├── routes/
│   │   ├── __root.tsx        # Root layout + fonts
│   │   └── index.tsx         # Home page
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── HeroSection.tsx
│   │   ├── UploadSection.tsx
│   │   ├── VerifySection.tsx
│   │   ├── DashboardSection.tsx
│   │   └── Footer.tsx
│   ├── lib/
│   │   └── api.ts            # Typed API client
│   └── styles/
│       └── globals.css       # Tailwind v4 design tokens
├── backend/
│   ├── server.js
│   ├── services/
│   │   ├── hashService.js    # SHA-256 via Node crypto
│   │   ├── ipfsService.js    # Pinata upload
│   │   └── blockchainService.js  # ethers.js v6
│   ├── models/Document.js
│   ├── routes/document.js    # POST /store, POST /verify
│   └── middleware/errorHandler.js
├── contracts/
│   └── DocumentRegistry.sol  # Solidity contract
├── scripts/
│   └── deploy.js             # Hardhat deploy + Etherscan verify
└── hardhat.config.js
```
