const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");
const pool = require("./config/db");

const deploymentPath = path.join(__dirname, "config/deployment.json");
const abiPath = path.join(__dirname, "config/NGOFundTracker.json");

const deployment = JSON.parse(fs.readFileSync(deploymentPath));
const artifact = JSON.parse(fs.readFileSync(abiPath));
const ABI = artifact.abi;

const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545";
const provider = new ethers.JsonRpcProvider(RPC_URL);
const contract = new ethers.Contract(deployment.address, ABI, provider);

// ── Sync all past events from blockchain into MySQL ─────────────────────────
async function syncPastEvents() {
  console.log("🔄 Syncing past blockchain events into MySQL...");

  try {
    // ── Sync NGOs ────────────────────────────────────────────────────────────
    const ngoEvents = await contract.queryFilter("NGORegistered");
    for (const event of ngoEvents) {
      const ngoAddress = event.args.ngoAddress;
      const name = event.args.name;
      const ngoData = await contract.ngos(ngoAddress);

      await pool.query(
        `INSERT INTO ngos (address, name, description, total_received, total_spent)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           description = VALUES(description),
           total_received = VALUES(total_received),
           total_spent = VALUES(total_spent)`,
        [
          ngoAddress,
          name,
          ngoData.description,
          ethers.formatEther(ngoData.totalReceived),
          ethers.formatEther(ngoData.totalSpent),
        ]
      );
    }
    console.log(`✅ Synced ${ngoEvents.length} NGOs`);

    // ── Sync Donations ───────────────────────────────────────────────────────
    const donationEvents = await contract.queryFilter("DonationMade");
    for (const event of donationEvents) {
      const { donationId, donor, ngo, amount } = event.args;
      const donation = await contract.donations(donationId);

      await pool.query(
        `INSERT INTO donations (donation_id, donor, ngo_address, amount_eth, message, tx_hash, block_number)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE tx_hash = VALUES(tx_hash)`,
        [
          donationId.toString(),
          donor,
          ngo,
          ethers.formatEther(amount),
          donation.message,
          event.transactionHash,
          event.blockNumber,
        ]
      );
    }
    console.log(`✅ Synced ${donationEvents.length} donations`);

    // ── Sync Spends ──────────────────────────────────────────────────────────
    const spendEvents = await contract.queryFilter("SpendRecorded");
    for (const event of spendEvents) {
      const { spendId, ngo, amount, description } = event.args;
      const spend = await contract.spends(spendId);

      await pool.query(
        `INSERT INTO spends (spend_id, ngo_address, amount_eth, description, category, tx_hash, block_number)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE tx_hash = VALUES(tx_hash)`,
        [
          spendId.toString(),
          ngo,
          ethers.formatEther(amount),
          description,
          spend.category,
          event.transactionHash,
          event.blockNumber,
        ]
      );
    }
    console.log(`✅ Synced ${spendEvents.length} spends`);

    console.log("🎉 Past sync complete!\n");
  } catch (err) {
    console.error("❌ Sync error:", err.message);
  }
}

// ── Listen for NEW events in real-time ──────────────────────────────────────
function startListening() {
  console.log("👂 Listening for new blockchain events...\n");

  // New NGO registered
  contract.on("NGORegistered", async (ngoAddress, name, event) => {
    console.log(`📋 New NGO: ${name} (${ngoAddress})`);
    try {
      const ngoData = await contract.ngos(ngoAddress);
      await pool.query(
        `INSERT INTO ngos (address, name, description, total_received, total_spent)
         VALUES (?, ?, ?, 0, 0)
         ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description)`,
        [ngoAddress, name, ngoData.description]
      );
      console.log(`✅ NGO saved to MySQL: ${name}`);
    } catch (err) {
      console.error("❌ Failed to save NGO:", err.message);
    }
  });

  // New donation made
  contract.on("DonationMade", async (donationId, donor, ngo, amount, event) => {
    const amountEth = ethers.formatEther(amount);
    console.log(`💚 New donation: ${amountEth} ETH from ${donor} to ${ngo}`);
    try {
      const donation = await contract.donations(donationId);

      // Save donation
      await pool.query(
        `INSERT INTO donations (donation_id, donor, ngo_address, amount_eth, message, tx_hash, block_number)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE tx_hash = VALUES(tx_hash)`,
        [
          donationId.toString(),
          donor,
          ngo,
          amountEth,
          donation.message,
          event.log.transactionHash,
          event.log.blockNumber,
        ]
      );

      // Update NGO total_received
      await pool.query(
        `UPDATE ngos SET total_received = total_received + ? WHERE address = ?`,
        [amountEth, ngo]
      );

      console.log(`✅ Donation saved to MySQL`);
    } catch (err) {
      console.error("❌ Failed to save donation:", err.message);
    }
  });

  // New spend recorded
  contract.on("SpendRecorded", async (spendId, ngo, amount, description, event) => {
    const amountEth = ethers.formatEther(amount);
    console.log(`📊 New spend: ${amountEth} ETH by ${ngo} — ${description}`);
    try {
      const spend = await contract.spends(spendId);

      // Save spend
      await pool.query(
        `INSERT INTO spends (spend_id, ngo_address, amount_eth, description, category, tx_hash, block_number)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE tx_hash = VALUES(tx_hash)`,
        [
          spendId.toString(),
          ngo,
          amountEth,
          description,
          spend.category,
          event.log.transactionHash,
          event.log.blockNumber,
        ]
      );

      // Update NGO total_spent
      await pool.query(
        `UPDATE ngos SET total_spent = total_spent + ? WHERE address = ?`,
        [amountEth, ngo]
      );

      console.log(`✅ Spend saved to MySQL`);
    } catch (err) {
      console.error("❌ Failed to save spend:", err.message);
    }
  });
}

// ── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log("\n🚀 Starting NGO blockchain event listener...");
  console.log(`   Contract: ${deployment.address}`);
  console.log(`   RPC:      ${RPC_URL}\n`);

  await syncPastEvents();
  startListening();
}

main().catch(console.error);
