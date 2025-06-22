// scripts/registerUpdate.js
require('dotenv').config();
const { ethers } = require("hardhat");
const generateMerkleRoot = require('../utils/merkle');
const path = require('path');
const fs = require('fs');

async function main() {
  const [deployer] = await ethers.getSigners();

  // Load contract address from root-level JSON file
  const contractPath = path.join(__dirname, '..', 'contract-address.json');
  const contractJson = JSON.parse(fs.readFileSync(contractPath, 'utf8'));
  const contractAddress = contractJson.address;

  const UpdateRegistry = await ethers.getContractFactory("UpdateRegistry");
  const registry = UpdateRegistry.attach(contractAddress);

  const version = "v1.0.0";
  const ipfsHash = "QmVeXf17GKYrzc4RPP5DWXzdrJ5kmFVqCYWD2JPTqYQC8s"; // Cleaned hash
  const { root } = generateMerkleRoot("update-v1.0.0.zip");

  const tx = await registry.registerUpdate(version, ipfsHash, root);
  await tx.wait();

  console.log("Update registered:", version);
}

main().catch(console.error);

