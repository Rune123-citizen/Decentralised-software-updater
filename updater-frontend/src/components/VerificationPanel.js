// src/components/VerificationPanel.js
import React, { useState, useEffect } from 'react';
import { getMerkleTreeFromFilesWithNames } from '../utils/merkle';
import './VerificationPanel.css';

const VerificationPanel = ({ contract }) => {
  const [version, setVersion] = useState('');
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState('');
  const [verified, setVerified] = useState(null);

  const handleVerify = async () => {
    if (!files.length || !version) {
      alert('Please select files and enter version');
      return;
    }

    setStatus('⏳ Verifying...');
    setVerified(null);

    try {
      const update = await contract.getUpdate(version);
      if (!update || !update.ipfsHash) {
        setStatus('❌ No such version exists on blockchain.');
        return;
      }

      const fileBuffers = await Promise.all(
        files.map(file => file.arrayBuffer().then(buf => Buffer.from(buf)))
      );

      const { tree } = getMerkleTreeFromFilesWithNames(files, fileBuffers);
      const merkleRoot = '0x' + tree.getRoot().toString('hex');

      if (merkleRoot.toLowerCase() === update.merkleRoot.toLowerCase()) {
        setStatus('✅ File matches blockchain record. Proof is valid.');
        setVerified(true);
      } else {
        setStatus('❌ File does not match blockchain metadata. Proof is invalid.');
        setVerified(false);
      }

    } catch (err) {
      console.error(err);
      setStatus(`❌ Error: ${err.message}`);
      setVerified(false);
    }
  };

  return (
    <div className="verification-panel">
      <h2>🔍 Verify User-Provided Update</h2>

      <input
        type="text"
        placeholder="Enter version name (e.g. v1.0.0)"
        value={version}
        onChange={(e) => setVersion(e.target.value)}
      />

      <input
        type="file"
        multiple
        onChange={(e) => setFiles([...e.target.files])}
      />

      <button onClick={handleVerify}>Verify File Against Blockchain</button>

      {status && <p className={`verify-status ${verified === true ? 'valid' : verified === false ? 'invalid' : ''}`}>{status}</p>}
    </div>
  );
};

export default VerificationPanel;

