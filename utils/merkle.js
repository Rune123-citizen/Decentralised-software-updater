// utils/merkle.js
const { MerkleTree } = require('merkletreejs');
const keccak256 = require('keccak256');
const fs = require('fs');

function generateMerkleRoot(filePath) {
  const file = fs.readFileSync(filePath);
  const chunkSize = 1024; // 1KB
  const chunks = [];

  for (let i = 0; i < file.length; i += chunkSize) {
    chunks.push(file.slice(i, i + chunkSize));
  }

  const leaves = chunks.map(chunk => keccak256(chunk));
  const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });

  return { root: tree.getHexRoot(), tree };
}

module.exports = generateMerkleRoot;

