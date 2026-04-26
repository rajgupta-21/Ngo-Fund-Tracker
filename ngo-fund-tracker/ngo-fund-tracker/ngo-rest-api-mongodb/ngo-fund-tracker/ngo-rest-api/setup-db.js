const pool = require("./config/db");

async function setupDatabase() {
  const conn = await pool.getConnection();
  try {
    console.log("🛠  Setting up database tables...");

    // NGOs table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS ngos (
        address       VARCHAR(42) PRIMARY KEY,
        name          VARCHAR(255) NOT NULL,
        description   TEXT,
        total_received DECIMAL(30,18) DEFAULT 0,
        total_spent    DECIMAL(30,18) DEFAULT 0,
        created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("✅ Table: ngos");

    // Donations table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS donations (
        id            INT AUTO_INCREMENT PRIMARY KEY,
        donation_id   VARCHAR(78) UNIQUE,
        donor         VARCHAR(42) NOT NULL,
        ngo_address   VARCHAR(42) NOT NULL,
        amount_eth    DECIMAL(30,18) NOT NULL,
        message       TEXT,
        tx_hash       VARCHAR(66),
        block_number  BIGINT,
        donated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("✅ Table: donations");

    // Spends table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS spends (
        id            INT AUTO_INCREMENT PRIMARY KEY,
        spend_id      VARCHAR(78) UNIQUE,
        ngo_address   VARCHAR(42) NOT NULL,
        amount_eth    DECIMAL(30,18) NOT NULL,
        description   TEXT,
        category      VARCHAR(100),
        tx_hash       VARCHAR(66),
        block_number  BIGINT,
        spent_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("✅ Table: spends");

    console.log("\n🎉 Database setup complete!");
  } catch (err) {
    console.error("❌ Database setup failed:", err.message);
  } finally {
    conn.release();
    process.exit(0);
  }
}

setupDatabase();
