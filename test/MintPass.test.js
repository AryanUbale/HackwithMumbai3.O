const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MintPass Integration Test", function () {
  let mockUSD;
  let creatorPass;
  let owner;
  let creator;
  let subscriber;

  beforeEach(async function () {
    // Get signers
    [owner, creator, subscriber] = await ethers.getSigners();

    // Deploy MockUSD
    const MockUSD = await ethers.getContractFactory("MockUSD");
    mockUSD = await MockUSD.deploy();
    await mockUSD.waitForDeployment();

    // Deploy CreatorPass
    const CreatorPass = await ethers.getContractFactory("CreatorPass");
    creatorPass = await CreatorPass.deploy(await mockUSD.getAddress(), owner.address);
    await creatorPass.waitForDeployment();
  });

  describe("System Setup", function () {
    it("Should deploy with correct USD token address", async function () {
      expect(await creatorPass.paymentToken()).to.equal(await mockUSD.getAddress());
    });
  });

  describe("Creator Registration & Pass Creation", function () {
    it("Should allow a creator to register a membership pass", async function () {
      const title = "Exclusive Research Pass";
      const description = "Research posts, roadmaps, and scaling updates.";
      const price = ethers.parseUnits("10", 18); // 10 USDM
      const imageURI = "https://images.unsplash.com/photo-1621761191319-c6fb62004040";

      // Creator registers pass
      await expect(creatorPass.connect(creator).createPass(title, description, price, imageURI))
        .to.emit(creatorPass, "PassCreated")
        .withArgs(1, creator.address, title, price, imageURI);

      // Verify pass details
      const pass = await creatorPass.passTypes(1);
      expect(pass.creator).to.equal(creator.address);
      expect(pass.title).to.equal(title);
      expect(pass.description).to.equal(description);
      expect(pass.price).to.equal(price);
      expect(pass.imageURI).to.equal(imageURI);
    });
  });

  describe("Gasless Minting Flow (USDM Purchase)", function () {
    const title = "Jesse's Base Community";
    const description = "Official access pass to Base vibes and updates.";
    const price = ethers.parseUnits("5", 18); // 5 USDM
    const imageURI = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe";

    beforeEach(async function () {
      // Creator registers a pass (passId = 1)
      await creatorPass.connect(creator).createPass(title, description, price, imageURI);

      // Seed subscriber with Mock USD (faucet simulation)
      await mockUSD.connect(subscriber).mint(subscriber.address, ethers.parseUnits("100", 18));
    });

    it("Should successfully mint creator pass when subscriber has USDM and approves", async function () {
      // 1. Approve CreatorPass to spend subscriber's USDM
      const cpAddress = await creatorPass.getAddress();
      await mockUSD.connect(subscriber).approve(cpAddress, price);

      // 2. Subscriber mints the pass (passId = 1)
      // Note: emit arguments inside passMinted match: (tokenId indexed, passId indexed, recipient indexed, creator)
      await expect(creatorPass.connect(subscriber).mintPass(1))
        .to.emit(creatorPass, "PassMinted")
        .withArgs(1, 1, subscriber.address, creator.address); // tokenId=1, passId=1, recipient, creator

      // 3. Assert balances
      expect(await mockUSD.balanceOf(subscriber.address)).to.equal(ethers.parseUnits("95", 18));
      expect(await mockUSD.balanceOf(creator.address)).to.equal(price);

      // 4. Assert NFT ownership
      expect(await creatorPass.ownerOf(1)).to.equal(subscriber.address);
    });

    it("Should generate valid on-chain Base64 dynamic JSON metadata", async function () {
      const cpAddress = await creatorPass.getAddress();
      await mockUSD.connect(subscriber).approve(cpAddress, price);
      await creatorPass.connect(subscriber).mintPass(1);

      // Get token URI
      const tokenURI = await creatorPass.tokenURI(1);
      
      // Verify prefix
      expect(tokenURI).to.include("data:application/json;base64,");

      // Decode base64
      const base64Data = tokenURI.split(",")[1];
      const decodedJSON = Buffer.from(base64Data, "base64").toString("utf-8");
      const metadata = JSON.parse(decodedJSON);

      console.log("\n--- Decoded dynamic NFT metadata JSON ---");
      console.log(JSON.stringify(metadata, null, 2));
      console.log("-----------------------------------------\n");

      expect(metadata.name).to.equal(`${title} Pass #1`);
      expect(metadata.description).to.include(description);
      expect(metadata.image).to.equal(imageURI);
    });
  });
});
