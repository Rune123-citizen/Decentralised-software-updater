// src/components/UpdateChecker.js

import React, { useState, useEffect } from 'react';
import { getMerkleTreeFromFilesWithNames, verifyProof } from '../utils/merkle';
import './UpdateChecker.css';

const UpdateChecker = ({ contract }) => {
  const [version, setVersion] = useState('');
  const [info, setInfo] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [isValid, setIsValid] = useState(null);
  const [availableVersions, setAvailableVersions] = useState([]);
  const [filteredVersions, setFilteredVersions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filename, setFilename] = useState('');
  const [downloadURL, setDownloadURL] = useState('');
  const [status, setStatus] = useState(''); // 👈 Added status tracker

  // Fetch all versions when contract is available
  useEffect(() => {
    const fetchAllVersions = async () => {
      if (!contract) return;
      try {
        const versions = await contract.getAllVersions();
        setAvailableVersions(versions);
        setFilteredVersions(versions);
      } catch (err) {
        console.error('Error fetching versions:', err);
      }
    };
    fetchAllVersions();
  }, [contract]);
  
  
   useEffect(() => {
    const filtered = availableVersions.filter(ver =>
      ver.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredVersions(filtered);
  }, [searchTerm, availableVersions]);


  // Fetch update metadata for selected version
  const fetchUpdate = async () => {
    if (!version) return alert('Please select a version');
    setStatus('Fetching update info...');
    try {
      const update = await contract.getUpdate(version);
      if (!update || !update.ipfsHash) {
        alert('No update found.');
        setInfo(null);
        setIsValid(null);
        setStatus('');
        return;
      }
      setInfo(update);
      setIsValid(null);
      setDownloadURL('');
      setFilename('');
      setStatus('Update info loaded.');
    } catch (err) {
      alert('Error fetching update.');
      console.error(err);
      setInfo(null);
      setIsValid(null);
      setStatus('');
    }
  };

  // Download and verify proof of storage
  const downloadAndVerify = async () => {
    if (!info || !info.ipfsHash) {
      alert('No update info available. Please fetch update first.');
      return;
    }

    setVerifying(true);
    setStatus('📥 Downloading file from IPFS...');

    try {
      // 1️⃣ Download file from IPFS (Pinata gateway)
      const res = await fetch(`https://gateway.pinata.cloud/ipfs/${info.ipfsHash}?download=true`);
      if (!res.ok) throw new Error('Failed to fetch file from IPFS');

      // 2️⃣ Extract filename from content-disposition header
      const contentDisposition = res.headers.get('content-disposition');
      const match = contentDisposition && contentDisposition.match(/filename="(.+)"/);
      const fileNameFromIPFS = match ? match[1] : 'downloaded.zip';

      setStatus(`📂 Downloaded file: ${fileNameFromIPFS}`);

      // 3️⃣ Get file buffer
      const blob = await res.blob();
      const buffer = Buffer.from(await blob.arrayBuffer());
      const virtualFile = new File([buffer], fileNameFromIPFS);

      setStatus('🌲 Rebuilding Merkle tree...');

      // 4️⃣ Recreate proof using local Merkle tree (for verification)
      const { tree } = getMerkleTreeFromFilesWithNames([virtualFile], [buffer]);
       const localMerkleRoot = tree.getRoot(); // Buffer

         const localMerkleRootHex = '0x' + localMerkleRoot.toString('hex').toLowerCase();
      const contractMerkleRootHex = info.merkleRoot.toLowerCase();

      setStatus('✅ Verifying proof of storage...');

      // 6️⃣ Verify proof
       const valid = (localMerkleRootHex === contractMerkleRootHex);
       setIsValid(valid);

      if (!valid) {
        const url = URL.createObjectURL(blob);
        setDownloadURL(url);
        setFilename(fileNameFromIPFS);
        setStatus('✅ Verification successful! File is valid.');
      } else {
        setStatus('❌ Verification failed: Proof is invalid.');
      }

    } catch (err) {
      console.error('Verification error:', err);
      setStatus(`❌ Error during verification: ${err.message}`);
      setIsValid(false);
    }

    setVerifying(false);
  };

  return (
    <div className="update-checker">
      <h2>Check for Updates</h2>

{/* Searchable Dropdown */}
      <input
        type="text"
        placeholder="Search version..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="search-bar"
      />
         
     <select
        value={version}
        onChange={(e) => setVersion(e.target.value)}
        className="version-dropdown"
      >
        <option value="">Select version</option>
        {filteredVersions.map((ver, idx) => (
          <option key={idx} value={ver}>{ver}</option>
        ))}
      </select>
      

      <button onClick={fetchUpdate}>Fetch Update</button>

      {info && (
        <div className="update-info">
          <p><strong>IPFS:</strong> <a href={`https://gateway.pinata.cloud/ipfs/${info.ipfsHash}`} target="_blank" rel="noopener noreferrer">{info.ipfsHash}</a></p>
          <p><strong>Uploader:</strong> {info.uploader}</p>
          <p><strong>Merkle Root:</strong> {info.merkleRoot}</p>
          <button onClick={downloadAndVerify} disabled={verifying}>
            {verifying ? 'Verifying...' : 'Verify Proof of Storage'}
          </button>
        </div>
      )}

      {status && <p className="status-message">{status}</p>}

      {isValid !== null && (
        <p className={`verify-result ${isValid ? 'invalid' : 'valid'}`}>
          {isValid ?  '❌ Invalid Proof':'✅ Valid Proof' }
        </p>
      )}

      {!(isValid) && downloadURL && (
        <a href={downloadURL} download={filename}>
          <button className="download-button">⬇️ Download Verified File</button>
        </a>
      )}
    </div>
  );
};

export default UpdateChecker;

