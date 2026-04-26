const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NGOFundTracker", function () {
  let contract, owner, ngo1, ngo2, donor1;

  beforeEach(async () => {
    [owner, ngo1, ngo2, donor1] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("NGOFundTracker");
    contract = await Factory.deploy();
    await contract.waitForDeployment();
  });

  it("registers an NGO", async () => {
    await contract.registerNGO(ngo1.address, "Green Earth", "Environmental NGO");
    const ngo = await contract.ngos(ngo1.address);
    expect(ngo.name).to.equal("Green Earth");
    expect(ngo.isRegistered).to.equal(true);
  });

  it("prevents duplicate NGO registration", async () => {
    await contract.registerNGO(ngo1.address, "NGO A", "Desc A");
    await expect(contract.registerNGO(ngo1.address, "NGO B", "Desc B"))
      .to.be.revertedWith("NGO already registered");
  });

  it("accepts donations", async () => {
    await contract.registerNGO(ngo1.address, "Health Aid", "Medical NGO");
    const amount = ethers.parseEther("0.5");
    await contract.connect(donor1).donate(ngo1.address, "For medicine", { value: amount });

    const ngo = await contract.ngos(ngo1.address);
    expect(ngo.totalReceived).to.equal(amount);
    expect(await contract.donationCount()).to.equal(1);
  });

  it("rejects donations to unregistered NGOs", async () => {
    await expect(
      contract.connect(donor1).donate(ngo2.address, "test", { value: ethers.parseEther("0.1") })
    ).to.be.revertedWith("NGO not registered");
  });

  it("records spend by NGO", async () => {
    await contract.registerNGO(ngo1.address, "Relief Fund", "Disaster relief");
    const donationAmount = ethers.parseEther("1.0");
    await contract.connect(donor1).donate(ngo1.address, "Relief", { value: donationAmount });

    const spendAmount = ethers.parseEther("0.3");
    await contract.connect(ngo1).recordSpend(spendAmount, "Medical supplies", "Medical");

    const ngo = await contract.ngos(ngo1.address);
    expect(ngo.totalSpent).to.equal(spendAmount);
  });

  it("prevents overspending", async () => {
    await contract.registerNGO(ngo1.address, "Small NGO", "Tiny budget");
    await contract.connect(donor1).donate(ngo1.address, "Small donation", { value: ethers.parseEther("0.1") });

    await expect(
      contract.connect(ngo1).recordSpend(ethers.parseEther("0.5"), "Too much", "Operations")
    ).to.be.revertedWith("Insufficient balance");
  });

  it("returns NGO list", async () => {
    await contract.registerNGO(ngo1.address, "NGO 1", "Desc 1");
    await contract.registerNGO(ngo2.address, "NGO 2", "Desc 2");

    const list = await contract.getNGOList();
    expect(list.length).to.equal(2);
    expect(list[0]).to.equal(ngo1.address);
    expect(list[1]).to.equal(ngo2.address);
  });

  it("tracks donor donations correctly", async () => {
    await contract.registerNGO(ngo1.address, "NGO X", "");
    await contract.connect(donor1).donate(ngo1.address, "First", { value: ethers.parseEther("0.1") });
    await contract.connect(donor1).donate(ngo1.address, "Second", { value: ethers.parseEther("0.2") });

    const ids = await contract.getDonorDonations(donor1.address);
    expect(ids.length).to.equal(2);
  });
});
