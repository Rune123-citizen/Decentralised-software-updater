import React, { useState, useEffect } from 'react';
import HeroSection from './components/HeroSection';
import SignInSignUp from './components/SignInSignUp';
import UpdateChecker from './components/UpdateChecker';
import UploadPanel from './components/UploadPanel';
import { ethers } from 'ethers';
import UpdateRegistry from './contracts/UpdateRegistry.json';

const CONTRACT_ADDRESS = "0x5fbdb2315678afecb367f032d93f642f64180aa3";

function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [wallet, setWallet] = useState('');

  useEffect(() => {
    const checkAdmin = async () => {
      if (!window.ethereum) return;
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      setWallet(address);

      const contract = new ethers.Contract(CONTRACT_ADDRESS, UpdateRegistry.abi, signer);
      const adminStatus = await contract.isAdmin(address);
      setIsAdmin(adminStatus);
    };

    if (authenticated) checkAdmin();
  }, [authenticated]);

  if (!authenticated) return <SignInSignUp onAccess={() => setAuthenticated(true)} />;

  return (
    <div className="main-container">
      <HeroSection />
      <UpdateChecker />
      {isAdmin && <UploadPanel wallet={wallet} />}
    </div>
  );
}

export default App;
