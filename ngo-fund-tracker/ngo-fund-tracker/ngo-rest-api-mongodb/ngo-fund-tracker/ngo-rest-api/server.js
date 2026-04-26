require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");
const connectDB = require("./config/database");

const app = express();

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Connect MongoDB ─────────────────────────────────────────────────────────
connectDB();

// ── Load deployment config ──────────────────────────────────────────────────
const deploymentPath = path.join(__dirname, "config/deployment.json");
const abiPath = path.join(__dirname, "config/NGOFundTracker.json");

if (!fs.existsSync(deploymentPath) || !fs.existsSync(abiPath)) {
  console.error("❌ Missing config files. Run: cd ngo-chaincode && npm run deploy:local");
  process.exit(1);
}

const deployment = JSON.parse(fs.readFileSync(deploymentPath));
const artifact = JSON.parse(fs.readFileSync(abiPath));
const ABI = artifact.abi;

// ── Connect to Hardhat blockchain ───────────────────────────────────────────
const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545";
const provider = new ethers.JsonRpcProvider(RPC_URL);

function getContract(signerOrProvider) {
  return new ethers.Contract(deployment.address, ABI, signerOrProvider);
}

// ── Mount Routes ────────────────────────────────────────────────────────────
app.use("/api/auth",         require("./routes/auth"));
app.use("/api/ngo-profiles", require("./routes/ngoProfile"));

// ── Blockchain Read Routes ──────────────────────────────────────────────────

// GET /api/info
app.get("/api/info", (req, res) => {
  res.json({
    address: deployment.address,
    network: deployment.network,
    chainId: deployment.chainId,
    deployedAt: deployment.deployedAt,
  });
});

// GET /api/ngos — blockchain NGO list merged with MongoDB profiles
app.get("/api/ngos", async (req, res) => {
  try {
    const NGOProfile = require("./models/NGOProfile");
    const contract = getContract(provider);
    const addresses = await contract.getNGOList();

    const ngos = await Promise.all(
      addresses.map(async (addr) => {
        const ngo = await contract.ngos(addr);
        const balance = await contract.getNGOBalance(addr);

        // Try to get MongoDB profile for extra details
        const profile = await NGOProfile.findOne({ walletAddress: addr.toLowerCase() });

        return {
          address: addr,
          name: ngo.name,
          description: ngo.description,
          totalReceived: ethers.formatEther(ngo.totalReceived),
          totalSpent: ethers.formatEther(ngo.totalSpent),
          balance: ethers.formatEther(balance),
          // Extra MongoDB profile data (if exists)
          profile: profile ? {
            logo: profile.logo,
            tagline: profile.tagline,
            category: profile.category,
            website: profile.website,
            email: profile.email,
            social: profile.social,
            isVerified: profile.isVerified,
            address: profile.address,
          } : null,
        };
      })
    );
    res.json({ success: true, data: ngos });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/ngos/:address
app.get("/api/ngos/:address", async (req, res) => {
  try {
    const NGOProfile = require("./models/NGOProfile");
    const contract = getContract(provider);
    const addr = req.params.address;
    const ngo = await contract.ngos(addr);

    if (!ngo.isRegistered) return res.status(404).json({ success: false, error: "NGO not found" });

    const donationIds = await contract.getNGODonations(addr);
    const spendIds    = await contract.getNGOSpends(addr);

    const donationList = await Promise.all(
      donationIds.map(async (id) => {
        const d = await contract.donations(id);
        return { id: id.toString(), donor: d.donor, amount: ethers.formatEther(d.amount), message: d.message, timestamp: new Date(Number(d.timestamp) * 1000).toISOString() };
      })
    );

    const spendList = await Promise.all(
      spendIds.map(async (id) => {
        const s = await contract.spends(id);
        return { id: id.toString(), amount: ethers.formatEther(s.amount), description: s.description, category: s.category, timestamp: new Date(Number(s.timestamp) * 1000).toISOString() };
      })
    );

    const profile = await NGOProfile.findOne({ walletAddress: addr.toLowerCase() }).populate("owner", "name email");

    res.json({
      success: true,
      data: {
        address: addr,
        name: ngo.name,
        description: ngo.description,
        totalReceived: ethers.formatEther(ngo.totalReceived),
        totalSpent: ethers.formatEther(ngo.totalSpent),
        balance: ethers.formatEther(ngo.totalReceived - ngo.totalSpent),
        donations: donationList,
        spends: spendList,
        profile: profile || null,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/donations/donor/:address
app.get("/api/donations/donor/:address", async (req, res) => {
  try {
    const contract = getContract(provider);
    const ids = await contract.getDonorDonations(req.params.address);
    const list = await Promise.all(
      ids.map(async (id) => {
        const d = await contract.donations(id);
        const ngo = await contract.ngos(d.ngo);
        return { id: id.toString(), ngo: d.ngo, ngoName: ngo.name, amount: ethers.formatEther(d.amount), message: d.message, timestamp: new Date(Number(d.timestamp) * 1000).toISOString() };
      })
    );
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/stats
app.get("/api/stats", async (req, res) => {
  try {
    const NGOProfile = require("./models/NGOProfile");
    const User = require("./models/User");
    const contract = getContract(provider);

    const [donationCount, spendCount, ngoCount] = await Promise.all([
      contract.donationCount(),
      contract.spendCount(),
      contract.ngoCount(),
    ]);

    const addresses = await contract.getNGOList();
    let totalVolume = BigInt(0);
    for (const addr of addresses) {
      const ngo = await contract.ngos(addr);
      totalVolume += ngo.totalReceived;
    }

    const [userCount, profileCount] = await Promise.all([
      User.countDocuments(),
      NGOProfile.countDocuments(),
    ]);

    res.json({
      success: true,
      data: {
        totalNGOs: ngoCount.toString(),
        totalDonations: donationCount.toString(),
        totalSpends: spendCount.toString(),
        totalVolume: ethers.formatEther(totalVolume),
        registeredUsers: userCount,
        ngoProfiles: profileCount,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/abi
app.get("/api/abi", (req, res) => {
  res.json({ success: true, data: { address: deployment.address, abi: ABI, chainId: deployment.chainId } });
});

// ── Start ───────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n✅ NGO REST API running at http://localhost:${PORT}`);
  console.log(`   Contract:  ${deployment.address}`);
  console.log(`   Network:   ${deployment.network} (chainId: ${deployment.chainId})`);
  console.log(`   RPC:       ${RPC_URL}`);
  console.log(`   MongoDB:   ${process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ngo-fund-tracker"}\n`);
});
