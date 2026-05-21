const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("=========================================");
  console.log("Deploying contracts with account:", deployer.address);
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");
  console.log("=========================================");

  let usdAddress = process.env.NEXT_PUBLIC_MOCK_USD_ADDRESS;

  // Deploy MockUSD if not configured
  if (!usdAddress) {
    console.log("No NEXT_PUBLIC_MOCK_USD_ADDRESS environment variable found.");
    console.log("Deploying a fresh MockUSD token for testing...");
    const MockUSD = await hre.ethers.getContractFactory("MockUSD");
    const mockUSD = await MockUSD.deploy();
    await mockUSD.waitForDeployment();
    usdAddress = await mockUSD.getAddress();
    console.log("MockUSD deployed to:", usdAddress);
  } else {
    console.log("Using existing Mock USD token at:", usdAddress);
  }

  // Deploy CreatorPass
  console.log("Deploying CreatorPass contract...");
  const CreatorPass = await hre.ethers.getContractFactory("CreatorPass");
  const creatorPass = await CreatorPass.deploy(usdAddress, deployer.address);
  await creatorPass.waitForDeployment();
  const creatorPassAddress = await creatorPass.getAddress();
  console.log("CreatorPass deployed to:", creatorPassAddress);
  console.log("=========================================");
  console.log("Deployment completed successfully!");
  console.log("\nCopy these values to your frontend .env.local file:");
  console.log(`NEXT_PUBLIC_MOCK_USD_ADDRESS=${usdAddress}`);
  console.log(`NEXT_PUBLIC_CREATOR_PASS_ADDRESS=${creatorPassAddress}`);
  console.log("=========================================");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
