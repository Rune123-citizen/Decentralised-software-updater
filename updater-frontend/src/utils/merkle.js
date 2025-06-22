// src/utils/merkle.js

import { MerkleTree } from 'merkletreejs';
import keccak256 from 'keccak256';
import { Buffer } from 'buffer';

// Polyfill Buffer for browser environments (React)
if (typeof window !== 'undefined') {
  window.Buffer = Buffer;
}

/**
 * Generates Merkle Tree and leaves array from given files and their buffers
 * @param {File[]} files - array of File objects
 * @param {Buffer[]} buffers - array of file buffers (Uint8Array)
 * @returns {Object} { tree, leaves }
 */
export const getMerkleTreeFromFilesWithNames = (files, buffers) => {
  const leaves = files.map((file, idx) => {
    const combined = file.name + buffers[idx].toString('hex');
    return keccak256(combined);
  });

  const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
  return { tree, leaves };
};


/**
 * Verifies proof for a given leaf + Merkle root
 * @param {MerkleTree} tree - MerkleTree instance
 * @param {Buffer} leaf - leaf hash to verify
 * @param {Buffer[]} proof - Merkle proof
 * @param {Buffer} root - Merkle root
 * @returns {boolean} isValid
 */
export const verifyProof = (tree, leaf, proof, root) => {
  return tree.verify(proof, leaf, root);
};

/**
 * Utility to get Merkle root from tree (returns hex string prefixed with '0x')
 * @param {MerkleTree} tree
 * @returns {string} merkleRootHex
 */
export const getMerkleRootHex = (tree) => {
  return '0x' + tree.getRoot().toString('hex');
};

