# NGO Fund Tracker — Blockchain

A fully local blockchain-based NGO fund tracking system. No cloud. No third-party servers.

```
Stack:
  Blockchain  →  Hardhat (local Ethereum node)
  Wallet      →  MetaMask (browser extension)
  Smart Contract →  Solidity 0.8.19
  Backend     →  Node.js + Express + ethers.js
  Frontend    →  Next.js 14 + Tailwind CSS
```

---

## 🗂 Project Structure

```
ngo-fund-tracker/
├── ngo-chaincode/     ← Solidity smart contract + Hardhat
├── ngo-rest-api/      ← Node.js Express REST API
└── ngo-ui/            ← Next.js frontend
```

---

## ⚡ Quick Start (3 terminals)

### Prerequisites
- Node.js 18+
- MetaMask browser extension installed

---

### Terminal 1 — Start the local blockchain + deploy contract

```bash
cd ngo-chaincode
npm install
npx hardhat node          # starts local Ethereum node on port 8545
```

In a new terminal (still in ngo-chaincode):

```bash
npm run deploy:local      # deploys contract, writes config to rest-api + ui
```

---

### Terminal 2 — Start the REST API

```bash
cd ngo-rest-api
npm install
cp .env.example .env
npm run dev               # API runs on http://localhost:3001
```

---

### Terminal 3 — Start the Next.js UI

```bash
cd ngo-ui
npm install
npm run dev               # UI runs on http://localhost:3000
```

---

## 🦊 MetaMask Setup

1. Open MetaMask → Networks → Add Network manually:
   - **Network Name:** Hardhat Local
   - **RPC URL:** http://127.0.0.1:8545
   - **Chain ID:** 31337
   - **Currency Symbol:** ETH

2. Import a test account using one of Hardhat's private keys (printed when you run `npx hardhat node`)

   Example private key printed by Hardhat:
   ```
   Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
   Private key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   ```

3. Click the **Connect MetaMask** button in the UI

---

## 🌐 Pages

| Page | URL | Description |
|------|-----|-------------|
| Dashboard | `/` | Stats overview, NGO cards |
| All NGOs | `/ngos` | Browse registered NGOs |
| NGO Detail | `/ngos/:address` | Donations & spend history |
| Donate | `/donate` | Send ETH to an NGO |
| Register NGO | `/register` | Register wallet as NGO |
| Record Spend | `/spend` | NGO admins log spending |

---

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/info` | Contract address & network info |
| GET | `/api/ngos` | List all NGOs |
| GET | `/api/ngos/:address` | NGO detail with donations & spends |
| GET | `/api/donations/donor/:address` | Donations by a specific donor |
| GET | `/api/stats` | Platform-wide stats |
| GET | `/api/abi` | Contract ABI + address (for UI) |

---

## 📋 Smart Contract Functions

| Function | Who | Description |
|----------|-----|-------------|
| `registerNGO(wallet, name, desc)` | Anyone | Register a new NGO |
| `donate(ngoAddress, message)` | Donors | Send ETH donation (payable) |
| `recordSpend(amount, desc, category)` | NGO only | Log a spend against balance |
| `getNGOList()` | Anyone | All registered NGO addresses |
| `getNGOBalance(address)` | Anyone | Available balance for NGO |

---

## 🔐 Architecture Notes

- **No cloud dependencies** — everything runs locally
- **MetaMask handles signing** — no private keys stored in backend
- **REST API is read-only** — all write operations go through MetaMask
- **Hardhat node** resets on restart (data is ephemeral unless you use `--fork` or save state)
- For persistence across restarts, run `npx hardhat node --no-deploy` and use Hardhat's `--save-state` flag

---

## 🧪 Testing the Contract

```bash
cd ngo-chaincode
npx hardhat test
```
