// src/components/UploadPanel.js

import React, { useState, useEffect } from 'react';
import { getMerkleTreeFromFilesWithNames } from '../utils/merkle';
import './UploadPanel.css';

const UploadPanel = ({ wallet, contract }) => {
  const [files, setFiles] = useState([]);
  const [version, setVersion] = useState('');
   const [parentVersion, setparentVersion] = useState(''); 
  const [status, setStatus] = useState('');
  const [uploading, setUploading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Check if current wallet is admin
  useEffect(() => {
    const checkAdmin = async () => {
      if (wallet && contract) {
        try {
          const admin = await contract.checkAdmin(wallet);
          setIsAdmin(admin);
        } catch (err) {
          console.error('Admin check failed:', err);
          setIsAdmin(false);
        }
      }
    };
    checkAdmin();
  }, [wallet, contract]);

  // Upload files to Pinata
  const uploadToPinata = async () => {
    const formData = new FormData();
    files.forEach(file => formData.append("file", file));

    formData.append("pinataMetadata", JSON.stringify({
      name: `Update-${version}`,
      keyvalues: { version, uploader: wallet }
    }));

    formData.append("pinataOptions", JSON.stringify({ cidVersion: 1 }));

    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${
          process.env.REACT_APP_PINATA_JWT ||
          'Basic ' + btoa(`${process.env.REACT_APP_PINATA_API_KEY}:${process.env.REACT_APP_PINATA_SECRET}`)
        }`
      },
      body: formData
    });

    if (!res.ok) throw new Error('Failed to upload to Pinata');
    const data = await res.json();
    return data.IpfsHash;
  };

  // Handle upload process
  const handleUpload = async () => {
    if (!files.length || !version) {
      alert('❗ Please select files and specify a version.');
      return;
    }

    setUploading(true);
    setStatus('📤 Uploading files to Pinata...');

    try {
      const ipfsHash = await uploadToPinata();
      setStatus('🌲 Generating Merkle root...');

      const fileBuffers = await Promise.all(
        files.map(file => file.arrayBuffer().then(buf => Buffer.from(buf)))
      );

      const { tree } = getMerkleTreeFromFilesWithNames(files, fileBuffers);
      const merkleRoot = '0x' + tree.getRoot().toString('hex');

      setStatus('📝 Publishing update to blockchain...');

      const tx = await contract.publishUpdate(version, ipfsHash, merkleRoot, parentVersion);
      await tx.wait();

      setStatus(
        <>
          ✅ Update published!<br />
          <a href={`https://gateway.pinata.cloud/ipfs/${ipfsHash}`} target="_blank" rel="noopener noreferrer">🌐 View on IPFS</a>
        </>
      );

      setFiles([]);
      setVersion('');
      setparentVersion('');
    } catch (err) {
      console.error(err);
      setStatus(`❌ Error: ${err.message}`);
    }

    setUploading(false);
  };

  if (!isAdmin) {
    return (
      <div className="upload-card access-denied">
        <h3>🚫 Access Denied</h3>
        <p>Only administrators can upload updates.</p>
      </div>
    );
  }

  return (
    <div className="upload-card">
      <h2>📦 Upload New Update</h2>

      <input
        type="text"
        placeholder="Version (e.g. v1.0.1)"
        value={version}
        onChange={(e) => setVersion(e.target.value)}
      />
      <input
  type="text"
  placeholder="Parent Version (optional)"
  value={parentVersion}
  onChange={(e) => setparentVersion(e.target.value)}
/>


      <input
        type="file"
        multiple
        onChange={(e) => setFiles([...e.target.files])}
      />

      <button onClick={handleUpload} disabled={uploading}>
        {uploading ? 'Uploading...' : 'Upload & Register'}
      </button>

      {status && <p className="upload-status">{status}</p>}
    </div>
  );
};

export default UploadPanel;

