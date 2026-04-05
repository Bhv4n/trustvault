const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying DocumentRegistry to", hre.network.name, "...");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await deployer.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  const DocumentRegistry = await hre.ethers.getContractFactory("DocumentRegistry");
  const registry = await DocumentRegistry.deploy();
  await registry.waitForDeployment();

  const contractAddress = await registry.getAddress();
  console.log("✅ DocumentRegistry deployed to:", contractAddress);

  // Save deployment info
  const deploymentInfo = {
    network: hre.network.name,
    contractAddress,
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
    txHash: registry.deploymentTransaction()?.hash,
  };

  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) fs.mkdirSync(deploymentsDir, { recursive: true });

  fs.writeFileSync(
    path.join(deploymentsDir, `${hre.network.name}.json`),
    JSON.stringify(deploymentInfo, null, 2)
  );

  // Copy ABI to backend
  const artifact = await hre.artifacts.readArtifact("DocumentRegistry");
  const backendAbiDir = path.join(__dirname, "../backend/abi");
  if (!fs.existsSync(backendAbiDir)) fs.mkdirSync(backendAbiDir, { recursive: true });

  fs.writeFileSync(
    path.join(backendAbiDir, "DocumentRegistry.json"),
    JSON.stringify({ abi: artifact.abi, address: contractAddress }, null, 2)
  );

  console.log("📄 ABI + address saved to backend/abi/DocumentRegistry.json");
  console.log("📦 Deployment info saved to deployments/", hre.network.name + ".json");

  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\n⏳ Waiting 5 confirmations for Etherscan verification...");
    await registry.deploymentTransaction()?.wait(5);

    try {
      await hre.run("verify:verify", {
        address: contractAddress,
        constructorArguments: [],
      });
      console.log("✅ Contract verified on Etherscan!");
    } catch (err) {
      console.log("⚠️  Etherscan verification failed:", err.message);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
