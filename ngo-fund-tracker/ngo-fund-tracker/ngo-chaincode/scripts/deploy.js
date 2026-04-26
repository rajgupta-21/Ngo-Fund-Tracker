const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying NGOFundTracker...");

  const [deployer] = await hre.ethers.getSigners();
  console.log(`📋 Deploying with account: ${deployer.address}`);

  const NGOFundTracker = await hre.ethers.getContractFactory("NGOFundTracker");
  const contract = await NGOFundTracker.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log(`✅ NGOFundTracker deployed to: ${address}`);

  // Save deployment info for REST API and UI
  const deploymentInfo = {
    address,
    network: hre.network.name,
    chainId: hre.network.config.chainId || 31337,
    deployedAt: new Date().toISOString(),
    deployer: deployer.address,
  };

  // Write to rest-api config
  const restApiConfig = path.join(__dirname, "../../ngo-rest-api/config/deployment.json");
  fs.mkdirSync(path.dirname(restApiConfig), { recursive: true });
  fs.writeFileSync(restApiConfig, JSON.stringify(deploymentInfo, null, 2));

  // Write to UI public folder
  const uiConfig = path.join(__dirname, "../../ngo-ui/public/deployment.json");
  fs.mkdirSync(path.dirname(uiConfig), { recursive: true });
  fs.writeFileSync(uiConfig, JSON.stringify(deploymentInfo, null, 2));

  // Copy ABI to shared locations
  const artifactPath = path.join(__dirname, "../artifacts/contracts/NGOFundTracker.sol/NGOFundTracker.json");
  const restApiAbi = path.join(__dirname, "../../ngo-rest-api/config/NGOFundTracker.json");
  const uiAbi = path.join(__dirname, "../../ngo-ui/public/NGOFundTracker.json");

  // Minimal ABI copy after compile
  setTimeout(() => {
    if (fs.existsSync(artifactPath)) {
      fs.copyFileSync(artifactPath, restApiAbi);
      fs.copyFileSync(artifactPath, uiAbi);
      console.log("📄 ABI copied to rest-api and UI");
    }
  }, 1000);

  console.log("\n🎉 Deployment complete!");
  console.log(`   Contract: ${address}`);
  console.log(`   Config saved to ngo-rest-api/config/ and ngo-ui/public/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
