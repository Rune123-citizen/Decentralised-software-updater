import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { create } from 'ipfs-http-client';
import { ethers } from 'ethers';
import UpdateRegistry from '../artifacts/contracts/UpdateRegistry.sol/UpdateRegistry.json';
import { getMerkleTree } from '../utils/merkle.js';

dotenv.config();
const contractAddressPath = path.resolve('./contract.json');
const { address: CONTRACT_ADDRESS } = JSON.parse(fs.readFileSync(contractAddressPath, 'utf-8'));
const provider = new ethers.JsonRpcProvider(`https://sepolia.infura.io/v3/${process.env.INFURA_PROJECT_ID}`);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const contract = new ethers.Contract(CONTRACT_ADDRESS, UpdateRegistry.abi, wallet);
const ipfs = create({ url: 'https://ipfs.infura.io:5001/api/v0' });

async function uploadAndRegister(version, filePath) {
  const file = fs.readFileSync(filePath);
  const { path: ipfsHash } = await ipfs.add(file);
  const { tree } = getMerkleTree(file);
  const root = tree.getRoot().toString('hex');

  const tx = await contract.registerUpdate(version, ipfsHash, `0x${root}`);
  await tx.wait();
  console.log("Update registered:", version);
}

// Example usage:
uploadAndRegister("v1.0.1", "./updates/update-v1.0.1.zip");
