const fs = require('fs');
const path = require('path');
const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);

    const UpdateRegistry = await ethers.getContractFactory("UpdateRegistry");
    const updateRegistry = await UpdateRegistry.deploy();

    await updateRegistry.waitForDeployment(); // v6 replacement for .deployed()

    const deployedAddress = await updateRegistry.getAddress(); // v6 replacement for .address
    console.log("UpdateRegistry deployed to:", deployedAddress);

    // Write contract address to the frontend for use
    const frontendDir = path.join(__dirname, "..", "updater-frontend", "src");
    const contractAddressPath = path.join(frontendDir, "contract-address.json");

    const contractAddress = {
        address: deployedAddress
    };

    fs.writeFileSync(contractAddressPath, JSON.stringify(contractAddress, null, 2));
    console.log("Contract address saved to frontend.");
    
     const rootPath = path.join(__dirname, "..", "contract.json");
    fs.writeFileSync(rootPath, JSON.stringify(contractAddress, null, 2));
    console.log("Contract address also saved to root directory.");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

