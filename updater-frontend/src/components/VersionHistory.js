import React, { useEffect, useState } from 'react';
import './VersionHistory.css';

const VersionHistory = ({ contract }) => {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,setError]=useState(null);

  useEffect(() => {
    const loadVersions = async () => {
      try {
        const list = await contract.getAllVersions();
        const details = await Promise.all(
          list.map(async (v) => {
            const data = await contract.getUpdate(v);
            return {
              version: v,
              ipfsHash: data.ipfsHash,
              uploader: data.uploader,
              merkleRoot: data.merkleRoot,
              timestamp: new Date(Number(data.timestamp) * 1000).toLocaleString()
            };
          })
        );
        setVersions(details.reverse());
      } catch (e) {
        console.error('Error loading versions:', e);
        setError('Error loading version history.Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    loadVersions();
  }, [contract]);

  return (
    <div className="version-history">
      <h2>📜 Version History</h2>
      {loading && <p>Loading versions...</p>}
      {!loading && versions.length === 0 && <p>No updates found.</p>}
      <ul>
        {versions.map((entry, index) => (
          <li key={index} className="version-card">
            <strong>{entry.version}</strong> — Uploaded by {entry.uploader}<br />
            <small>{entry.timestamp}</small><br />
            <a href={`https://ipfs.io/ipfs/${entry.ipfsHash}`} target="_blank" rel="noreferrer">
              📁 View Files
            </a>
            <p>Merkle Root: <code>{entry.merkleRoot}</code></p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default VersionHistory;


