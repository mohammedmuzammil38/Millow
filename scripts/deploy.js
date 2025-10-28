// We require the Hardhat Runtime Environment explicitly here. This is optional
// but useful for running the script in a standalone fashion through `node <script>`.
//
// You can also run a script with `npx hardhat run <script>`. If you do that, Hardhat
// will compile your contracts, add the Hardhat Runtime Environment's members to the
// global scope, and execute the script.
const hre = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  const { ethers } = hre;

  // Accounts
  const [buyer, seller, inspector, lender] = await ethers.getSigners();

  // Config
  const purchasePrice = ethers.utils.parseUnits('10', 'ether');
  const escrowAmount = ethers.utils.parseUnits('5', 'ether');

  // Deploy RealEstate
  const RealEstate = await ethers.getContractFactory("RealEstate");
  const realEstate = await RealEstate.deploy();
  await realEstate.deployed();
  console.log("RealEstate deployed:", realEstate.address);

  // Deploy Escrow
  const Escrow = await ethers.getContractFactory("Escrow");
  const escrow = await Escrow.deploy(
    realEstate.address,
    seller.address,
    inspector.address,
    lender.address
  );
  await escrow.deployed();
  console.log("Escrow deployed:", escrow.address);

  // Define property data with categories and varied prices
  const properties = [
    { id: 1, category: 0, price: 15, expiryDays: 30 }, // Residential
    { id: 2, category: 0, price: 25, expiryDays: 45 }, // Residential
    { id: 3, category: 1, price: 50, expiryDays: 60 }, // Commercial
    { id: 4, category: 0, price: 20, expiryDays: 30 }, // Residential
    { id: 5, category: 2, price: 8, expiryDays: 90 },  // Land
    { id: 6, category: 1, price: 35, expiryDays: 45 }, // Commercial
    { id: 7, category: 0, price: 18, expiryDays: 30 }, // Residential
    { id: 8, category: 2, price: 12, expiryDays: 60 }, // Land
    { id: 9, category: 0, price: 30, expiryDays: 45 }, // Residential
    { id: 10, category: 1, price: 40, expiryDays: 60 }, // Commercial
    { id: 11, category: 0, price: 22, expiryDays: 30 }, // Residential
    { id: 12, category: 2, price: 6, expiryDays: 90 }   // Land
  ]

  for (const property of properties) {
    // Mint with category
    let transaction = await realEstate.connect(seller).mint(
      `https://ipfs.io/ipfs/QmQVcpsjrA6cr1iJjZAodYwmPekYgbnXGo4DFubJiLc2EB/${property.id}.json`,
      property.category
    )
    await transaction.wait()

    console.log(`Minted token #${property.id} (category: ${property.category}) to seller: ${seller.address}`)

    // Approve
    transaction = await realEstate.connect(seller).approve(escrow.address, property.id)
    await transaction.wait()

    console.log(`Approved Escrow for token #${property.id}`)

    // List only first 8 properties (leave 4 unlisted for testing)
    if (property.id <= 8) {
      const escrowAmount = ethers.utils.parseUnits((property.price * 0.3).toString(), 'ether') // 30% escrow
      
      transaction = await escrow.connect(seller).list(
        property.id,
        buyer.address,
        ethers.utils.parseUnits(property.price.toString(), 'ether'),
        escrowAmount,
        property.category,
        property.expiryDays,
        { value: escrowAmount }
      )
      await transaction.wait()

      console.log(`Listed token #${property.id}:`)
      console.log(`  category: ${property.category}`)
      console.log(`  buyer: ${buyer.address}`)
      console.log(`  purchasePrice: ${await escrow.purchasePrice(property.id)}`)
      console.log(`  escrowAmount: ${await escrow.escrowAmount(property.id)}`)
      console.log(`  expiry: ${property.expiryDays} days`)
    } else {
      console.log(`Token #${property.id} minted but not listed (available for future listing)`)
    }
  }

  // Write addresses to frontend config
  const configPath = path.join(__dirname, '..', 'src', 'config.json');
  const configJson = {
    31337: {
      realEstate: { address: realEstate.address },
      escrow: { address: escrow.address }
    }
  };
  fs.writeFileSync(configPath, JSON.stringify(configJson, null, 4));
  console.log('Updated src/config.json');
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
